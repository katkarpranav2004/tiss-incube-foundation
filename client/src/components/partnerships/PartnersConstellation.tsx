import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';

import {
  ACADEMIC_PARTNERS,
  FIELD_PARTNERSHIPS,
  INSTITUTIONAL_PARTNERS,
} from '../../data/partnerships';

/**
 * "Constellation" concept for the Partnerships page.
 * TIF is a glowing gold node at the centre of a slowly orbiting ring of institutional partner nodes,
 * joined to the centre by hairlines that draw in on load. Hovering, focusing or tapping a node
 * brightens its line and fills a calm detail card. Below: academic partners hang off a TISS node,
 * field partnerships form a slim horizontal trail of stars, and the Azisly.ai MoU is a featured moment.
 * Only transform / opacity / pathLength are animated; the orbit itself is a CSS transform that pauses
 * on hover/focus and is disabled under prefers-reduced-motion.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, amount: 0.25 } as const;

const LABEL = 'font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]';

const DOT_GRID = {
  backgroundImage: 'radial-gradient(rgba(19,51,36,0.09) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
  WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%)',
  maskImage: 'radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%)',
} as const;

const ORBIT_STYLES = `
@keyframes tp-spin { to { transform: rotate(360deg); } }
@keyframes tp-unspin { to { transform: rotate(-360deg); } }
.tp-orbit { animation: tp-spin 360s linear infinite; }
.tp-unspin { animation: tp-unspin 360s linear infinite; }
.tp-stage:hover .tp-orbit, .tp-stage:hover .tp-unspin,
.tp-stage:focus-within .tp-orbit, .tp-stage:focus-within .tp-unspin,
.tp-stage[data-hold="true"] .tp-orbit, .tp-stage[data-hold="true"] .tp-unspin { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .tp-orbit, .tp-unspin { animation: none; }
}
`;

const STAR_PATH = 'M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z';

/** Faint background stars for the stage (fixed coordinates in a 0-100 box). */
const BG_STARS: ReadonlyArray<readonly [number, number, number]> = [
  [8, 14, 0.5], [20, 6, 0.35], [92, 12, 0.45], [96, 44, 0.3], [5, 62, 0.35],
  [12, 90, 0.5], [30, 96, 0.3], [78, 95, 0.45], [94, 80, 0.35], [50, 3, 0.3], [64, 8, 0.25], [3, 38, 0.3],
];

const ORBIT_RADIUS = 37;
const CENTRE_GAP = 11;
const TILE_GAP = 8.6;

