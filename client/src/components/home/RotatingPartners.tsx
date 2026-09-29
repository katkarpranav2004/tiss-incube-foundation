import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import BlurWords from './BlurWords';

type Kind = 'gov' | 'un' | 'intl';

const KIND: Record<Kind, { label: string; dot: string }> = {
  gov: { label: 'Government of India', dot: 'bg-brand-green' },
  un: { label: 'United Nations', dot: 'bg-sky-500' },
  intl: { label: 'International', dot: 'bg-ochre-gold' },
};

const partners: { src: string; name: string; short: string; kind: Kind }[] = [
  { src: '/partners/british-council.png', name: 'British Council', short: 'British Council', kind: 'intl' },
  { src: '/partners/british-high-commission.png', name: 'British High Commission', short: 'British High Commission', kind: 'intl' },
  { src: '/partners/unctad.png', name: 'UN UNCTAD', short: 'UNCTAD', kind: 'un' },
  { src: '/partners/unesco.png', name: 'UNESCO', short: 'UNESCO', kind: 'un' },
  { src: '/partners/birac.png', name: 'BIRAC', short: 'BIRAC', kind: 'gov' },
  { src: '/partners/dst.png', name: 'Department of Science & Technology', short: 'DST', kind: 'gov' },
  { src: '/partners/dbt.png', name: 'Department of Biotechnology', short: 'DBT', kind: 'gov' },
  { src: '/partners/msde.png', name: 'Ministry of Skill Development & Entrepreneurship', short: 'MSDE', kind: 'gov' },
];

type Partner = (typeof partners)[number];

// Each side is a large wheel whose hub sits off-screen. Cards ride its rim:
// they enter at the bottom edge, bulge toward the centre copy at mid-height
// and leave outward at the top edge.
// Wide slot spacing keeps only 3-4 cards on screen per side.
const CARDS_PER_RING = 14; // even, so the odd-slot stagger alternates cleanly
const RADIUS = 480;
const STAGGER = 26; // odd slots sit this much closer to the centre copy
const CARD_W = 152;
const CARD_H = 152;
const DEG_PER_SEC = 6; // idle rotation speed
const DEG_PER_SCROLL_PX = 0.06; // extra rotation from page scroll
const FADE = 190; // px over which cards dissolve at the stage's top/bottom edge

// Both wheels share positions so each side always shows the same number of
// cards; the right wheel uses a shifted logo order so the logos differ.
type Slot = { partner: Partner; side: 'left' | 'right'; index: number };
const slots: Slot[] = (['left', 'right'] as const).flatMap((side, s) =>
  Array.from({ length: CARDS_PER_RING }, (_, index) => ({
    partner: partners[(index + s * 4) % partners.length],
    side,
    index,
  })),
);

