import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';
import CountUp from '../CountUp';
import { IMPACT_CUMULATIVE, IMPACT_HEADING, IMPACT_STATS } from '../../data/impact';
import type { ImpactStat } from '../../data/impact';

/**
 * "Growing tree" variant of the homepage Impact section.
 * Desktop (>= 768px): a sapling grows up the centre; each of four branches ends in
 * a leaf cluster that pops in and carries one stat card. Mobile: a smaller tree
 * with the same four stats in a plain 2x2 grid below it (no absolute positioning).
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, amount: 0.25 } as const;

interface Branch {
  d: string;
  /** Branch end in the 1000x560 viewBox, where the leaf cluster sits. */
  x: number;
  y: number;
  /** Growth delay (s). */
  delay: number;
  /** Desktop card anchor, as % of the tree box. */
  cardLeft: string;
  cardTop: string;
  side: 'left' | 'right';
  rotate: number;
}

// Index matches IMPACT_STATS order (lower branches first, like real growth).
const BRANCHES: Branch[] = [
  { d: 'M500 430 C 440 425 380 410 300 370', x: 300, y: 370, delay: 0.45, cardLeft: '27%', cardTop: '66%', side: 'left', rotate: -20 },
  { d: 'M500 390 C 560 385 630 365 700 330', x: 700, y: 330, delay: 0.7, cardLeft: '73%', cardTop: '59%', side: 'right', rotate: 15 },
  { d: 'M500 290 C 450 270 400 220 340 170', x: 340, y: 170, delay: 0.95, cardLeft: '31%', cardTop: '30%', side: 'left', rotate: -35 },
  { d: 'M500 250 C 550 235 600 190 660 140', x: 660, y: 140, delay: 1.2, cardLeft: '69%', cardTop: '25%', side: 'right', rotate: 30 },
];

const BRANCH_DURATION = 0.9;
const TRUNK_DURATION = 1.6;

const LEAF_PATH = 'M0 0 C 8 -13 30 -13 38 0 C 30 13 8 13 0 0 Z';
const LEAF_FILLS = ['#6ab43e', '#2D5A43', '#8CC65E', '#245037', '#C59B27'];
const LEAF_ANGLES = [-70, -35, 0, 35, 70, 145];

function LeafCluster({ x, y, base, scale = 1 }: { x: number; y: number; base: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${base}) scale(${scale})`}>
      {LEAF_ANGLES.map((a, i) => (
        <path
          key={a}
          d={LEAF_PATH}
          transform={`rotate(${a})`}
          fill={LEAF_FILLS[i % LEAF_FILLS.length]}
          fillOpacity={i === 4 ? 0.85 : 0.92}
        />
      ))}
      <circle r="4.5" fill="#FDFBF7" fillOpacity="0.9" />
    </g>
  );
}

function Tree() {
  return (
    <svg
      viewBox="0 0 1000 560"
      className="absolute inset-0 h-full w-full"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Ground */}
      <motion.ellipse
        cx="500"
        cy="545"
        rx="190"
        ry="9"
        fill="#E9D28B"
        fillOpacity="0.45"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.8 }}
      />
      {/* Roots */}
      <motion.path
        d="M500 540 C 470 540 440 546 410 545 M500 540 C 535 540 570 546 600 545"
        stroke="#4A3413"
        strokeOpacity="0.55"
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.6, ease: EASE }}
      />
      {/* Branches */}
      {BRANCHES.map((b) => (
        <motion.path
          key={b.d}
          d={b.d}
          stroke="#2D5A43"
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: BRANCH_DURATION, delay: b.delay, ease: EASE }}
        />
      ))}
      {/* Trunk */}
      <motion.path
        d="M500 540 C 500 470 494 400 500 330 C 506 260 498 190 500 118"
        stroke="#4A3413"
        strokeWidth="9"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: TRUNK_DURATION, ease: EASE }}
      />
      {/* Crown */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={{ opacity: 0, scale: 0.2 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.7, delay: TRUNK_DURATION - 0.3, ease: EASE }}
      >
        <g className="imp-grow-sway">
          <LeafCluster x={500} y={112} base={-90} scale={1.35} />
        </g>
      </motion.g>
      {/* Branch-end leaf clusters */}
      {BRANCHES.map((b) => (
        <motion.g
          key={`leaf-${b.d}`}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          initial={{ opacity: 0, scale: 0.2 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.6, delay: b.delay + BRANCH_DURATION - 0.15, ease: EASE }}
        >
          <LeafCluster x={b.x} y={b.y} base={b.rotate} scale={1.15} />
        </motion.g>
      ))}
    </svg>
  );
}

function EstTag() {
  return (
    <span className="inline-flex items-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 px-1.5 py-px text-[10px] font-mono font-bold uppercase leading-none tracking-wider text-[#85650F]">
      est.
    </span>
  );
}

function StatBody({ stat, align }: { stat: ImpactStat; align: 'center' | 'left' | 'right' }) {
  const alignCls = align === 'left' ? 'items-end text-right' : align === 'right' ? 'items-start text-left' : 'items-center text-center';
  const rowCls = align === 'center' ? 'justify-center' : '';
  return (
    <div className={`flex flex-col gap-1.5 ${alignCls}`}>
      <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${rowCls}`}>
        {align === 'left' && stat.estimate && <EstTag />}
        <span className="font-serif text-3xl font-bold leading-none tracking-tight text-foundation-dark lg:text-4xl">
          <CountUp>{stat.value}</CountUp>
        </span>
        {align !== 'left' && stat.estimate && <EstTag />}
      </div>
      <p className="font-sans text-xs leading-snug text-stone-slate">{stat.label}</p>
    </div>
  );
}

