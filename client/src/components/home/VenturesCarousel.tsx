import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import BlurWords from './BlurWords';
import { INCUBATEE_STORIES } from '../../data/incubatees';

type Venture = { name: string; sub: string; href: string; logo?: string };
type LogoVenture = Venture & { logo: string };

// Official logos we have on disk, keyed by incubatee slug. Each was taken from
// the venture's own website or its official LinkedIn/Facebook page, then
// trimmed and given a transparent background so it sits cleanly on the tile.
const LOGOS: Record<string, string> = {
  ayansh: '/ventures/ayansh-logo.webp',
  'espirito-kashi': '/ventures/espirito-kashi-logo.webp',
  organifresh24: '/ventures/organifresh24-logo.webp',
  'even-cargo': '/ventures/evencargo-logo.webp',
  swayambhu: '/ventures/swayambhu-logo.webp',
  'uncancer-india': '/ventures/uncancer-india-logo.webp',
  'thread-craft-india': '/ventures/thread-craft-india-logo.webp',
  'apni-shala': '/ventures/apni-shala-logo.webp',
  'sampurn-earth-environment-solutions-pvt-ltd': '/ventures/sampurnearth-logo.webp',
  'krishi-naturals': '/ventures/krishi-naturals-logo.webp',
  'clips-india-foundation': '/ventures/clips-india-logo.webp',
  'bharat-calling': '/ventures/bharat-calling-logo.webp',
};

const subtitle = (sector?: string, location?: string) => [sector, location].filter(Boolean).join(' · ');

// Every incubatee, plus the featured ventures that only have story pages.
const allVentures: Venture[] = [
  { name: 'Unexplored Bastar', sub: 'Sustainable Tourism · Bastar, Chhattisgarh', href: '/events/story/unexplored-bastar', logo: '/ventures/bastar-logo.png' },
  ...INCUBATEE_STORIES.map((v) => ({
    name: v.name,
    sub: subtitle(v.sector, v.location),
    href: `/incubatees/${v.slug}`,
    logo: LOGOS[v.slug],
  })),
  { name: 'XEN Farms', sub: 'AgriTech · Rural India', href: '/events/story/xen-farms', logo: '/ventures/xen-logo.png' },
];

// Only ventures with a real logo ride the carousel; the rest live behind
// the "View all incubatees" link.
const ventures = allVentures.filter((v): v is LogoVenture => Boolean(v.logo));
const moreCount = allVentures.length - ventures.length;

const SPEED = 0.28; // cards per second — slow, continuous drift, never pauses
const SPAN = 3; // cards fade out completely by this distance from centre

// The stage holds up to 2·SPAN+1 cards at once; short lists are repeated so
// the ribbon never shows a gap.
const REPEAT = Math.max(1, Math.ceil((2 * SPAN + 1) / Math.max(ventures.length, 1)));
const ring = Array.from({ length: ventures.length * REPEAT }, (_, i) => ventures[i % ventures.length]);

// Landscape cards suit the mostly-wordmark logos.
const geometry = () =>
  typeof window !== 'undefined' && window.innerWidth < 640
    ? { w: 124, h: 80, spacing: 118, depth: 50, tilt: 14 }
    : { w: 172, h: 106, spacing: 190, depth: 70, tilt: 16 };