// Frosted-porcelain card: logo centred in the upper area, short name and
// partner type underneath. Hover lifts it and brings the logo forward (the
// wheel's own transform lives on the wrapper, so the two never fight).
const PartnerCard = ({ partner }: { partner: Partner }) => (
  <div
    title={partner.name}
    className="group/p relative flex flex-col overflow-hidden rounded-[22px] bg-white ring-1 ring-stone-200/80 shadow-[0_22px_40px_-24px_rgba(28,25,23,0.4),0_2px_6px_-3px_rgba(28,25,23,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_30px_50px_-24px_rgba(19,51,36,0.45),0_0_0_1.5px_rgba(106,180,62,0.35)]"
    style={{ width: CARD_W, height: CARD_H }}
  >
    {/* Soft porcelain sheen + faint brand glow at the base */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-white to-warm-alabaster/70" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-1/2 h-20 w-28 -translate-x-1/2 rounded-full bg-brand-green/10 blur-2xl transition-opacity duration-500 group-hover/p:opacity-100 opacity-60" />

    <div className="relative flex flex-1 items-center justify-center px-4 pt-4">
      <img
        src={partner.src}
        alt={partner.name}
        draggable={false}
        loading="lazy"
        decoding="async"
        className="max-h-[78px] max-w-[88%] object-contain transition-transform duration-500 ease-out group-hover/p:scale-[1.07]"
      />
    </div>
    <div className="relative mx-3 mb-3 border-t border-stone-200/60 pt-2 text-center">
      <p className="truncate font-serif text-[13px] font-bold leading-tight text-foundation-dark">{partner.short}</p>
      <p className="mt-0.5 flex items-center justify-center gap-1 font-mono text-[8px] font-bold uppercase tracking-widest text-stone-slate">
        <span className={`h-1 w-1 rounded-full ${KIND[partner.kind].dot}`} />
        {KIND[partner.kind].label}
      </p>
    </div>
  </div>
);

const PartnerWheels = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = 360 / CARDS_PER_RING;
    let angle = 0;
    let lastTime = performance.now();
    let lastScroll = window.scrollY;
    let frame = 0;
    // Stage size is cached (ResizeObserver) so the per-frame loop never forces
    // a layout read.
    let w = stage.clientWidth;
    let h = stage.clientHeight;
    const resize = new ResizeObserver(() => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      if (reduceMotion) place();
    });
    resize.observe(stage);

    const place = () => {
      // Card centre at the rim's innermost point, clear of the centre copy.
      const innerX = Math.min(w * 0.23, w / 2 - 300 - CARD_W / 2);
      const hubX = innerX - RADIUS;
      const hubY = h / 2;

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const { side, index } = slots[i];
        // Subtracting the angle sweeps cards upward along the visible rim.
        const theta = ((((index * step - angle) % 360) + 540) % 360) - 180;
        const rad = (theta * Math.PI) / 180;
        const x = hubX + RADIUS * Math.cos(rad) + (index % 2) * STAGGER;
        const y = hubY + RADIUS * Math.sin(rad);
        const onScreen = Math.abs(theta) < 90 && Math.abs(y - hubY) < h / 2 + CARD_H;
        // Dissolve smoothly as a card nears the top/bottom edge: fully clear
        // once its centre is FADE px inside, gone just before it's clipped.
        const edge = Math.min(y, h - y) + CARD_H * 0.3;
        const t = onScreen ? Math.min(Math.max(edge / FADE, 0), 1) : 0;
        el.style.opacity = String(t * t * (3 - 2 * t));
        el.style.visibility = t > 0.01 ? 'visible' : 'hidden';
        if (!onScreen) return;
        const left = side === 'left' ? x - CARD_W / 2 : w - x - CARD_W / 2;
        el.style.transform = `translate3d(${left}px, ${y - CARD_H / 2}px, 0)`;
        el.style.zIndex = String(Math.round(90 - Math.abs(theta)));
      });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const scrollDelta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      angle += DEG_PER_SEC * dt + scrollDelta * DEG_PER_SCROLL_PX;
      place();
      frame = requestAnimationFrame(tick);
    };

    // Only spin while the wheels are on screen (and displayed at all — the
    // stage is hidden below lg), so the loop costs nothing elsewhere on the page.
    const start = () => {
      if (frame) return;
      lastTime = performance.now();
      lastScroll = window.scrollY;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    // Reduced motion: a static arrangement, re-placed only on resize.
    if (reduceMotion) {
      place();
      return () => resize.disconnect();
    }

    const visibility = new IntersectionObserver((entries) =>
      entries[entries.length - 1].isIntersecting ? start() : stop()
    );
    visibility.observe(stage);

    return () => {
      stop();
      visibility.disconnect();
      resize.disconnect();
    };
  }, []);

  return (
    <div ref={stageRef} className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
      {slots.map((slot, i) => (
        <div
          key={i}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          className="pointer-events-auto invisible absolute left-0 top-0 opacity-0 will-change-transform"
        >
          <PartnerCard partner={slot.partner} />
        </div>
      ))}
      {/* Static veils that melt cards into the background at the edges. */}
      <div className="absolute inset-x-0 top-0 z-[150] h-24 bg-gradient-to-b from-warm-alabaster via-warm-alabaster/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 z-[150] h-24 bg-gradient-to-t from-warm-alabaster via-warm-alabaster/80 to-transparent" />
    </div>
  );
};

const RotatingPartners = () => {
  return (
    // `isolate` keeps the cards' z-indices inside this section so they can
    // never paint over the sticky header.
    <section className="relative isolate w-full overflow-hidden border-b border-subtle-border bg-warm-alabaster py-20 lg:flex lg:h-[36rem] lg:items-center lg:py-0">
      <PartnerWheels />

      {/* Centre copy */}
      <div className="relative z-[200] mx-auto flex max-w-xl flex-col items-center px-6 text-center">
        {/* Soft halo so the copy reads cleanly against passing cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[26rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,242,234,1)_35%,rgba(245,242,234,0.85)_55%,rgba(245,242,234,0)_72%)]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -8 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-[0_14px_30px_-12px_rgba(19,51,36,0.4)] ring-1 ring-stone-200/70"
        >
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-green/15 via-transparent to-ochre-gold/15" />
          <span className="material-symbols-outlined relative text-[32px] text-foundation-green">handshake</span>
        </motion.div>

        <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white/80 px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-brand-green" />
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green">Partners &amp; Funders</span>
        </div>
        <h2 className="mt-3 font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">
          <BlurWords text="A National & Global Network" />
        </h2>
        <motion.p
          initial={{ opacity: 0, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, filter: 'blur(0px)' }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-3 max-w-md font-serif text-lg italic text-stone-slate"
        >
          of institutional partners and funders
        </motion.p>

        {/* Partner types */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 flex flex-wrap items-center justify-center gap-2"
        >
          {(Object.keys(KIND) as Kind[]).map((k) => (
            <span
              key={k}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-foundation-green shadow-[0_6px_14px_-10px_rgba(19,51,36,0.5)] ring-1 ring-stone-200/80"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${KIND[k].dot}`} />
              {KIND[k].label}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Mobile / tablet: same cards in a grid below the copy */}
      {/* At lg the wheels are aria-hidden, so this grid stays in the
          accessibility tree (sr-only) as the list of partner names. */}
      <div className="relative z-10 mx-auto mt-12 grid max-w-2xl grid-cols-2 justify-items-center gap-5 px-6 sm:grid-cols-4 lg:sr-only">
        {partners.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <PartnerCard partner={p} />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default RotatingPartners;