const DOT_GRID = {
  backgroundImage: 'radial-gradient(rgba(19,51,36,0.09) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
} as const;

const ImpactGrowth = () => {
  return (
    <section id="impact" className="relative w-full overflow-hidden border-b border-subtle-border bg-warm-ivory py-16">
      <style>{`
        @keyframes imp-grow-sway {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        .imp-grow-sway {
          transform-box: fill-box;
          transform-origin: 50% 100%;
          animation: imp-grow-sway 6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .imp-grow-sway { animation: none; }
        }
      `}</style>

      {/* Ground: dot grid + soft green/gold glows */}
      <div className="pointer-events-none absolute inset-0" style={DOT_GRID} aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(106,180,62,0.16) 0%, rgba(106,180,62,0) 65%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(197,155,39,0.16) 0%, rgba(197,155,39,0) 65%)' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-subtle-border pb-6 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-green"></span>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">{IMPACT_HEADING.eyebrow}</span>
            </div>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">{IMPACT_HEADING.title}</h2>
          </div>
          <span className="max-w-xs font-sans text-xs text-stone-slate md:text-right">{IMPACT_HEADING.note}</span>
        </div>

        {/* Tree (+ desktop stat nodes) */}
        <div className="relative mx-auto aspect-[1000/560] w-full max-w-[460px] md:max-w-[1000px]">
          <Tree />
          <ul className="hidden md:block">
            {IMPACT_STATS.map((stat, i) => {
              const b = BRANCHES[i % BRANCHES.length];
              const isLeft = b.side === 'left';
              return (
                <li
                  key={stat.key}
                  className={`absolute -translate-y-1/2 ${isLeft ? '-translate-x-full' : ''}`}
                  style={{ left: b.cardLeft, top: b.cardTop }}
                >
                  <motion.div
                    className="w-[176px] rounded-2xl border border-subtle-border bg-white/90 px-4 py-3.5 shadow-card lg:w-[236px] lg:px-5 lg:py-4"
                    style={{ transformOrigin: isLeft ? 'right center' : 'left center' }}
                    initial={{ opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 0.55, delay: b.delay + BRANCH_DURATION - 0.1, ease: EASE }}
                  >
                    <StatBody stat={stat} align={isLeft ? 'left' : 'right'} />
                  </motion.div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Mobile: clean 2x2 grid */}
        <ul className="mt-6 grid grid-cols-2 gap-3 md:hidden">
          {IMPACT_STATS.map((stat, i) => (
            <motion.li
              key={stat.key}
              className="rounded-2xl border border-subtle-border bg-white/90 px-3 py-4 shadow-card"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.5, delay: 0.5 + i * 0.12, ease: EASE }}
            >
              <StatBody stat={stat} align="center" />
            </motion.li>
          ))}
        </ul>

        {/* Cumulative strip */}
        <motion.div
          className="mt-10 flex items-start gap-4 rounded-2xl border border-subtle-border bg-warm-alabaster/70 px-5 py-4 sm:items-center sm:px-6"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 text-[#85650F]">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="font-sans text-xs leading-relaxed text-stone-slate sm:text-sm">
            Estimated cumulative lives impacted:{' '}
            <strong className="text-foundation-dark">
              <CountUp>{IMPACT_CUMULATIVE.lives}</CountUp> {IMPACT_CUMULATIVE.livesNote}
            </strong>
            , including up to <CountUp>{IMPACT_CUMULATIVE.suppliers}</CountUp> {IMPACT_CUMULATIVE.text}.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ImpactGrowth;