const LogoCard = ({ venture }: { venture: LogoVenture }) => (
  <div
    className="group/card relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200/80 shadow-[0_6px_18px_-10px_rgba(19,51,36,0.25)] transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_34px_-14px_rgba(19,51,36,0.38)] hover:ring-brand-green/40 group-data-[active=true]/slot:shadow-[0_16px_36px_-14px_rgba(19,51,36,0.35)] group-data-[active=true]/slot:ring-brand-green/35"
  >
    <img
      src={venture.logo}
      alt={venture.name}
      draggable={false}
      decoding="async"
      loading="lazy"
      className="max-h-[64%] max-w-[76%] select-none object-contain opacity-80 saturate-[0.55] transition-[transform,filter,opacity] duration-700 ease-out group-hover/card:scale-[1.06] group-hover/card:opacity-100 group-hover/card:saturate-100 group-data-[active=true]/slot:opacity-100 group-data-[active=true]/slot:saturate-100"
    />
    {/* Light sheen that sweeps across on hover */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover/card:translate-x-[320%] group-hover/card:opacity-100"
    />
  </div>
);

const VenturesCarousel = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [size, setSize] = useState(() => {
    const g = geometry();
    return { w: g.w, h: g.h };
  });
  const [centre, setCentre] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  // Reduced motion: no drifting ribbon — every logo is shown in a static grid.
  const [reduce] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // One rAF loop writes transforms straight to the cards — no React renders
  // per frame. The only state update is the centre label, once per card.
  useEffect(() => {
    const stage = stageRef.current;
    const n = ring.length;
    if (!stage || n === 0) return;

    let g = geometry();
    let offset = 0;
    let last = performance.now();
    let frame = 0;
    let active = -1;
    // Keyboard/screen-reader focus: the ribbon glides the focused card to the
    // centre and holds it there while it has focus, so every venture is
    // reachable and the focused one never drifts away.
    let focusIdx: number | null = null;
    const nearest = (i: number) => i + Math.round((offset - i) / n) * n;

    const place = () => {
      for (let i = 0; i < n; i++) {
        const el = slotRefs.current[i];
        if (!el) continue;
        let k = (((i - offset) % n) + n) % n;
        if (k > n / 2) k -= n;
        const a = Math.abs(k);
        if (a >= SPAN) {
          if (el.style.opacity !== '0') {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          }
          continue;
        }
        const x = k * g.spacing * (1 - 0.05 * a);
        const y = a * a * 5;
        const z = -a * g.depth;
        const ry = -Math.max(-2.5, Math.min(2.5, k)) * g.tilt;
        const s = 1 + 0.1 * Math.max(0, 1 - a);
        const opacity = a <= 1.2 ? 1 : a <= 2 ? 1 - (a - 1.2) * 0.35 : 0.72 * (SPAN - a);
        el.style.pointerEvents = '';
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        el.style.zIndex = String(100 - Math.round(a * 10));
      }
      const c = ((Math.round(offset) % n) + n) % n;
      if (c !== active) {
        slotRefs.current[active]?.setAttribute('data-active', 'false');
        slotRefs.current[c]?.setAttribute('data-active', 'true');
        active = c;
        setCentre(c);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      if (focusIdx !== null) offset += (nearest(focusIdx) - offset) * Math.min(1, dt * 8);
      else offset += dt * SPEED;
      place();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    // Only spend frames while the section is on screen.
    const visibility = new IntersectionObserver((entries) =>
      entries[entries.length - 1].isIntersecting ? start() : stop()
    );
    visibility.observe(stage);

    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      const i = slotRefs.current.indexOf(el as HTMLAnchorElement);
      // Keyboard/AT only — a mouse click must not yank the card mid-click.
      if (i < 0 || !el.matches(':focus-visible')) return;
      focusIdx = i;
      if (!frame) {
        offset = nearest(i);
        place();
      }
    };
    const onFocusOut = () => {
      focusIdx = null;
    };
    stage.addEventListener('focusin', onFocusIn);
    stage.addEventListener('focusout', onFocusOut);

    const onResize = () => {
      g = geometry();
      setSize((p) => (p.w === g.w && p.h === g.h ? p : { w: g.w, h: g.h }));
      place();
    };
    window.addEventListener('resize', onResize);
    place();

    return () => {
      stop();
      visibility.disconnect();
      stage.removeEventListener('focusin', onFocusIn);
      stage.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('resize', onResize);
    };
  }, [reduce]);

  const labelled = ring[hovered ?? centre] ?? ring[0];
  if (!labelled) return null;

  return (
    <section className="w-full border-b border-subtle-border bg-parchment px-4 py-12 sm:px-6 lg:px-12" id="portfolio">
      <div className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-stone-200/70 bg-gradient-to-b from-white to-warm-ivory px-5 pb-9 pt-10 shadow-[0_1px_2px_rgba(12,35,24,0.04)] sm:px-8">
        {/* Slow-drifting ambient glows (transform-only animation) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="ventures-glow-a absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-green/15 blur-3xl" />
          <div className="ventures-glow-b absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-ochre-gold/15 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(19,51,36,0.07)_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white/80 px-3 py-1">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-green/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-green" />
            </span>
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green">Our Portfolio</span>
          </div>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">
            <BlurWords text="Ventures We Support" />
          </h2>
          <p className="mt-2 max-w-md text-sm text-stone-slate">
            Grassroots enterprises incubated by TIF — from handloom and farming to health and education.
          </p>
        </div>

        {reduce ? (
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {ventures.map((v) => (
              <Link
                key={v.href}
                to={v.href}
                aria-label={v.name}
                title={v.name}
                className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2"
                style={{ width: size.w, height: size.h }}
              >
                <LogoCard venture={v} />
              </Link>
            ))}
          </div>
        ) : (
          // 3D coverflow — drifts continuously
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto mt-8"
          >
            {/* Soft spotlight under the centre card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(19,51,36,0.16),transparent_70%)]"
              style={{ top: size.h + 6, width: size.w * 1.6, height: 26 }}
            />
            <div ref={stageRef} className="relative [perspective:1000px]" style={{ height: size.h + 34 }}>
              {ring.map((v, i) => (
                <Link
                  key={`${v.name}-${i}`}
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  to={v.href}
                  aria-label={v.name}
                  data-active="false"
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  className="group/slot absolute left-1/2 top-2 block rounded-2xl opacity-0 outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  style={{ width: size.w, height: size.h, marginLeft: -size.w / 2 }}
                >
                  <LogoCard venture={v} />
                </Link>
              ))}
            </div>

            {/* Label — centre venture, or the one being hovered */}
            <div className="pointer-events-none mt-3 flex h-12 justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={labelled.name}
                  initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="max-w-xs text-center"
                >
                  <p className="font-serif text-lg font-bold leading-tight text-foundation-dark">{labelled.name}</p>
                  {labelled.sub && <p className="mt-0.5 text-xs text-stone-slate">{labelled.sub}</p>}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        <div className="mt-5 flex justify-center">
          <Link
            to="/incubatees"
            className="group inline-flex items-center gap-2 rounded-full border border-foundation-green/15 bg-foundation-green px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-warm-ivory shadow-[0_8px_20px_-10px_rgba(19,51,36,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-forest-leaf hover:shadow-[0_14px_28px_-12px_rgba(19,51,36,0.7)]"
          >
            <span>View all incubatees</span>
            {moreCount > 0 && (
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-ochre-light">+{moreCount}</span>
            )}
            <span className="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover:translate-x-1">arrow_forward</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default VenturesCarousel;