interface NodePos {
  x: number;
  y: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

const NODES: NodePos[] = INSTITUTIONAL_PARTNERS.map((_, i, arr) => {
  const a = ((-90 + (360 / arr.length) * i + 180 / arr.length) * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {
    x: r2(50 + ORBIT_RADIUS * c),
    y: r2(50 + ORBIT_RADIUS * s),
    x0: r2(50 + CENTRE_GAP * c),
    y0: r2(50 + CENTRE_GAP * s),
    x1: r2(50 + (ORBIT_RADIUS - TILE_GAP) * c),
    y1: r2(50 + (ORBIT_RADIUS - TILE_GAP) * s),
  };
});

const pad = (n: number) => String(n).padStart(2, '0');

/** Sort field partnerships chronologically (stable; ranges such as "2019–20" sort by their first year). */
const TRAIL = FIELD_PARTNERSHIPS.map((f, i) => ({ f, i }))
  .sort((a, b) => parseInt(a.f.year, 10) - parseInt(b.f.year, 10) || a.i - b.i)
  .map((x) => x.f);

function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}

function LogoTile({ src, className = '' }: { src: string; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_2px_rgba(12,35,24,0.12)] ring-1 ring-subtle-border ${className}`}
    >
      <img src={src} alt="" className="h-full w-full object-contain p-[16%]" loading="lazy" />
    </span>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Hero                                                                                        */
/* ------------------------------------------------------------------------------------------ */

function Hero() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const partner = INSTITUTIONAL_PARTNERS[active];

  return (
    <section className="relative overflow-hidden bg-warm-ivory pb-20 pt-16 sm:pb-24 sm:pt-20">
      <style>{ORBIT_STYLES}</style>
      <div className="pointer-events-none absolute inset-0" style={DOT_GRID} aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-24 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.10)_0%,transparent_65%)] lg:left-[72%]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl gap-x-12 gap-y-8 px-4 sm:px-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:px-8">
        {/* Heading */}
        <div className="order-1 lg:self-end">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className={LABEL}
          >
            Partnerships
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
            className="mt-4 font-serif text-4xl font-medium leading-[1.05] tracking-tight text-foundation-green sm:text-5xl lg:text-6xl"
          >
            Our Partners &amp; <span className="italic text-[#85650F]">Funders</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
            className="mt-5 max-w-xl text-base leading-relaxed text-stone-slate sm:text-lg"
          >
            A national and global network of institutions, government bodies, universities and district
            administrations that TIF has worked alongside since 2012.
          </motion.p>
        </div>

        {/* Constellation stage (md and up) */}
        <div className="order-2 hidden md:block lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div
            className="tp-stage relative mx-auto aspect-square w-full max-w-[620px]"
            data-hold={held ? 'true' : 'false'}
          >
            {/* static layer: guide rings, stars */}
            <svg
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="50" cy="50" r={ORBIT_RADIUS} stroke="#C59B27" strokeOpacity="0.28" strokeWidth="0.18" strokeDasharray="0.6 1.6" />
              <circle cx="50" cy="50" r="24" stroke="#2D5A43" strokeOpacity="0.14" strokeWidth="0.18" />
              <circle cx="50" cy="50" r="46.5" stroke="#2D5A43" strokeOpacity="0.1" strokeWidth="0.18" />
              {BG_STARS.map(([x, y, o]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="0.45" fill="#C59B27" fillOpacity={o} />
              ))}
            </svg>

            {/* orbiting layer: lines + partner nodes */}
            <div className="tp-orbit absolute inset-0">
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                {NODES.map((n, i) => (
                  <motion.path
                    key={INSTITUTIONAL_PARTNERS[i].name}
                    d={`M${n.x0} ${n.y0} L${n.x1} ${n.y1}`}
                    strokeLinecap="round"
                    strokeWidth={active === i ? 0.32 : 0.2}
                    stroke={active === i ? '#C59B27' : '#2D5A43'}
                    strokeOpacity={active === i ? 1 : 0.4}
                    style={{ transition: 'stroke 0.4s ease, stroke-opacity 0.4s ease, stroke-width 0.4s ease' }}
                    initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, delay: 0.5 + i * 0.12, ease: EASE }}
                  />
                ))}
              </svg>

              {INSTITUTIONAL_PARTNERS.map((p, i) => {
                const n = NODES[i];
                const isActive = active === i;
                return (
                  <div
                    key={p.name}
                    className="absolute w-[14%] -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${n.x}%`, top: `${n.y}%` }}
                  >
                    <div className="tp-unspin">
                      <motion.div
                        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.9 + i * 0.12, ease: EASE }}
                      >
                        <button
                          type="button"
                          aria-label={p.name}
                          aria-pressed={isActive}
                          onPointerEnter={() => setActive(i)}
                          onFocus={() => setActive(i)}
                          onClick={() => setActive(i)}
                          className={`group relative block aspect-square w-full rounded-full outline-none transition-transform duration-500 ease-out focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory ${
                            isActive ? '-translate-y-1 scale-110' : 'hover:-translate-y-1 hover:scale-105'
                          }`}
                        >
                          <span
                            className={`absolute -inset-2 rounded-full bg-ochre-gold/25 transition-opacity duration-500 ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                            aria-hidden="true"
                          />
                          <LogoTile
                            src={p.src}
                            className={`relative h-full w-full transition-opacity duration-500 ${
                              isActive ? 'opacity-100 ring-2 !ring-ochre-gold' : 'opacity-90'
                            }`}
                          />
                        </button>
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* TIF node */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 w-[19%] -translate-x-1/2 -translate-y-1/2">
              <motion.span
                aria-hidden="true"
                className="absolute -inset-[38%] rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.38)_0%,rgba(197,155,39,0)_68%)]"
                animate={reduce ? undefined : { scale: [1, 1.12, 1], opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: EASE }}
                className="relative flex aspect-square w-full flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#F3DFA0_0%,#C59B27_55%,#9B7615_100%)] text-foundation-dark shadow-[0_0_0_5px_rgba(253,251,247,0.9),0_0_0_6px_rgba(197,155,39,0.5)]"
              >
                <span className="font-serif text-[clamp(1.4rem,4.4vw,2.4rem)] font-semibold leading-none tracking-tight">TIF</span>
                <span className="mt-1 font-mono text-[clamp(5px,0.95vw,8px)] font-bold uppercase tracking-[0.18em] opacity-75">Since 2012</span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Phone fallback: tidy tappable grid */}
        <div className="order-2 md:hidden">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#F3DFA0_0%,#C59B27_55%,#9B7615_100%)] font-serif text-lg font-semibold text-foundation-dark shadow-[0_0_0_4px_rgba(197,155,39,0.18)]">
              TIF
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-ochre-gold/70 to-forest-leaf/20" aria-hidden="true" />
            <span className={LABEL}>{INSTITUTIONAL_PARTNERS.length} institutions</span>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {INSTITUTIONAL_PARTNERS.map((p, i) => (
              <li key={p.name}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                  className={`flex h-full w-full flex-col items-center gap-2 rounded-2xl border bg-white px-3 py-4 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold ${
                    active === i ? 'border-ochre-gold shadow-card' : 'border-subtle-border'
                  }`}
                >
                  <LogoTile src={p.src} className="h-14 w-14" />
                  <span className="font-serif text-[13px] font-medium leading-snug text-foundation-green">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Detail card */}
        <div className="order-3 lg:col-start-1 lg:row-start-2 lg:self-start">
          <div
            className="min-h-[214px] rounded-2xl border border-subtle-border bg-white/90 p-6 shadow-card sm:min-h-[196px] sm:p-7"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={partner.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <div className="flex items-center gap-4">
                  <LogoTile src={partner.src} className="h-14 w-14" />
                  <div className="min-w-0">
                    <p className={LABEL}>
                      Institutional partner · {pad(active + 1)} / {pad(INSTITUTIONAL_PARTNERS.length)}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-medium leading-tight text-foundation-green sm:text-2xl">
                      {partner.name}
                    </h2>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-stone-slate">{partner.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone-slate/80">
              <span className="hidden md:inline">Hover, focus or tap a node</span>
              <span className="md:hidden">Tap a partner to read more</span>
            </p>
            <button
              type="button"
              aria-pressed={held}
              onClick={() => setHeld((h) => !h)}
              className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#85650F] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold md:inline"
            >
              {held ? 'Resume orbit' : 'Pause orbit'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Academic network: chips linked to a TISS node                                                */
/* ------------------------------------------------------------------------------------------ */

function Academic() {
  return (
    <section className="relative bg-warm-alabaster py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className={LABEL}>Academic Network</p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-foundation-green sm:text-4xl">
            International Institutional Partners
          </h2>
          <p className="mt-4 text-base leading-relaxed text-stone-slate">
            Universities and incubation centres abroad that TIF is connected to.
          </p>
        </div>

        <div className="mt-12 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex flex-col items-center"
          >
            <LogoTile src="/leadership/tiss.png" className="h-20 w-20 !ring-2 !ring-ochre-gold shadow-card" />
            <span className={`${LABEL} mt-3`}>TISS Mumbai</span>
          </motion.div>

          {/* desktop connectors */}
          <div className="relative mt-4 hidden w-full lg:block" aria-hidden="true">
            <motion.span
              className="mx-auto block h-8 w-px origin-top bg-ochre-gold/60"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
            />
            <motion.span
              className="absolute left-[10%] right-[10%] top-8 block h-px origin-center bg-ochre-gold/60"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
            />
          </div>

          <ul className="relative mt-8 grid w-full grid-cols-1 gap-4 border-l border-ochre-gold/50 pl-6 sm:grid-cols-2 sm:border-l-0 sm:pl-0 lg:mt-8 lg:grid-cols-5">
            {ACADEMIC_PARTNERS.map((p, i) => (
              <motion.li
                key={p.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.6, delay: 0.5 + i * 0.1, ease: EASE }}
                className="relative flex flex-col items-center rounded-2xl border border-subtle-border bg-white px-5 py-6 text-center transition-transform duration-500 hover:-translate-y-1"
              >
                {/* rail dot (mobile) / drop line (desktop) */}
                <span
                  className="absolute -left-[29px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-ochre-gold ring-4 ring-warm-alabaster sm:hidden"
                  aria-hidden="true"
                />
                <span
                  className="absolute -top-8 left-1/2 hidden h-8 w-px -translate-x-1/2 bg-ochre-gold/60 lg:block"
                  aria-hidden="true"
                />
                <Star className="h-4 w-4 text-ochre-gold" />
                <h3 className="mt-3 font-serif text-lg font-medium leading-snug text-foundation-green">{p.name}</h3>
                <p className="mt-2 flex items-start justify-center gap-1.5 font-mono text-[10px] font-bold uppercase leading-relaxed tracking-[0.16em] text-[#85650F]">
                  <MapPin className="mt-[1px] h-3 w-3 shrink-0" aria-hidden="true" />
                  {p.place}
                </p>
                <p className="sr-only">{p.description}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Field partnerships: horizontal trail                                                        */
/* ------------------------------------------------------------------------------------------ */

function Trail() {
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);

  const nudge = (dir: 1 | -1) => {
    scroller.current?.scrollBy({ left: dir * 300, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative bg-warm-ivory py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className={LABEL}>On the Ground</p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-foundation-green sm:text-4xl">
              State &amp; District Partnerships
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-slate">
              A chronology of programme, government and district-level partnerships since 2012.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label="Scroll partnerships trail back"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-subtle-border bg-white text-foundation-green transition-colors hover:border-ochre-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label="Scroll partnerships trail forward"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-subtle-border bg-white text-foundation-green transition-colors hover:border-ochre-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-12 max-w-[1600px]">
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="Field partnerships timeline, scrollable"
          className="snap-x snap-proximity overflow-x-auto pb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ochre-gold"
        >
          <ol className="relative flex w-max gap-5 px-4 pt-1 sm:px-6 lg:px-8">
            <motion.span
              aria-hidden="true"
              className="absolute left-0 right-0 top-[13px] h-px origin-left bg-gradient-to-r from-ochre-gold/80 via-forest-leaf/40 to-ochre-gold/60"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: EASE }}
            />
            {TRAIL.map((f, i) => (
              <motion.li
                key={`${f.year}-${f.title}-${f.place ?? i}`}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: Math.min(i, 6) * 0.06, ease: EASE }}
                className="relative flex w-[268px] shrink-0 snap-start flex-col"
              >
                <span className="relative z-10 flex h-[26px] w-[26px] items-center justify-center rounded-full bg-warm-ivory">
                  <Star className="h-[18px] w-[18px] text-ochre-gold" />
                </span>
                <div className="mt-4 flex-1 rounded-2xl border border-subtle-border bg-white p-5 transition-transform duration-500 hover:-translate-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className={LABEL}>{f.year}</span>
                    {f.logo && <LogoTile src={f.logo} className="h-9 w-9" />}
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-medium leading-snug text-foundation-green">{f.title}</h3>
                  {f.place && <p className="mt-1 text-xs font-semibold text-heritage-sage">{f.place}</p>}
                  <p className="mt-3 text-[13px] leading-relaxed text-stone-slate">{f.description}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-warm-ivory to-transparent sm:w-12"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-warm-ivory to-transparent sm:w-12"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Featured: TIF x Azisly.ai                                                                   */
/* ------------------------------------------------------------------------------------------ */

function Featured() {
  return (
    <section className="bg-warm-ivory px-4 pb-4 pt-32 sm:px-6 sm:pt-36 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-foundation-dark">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(233,210,139,0.14) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            WebkitMaskImage: 'radial-gradient(ellipse at 20% 50%, #000 10%, transparent 70%)',
            maskImage: 'radial-gradient(ellipse at 20% 50%, #000 10%, transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 top-1/2 h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.22)_0%,transparent_65%)]"
          aria-hidden="true"
        />

        <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:p-14">
          <motion.figure
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative"
          >
            <span
              className="absolute -inset-3 rounded-[1.6rem] border border-ochre-gold/40"
              aria-hidden="true"
            />
            <img
              src="/partnerships/azisly-mou-signing.png"
              alt="TIF and Azisly.ai signing the MoU"
              className="relative h-auto w-full rounded-2xl object-contain shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]"
              loading="lazy"
            />
          </motion.figure>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
          >
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ochre-light">
              New partnership · Industry &amp; Innovation
            </p>
            <h2 className="mt-4 font-serif text-3xl font-medium leading-[1.1] tracking-tight text-warm-ivory sm:text-4xl lg:text-[2.6rem]">
              TIF <span className="text-ochre-light">×</span> Azisly.ai
            </h2>
            <p className="mt-3 font-serif text-lg italic leading-snug text-ochre-light sm:text-xl">
              Advancing AI-enabled entrepreneurship education
            </p>
            <p className="mt-5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-warm-ivory/80">
              <Star className="h-3.5 w-3.5 text-ochre-gold" />
              Gurugram, Haryana · 2025
            </p>
            <p className="mt-5 text-sm leading-relaxed text-warm-ivory/80 sm:text-[15px]">
              TISS Incube Foundation (TIF) has entered into an MoU with Azisly.ai to launch an online course on
              entrepreneurship and the applied use of AI for young graduates and professionals. The partnership pairs
              TIF's decade of grassroots entrepreneurship experience — having trained and mentored 400+ enterprises as
              an incubation centre under TISS Mumbai's Centre for Social Entrepreneurship — with Azisly.ai's
              AI-enabled, industry-relevant approach to learning and employability. It marks a new step for TIF
              Gurukul, extending credible entrepreneurship education beyond institutional boundaries.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const PartnersConstellation = () => (
  <div className="overflow-x-clip bg-warm-ivory">
    <Featured />
    <Hero />
    <Academic />
    <Trail />
  </div>
);

export default PartnersConstellation;
