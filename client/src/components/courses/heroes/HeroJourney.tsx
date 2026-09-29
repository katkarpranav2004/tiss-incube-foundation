import { useId } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, type Easing, type Variants } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { ArrowLeft, Award, BookOpen, ClipboardCheck, Download, GraduationCap, Ticket } from 'lucide-react';
import { Container } from '../../ui/Primitives';
import { formatINR, type TifCourse } from '../../../data/courses';
import type { CourseHeroProps } from './types';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Desktop journey geometry (SVG user units, scaled uniformly)         */
/* ------------------------------------------------------------------ */
// The band spans the whole journey grid: columns 1fr 1fr 1fr 0.8fr (must
// match the md:grid-cols-[...] class below). Each milestone node sits near
// the left edge of its column so the card text below lines up with it; the
// line then runs on and ends hidden under the certificate in column 4.
type Pt = readonly [number, number];
type Seg = readonly [Pt, Pt, Pt, Pt];

const VB_W = 1000;
const VB_H = 94;
const COL_U = VB_W / 3.8;
const STATIONS: readonly Pt[] = [
  [30, 68],
  [COL_U + 30, 32],
  [2 * COL_U + 30, 68],
];
const LINE_END: Pt = [3 * COL_U + 56, 36];

/** A soft half-wave with horizontal tangents, so the line "rests" on every station. */
const wave = (a: Pt, b: Pt): Seg => {
  const k = (b[0] - a[0]) * 0.42;
  return [a, [a[0] + k, a[1]], [b[0] - k, b[1]], b];
};
const SEGMENTS: readonly Seg[] = [
  wave(STATIONS[0], STATIONS[1]),
  wave(STATIONS[1], STATIONS[2]),
  wave(STATIONS[2], LINE_END),
];
const PATH_D = SEGMENTS.reduce(
  (d, [, c1, c2, p]) => `${d} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`,
  `M${STATIONS[0][0]} ${STATIONS[0][1]}`,
);

const bez = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
const segLength = (s: Seg) => {
  let len = 0;
  let px = s[0][0];
  let py = s[0][1];
  for (let i = 1; i <= 64; i++) {
    const t = i / 64;
    const x = bez(s[0][0], s[1][0], s[2][0], s[3][0], t);
    const y = bez(s[0][1], s[1][1], s[2][1], s[3][1], t);
    len += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return len;
};
const LENGTHS = SEGMENTS.map(segLength);
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);
/** Arc-length fraction of the path at which each station sits. */
const STATION_FRACTION = [0, LENGTHS[0] / TOTAL, (LENGTHS[0] + LENGTHS[1]) / TOTAL];

// The line draws with an ease-in-out; to light each node exactly as the
// line reaches it we invert the easing (progress -> time) numerically.
const DRAW_EASE = [0.42, 0, 0.3, 1] as const;
const unitCubic = (p1: number, p2: number, t: number) => bez(0, p1, p2, 1, t);
const timeAtProgress = (f: number) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (unitCubic(DRAW_EASE[1], DRAW_EASE[3], mid) < f) lo = mid;
    else hi = mid;
  }
  return unitCubic(DRAW_EASE[0], DRAW_EASE[2], (lo + hi) / 2);
};

const DRAW_DELAY = 0.55;
const DRAW_DUR = 2.2;
const STATION_AT = STATION_FRACTION.map((f, i) => (i === 0 ? DRAW_DELAY - 0.1 : DRAW_DELAY + DRAW_DUR * timeAtProgress(f)));
const CERT_AT = DRAW_DELAY + DRAW_DUR - 0.2;

/* Mobile: one rail segment per row, drawn back to back, so each node lights
   exactly when its segment starts regardless of how tall the rows wrap. */
const M_BEGIN = 0.2;
const M_SEG = 0.6;
const M_TAIL = 0.3;
const mSegStart = (i: number) => M_BEGIN + 0.1 + i * M_SEG;
const M_NODE_AT = [M_BEGIN, mSegStart(1) + 0.06, mSegStart(2) + 0.06];
const M_CERT_AT = mSegStart(3) + M_TAIL - 0.05;
const RAIL_COLORS = ['#2D5A43', '#4F8F3A', '#8DB23A', '#BC9F2A', '#C59B27'];

/* ------------------------------------------------------------------ */
/* Variants                                                            */
/* ------------------------------------------------------------------ */
const drawV = (delay: number, duration: number, ease: Easing | readonly [number, number, number, number]): Variants => ({
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay, duration, ease: ease as Easing }, opacity: { delay, duration: 0.01 } },
  },
});

const litV = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 0.45 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { delay, type: 'spring', stiffness: 420, damping: 17, opacity: { delay, duration: 0.22 } },
  },
});

const haloV = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 1 },
  show: {
    opacity: [0, 0.75, 0],
    scale: [1, 1.05, 2.1],
    transition: { delay, duration: 1.15, times: [0, 0.08, 1], ease: 'easeOut' },
  },
});

const riseV = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { delay, duration: 0.6, ease: EASE } },
});

const popV = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 22, scale: 0.72 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay, type: 'spring', stiffness: 240, damping: 17, opacity: { delay, duration: 0.3 } },
  },
});

const tiltV = (delay: number): Variants => ({
  hidden: { rotate: -12 },
  show: { rotate: 4, transition: { delay, type: 'spring', stiffness: 150, damping: 13 } },
});

const sealV = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 0.3, rotate: -45 },
  show: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { delay, type: 'spring', stiffness: 380, damping: 15, opacity: { delay, duration: 0.2 } },
  },
});

const ringV = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: [0, 0.9, 0],
    scale: [0.96, 1, 1.14],
    transition: { delay, duration: 1.3, times: [0, 0.14, 1], ease: 'easeOut' },
  },
});

const dotV = (delay: number): Variants => ({
  hidden: { opacity: 0, scale: 0 },
  show: { opacity: 1, scale: 1, transition: { delay, type: 'spring', stiffness: 500, damping: 20 } },
});

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
interface Milestone {
  key: string;
  title: string;
  hours: number;
  unit: string;
  icon: LucideIcon;
  gold?: boolean;
  items: { label: string; meta?: string }[];
  more?: string;
}

const buildMilestones = (course: TifCourse): Milestone[] => {
  const shown = course.modules.slice(0, 3);
  const extra = course.modules.length - shown.length;
  const certificate = course.why.find((w) => /certif/i.test(w.title));
  return [
    {
      key: 'learn',
      title: 'Learn',
      hours: course.hours.learning,
      unit: `hrs · ${course.modules.length} modules`,
      icon: BookOpen,
      items: shown.map((m) => ({ label: m.title })),
      more: extra > 0 ? `+ ${extra} more modules` : undefined,
    },
    {
      key: 'prove',
      title: 'Prove it',
      hours: course.hours.proving,
      unit: 'hrs · assessed',
      icon: ClipboardCheck,
      items: course.assessment.map((a) => ({ label: a.title, meta: `${a.hours} hrs` })),
    },
    {
      key: 'certify',
      title: 'Get certified',
      hours: course.hours.total,
      unit: 'certified hrs',
      icon: Award,
      gold: true,
      items: [
        { label: `${course.hours.learning} learning + ${course.hours.proving} proving hours` },
        { label: certificate?.text ?? 'Earn a verifiable certificate from TISS Incube Foundation.' },
      ],
    },
  ];
};

const MilestoneBody = ({ m }: { m: Milestone }) => (
  <>
    <h3 className="font-serif text-[1.4rem] font-bold leading-tight tracking-[-0.01em] text-foundation-dark">{m.title}</h3>
    <p className={m.gold ? 'mt-1 flex items-baseline gap-1.5 text-[#85650F]' : 'mt-1 flex items-baseline gap-1.5 text-forest-leaf'}>
      <span className="font-serif text-[1.55rem] font-bold leading-none tracking-tight">{m.hours}</span>
      <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider">{m.unit}</span>
    </p>
    <ul className="mt-3 space-y-1.5 text-[13px] leading-snug text-stone-slate">
      {m.items.map((it) => (
        <li key={it.label} className="flex items-start gap-2">
          <span aria-hidden="true" className={m.gold ? 'mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-ochre-gold' : 'mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green'} />
          <span className="min-w-0">
            {it.label}
            {it.meta ? (
              <span className="ml-2 inline-block whitespace-nowrap rounded-md bg-warm-alabaster px-1.5 py-px align-[1px] font-mono text-[10.5px] font-semibold text-heritage-sage">
                {it.meta}
              </span>
            ) : null}
          </span>
        </li>
      ))}
      {m.more ? (
        <li className="pl-3.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#85650F]">{m.more}</li>
      ) : null}
    </ul>
  </>
);

/** Milestone node: a dashed "pending" stop that lights up when the line arrives. */
const StationNode = ({ icon: Icon, at, n, sizeClass }: { icon: LucideIcon; at: number; n: number; sizeClass: string }) => (
  <span aria-hidden="true" className={`relative block ${sizeClass}`}>
    <span className="absolute inset-0 flex items-center justify-center rounded-full border-2 border-dashed border-[#CFC3AA] bg-parchment text-[#B3A78D]">
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
    </span>
    <motion.span variants={haloV(at)} className="absolute inset-0 rounded-full border-2 border-brand-green" />
    <motion.span
      variants={litV(at)}
      className="absolute inset-0 flex items-center justify-center rounded-full bg-foundation-green text-ochre-light shadow-[0_12px_24px_-10px_rgba(12,35,24,0.75)] ring-4 ring-white"
    >
      <Icon className="h-5 w-5" strokeWidth={1.9} />
      <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ochre-gold font-mono text-[9.5px] font-bold text-foundation-dark ring-2 ring-white">
        {n}
      </span>
    </motion.span>
  </span>
);

/** The destination: a tilted certificate preview that pops in once the line lands. */
const CertificateCard = ({ src, at, className, widthClass }: { src: string; at: number; className: string; widthClass: string }) => (
  <motion.figure variants={popV(at)} className={className}>
    <div className={`hero-jny-float relative ${widthClass}`}>
      <motion.div
        variants={tiltV(at)}
        className="relative rounded-[12px] bg-white p-[5px] shadow-[0_32px_56px_-28px_rgba(12,35,24,0.7),0_2px_6px_-2px_rgba(12,35,24,0.14)] ring-1 ring-subtle-border"
      >
        <img
          src={src}
          alt="Preview of the verifiable certificate issued by TISS Incube Foundation"
          width={600}
          height={828}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-[8px]"
        />
        <motion.span aria-hidden="true" variants={ringV(at + 0.18)} className="pointer-events-none absolute -inset-2 rounded-[18px] border-2 border-ochre-gold" />
        <motion.span
          aria-hidden="true"
          variants={sealV(at + 0.28)}
          className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full bg-ochre-gold text-foundation-dark shadow-[0_10px_20px_-8px_rgba(12,35,24,0.6)] ring-4 ring-white"
        >
          <Award className="h-5 w-5" strokeWidth={2} />
        </motion.span>
      </motion.div>
    </div>
    <figcaption className="mt-4 text-center font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#85650F]">Certificate preview</figcaption>
  </motion.figure>
);

const CSS = `
@keyframes hero-jny-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -7px, 0); }
}
.hero-jny-float { animation: hero-jny-float 7s ease-in-out 3.6s infinite; }
@media (prefers-reduced-motion: reduce) {
  .hero-jny-float { animation: none; }
}
`;

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
/** Variant — "Journey": the program story at a glance. A line draws itself
    through Learn → Prove it → Get certified and lands on the certificate. */
const HeroJourney = ({ course, onRegister }: CourseHeroProps) => {
  const reduce = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const headingId = `${uid}-journey`;
  const gradId = `${uid}-line`;
  const fee = formatINR(course.fee.amount);
  const milestones = buildMilestones(course);
  const [lead, ...rest] = course.title.split(' & ');
  const tail = rest.join(' & ');

  // Reduced motion: render the finished journey straight away.
  const stage = reduce
    ? ({ initial: false, animate: 'show' } as const)
    : ({ initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.3 } } as const);

  return (
    <section className="relative isolate overflow-hidden border-b border-subtle-border bg-warm-ivory">
      <style>{CSS}</style>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-40 -top-56 h-[36rem] w-[36rem] rounded-full bg-ochre-light/35 blur-3xl" />
        <div className="absolute -left-48 top-[38%] h-[32rem] w-[32rem] rounded-full bg-brand-green/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(19,51,36,0.07)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_40%_10%,black_15%,transparent_65%)]" />
      </div>

      <Container className="pb-12 pt-8 md:pt-9">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-stone-slate transition-colors hover:text-foundation-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All courses
        </Link>

        {/* ---------------- Copy ---------------- */}
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end lg:gap-10 xl:gap-14">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
            <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full border border-brand-green/25 bg-white/80 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-green" />
              {course.kicker}
              <span aria-hidden="true" className="text-ochre-gold">
                /
              </span>
              <span>
                {course.duration} · {course.mode}
              </span>
            </span>
            <h1 className="mt-5 font-serif text-[2.4rem] font-bold leading-[1.04] tracking-[-0.02em] text-foundation-dark sm:text-5xl lg:text-[2.95rem] xl:text-[3.5rem]">
              {lead}
              {tail ? (
                <>
                  {' '}
                  <br className="hidden sm:inline" />
                  <span className="silk-accent whitespace-nowrap font-medium italic">&amp; {tail}</span>
                </>
              ) : null}
            </h1>
            <p className="mt-4 font-serif text-xl italic text-heritage-sage sm:text-[1.35rem]">{course.tagline}</p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-stone-slate">{course.summary}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="flex flex-col gap-4 lg:pb-1"
          >
            <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={onRegister}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-foundation-green px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory shadow-[0_16px_34px_-16px_rgba(19,51,36,0.75)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-forest-leaf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory"
              >
                <GraduationCap className="h-4 w-4 text-ochre-light" aria-hidden="true" /> Register now · {fee} {course.fee.note}
              </button>
              <a
                href={course.brochure}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-forest-leaf/30 bg-white px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf transition-colors hover:border-forest-leaf/60 hover:bg-brand-green/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Brochure
              </a>
            </div>
            <ul className="space-y-2 text-[13px] leading-snug text-stone-slate">
              <li className="flex items-start gap-2">
                <Ticket className="mt-px h-4 w-4 shrink-0 text-[#85650F]" aria-hidden="true" />
                <span>
                  Or reserve your seat with the {formatINR(course.fee.registration)} {course.fee.note} registration fee
                </span>
              </li>
              <li className="flex items-start gap-2">
                <GraduationCap className="mt-px h-4 w-4 shrink-0 text-[#85650F]" aria-hidden="true" />
                <span>Open to {course.eligibility.charAt(0).toLowerCase() + course.eligibility.slice(1)}</span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* ---------------- Journey ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: EASE }}
          className="mt-9 rounded-[28px] border border-subtle-border bg-white/85 px-5 pb-6 pt-5 shadow-[0_40px_80px_-52px_rgba(12,35,24,0.5)] sm:px-6 lg:mt-8 lg:px-8 lg:pb-7 lg:pt-6"
        >
          <div className="flex items-center gap-4">
            <h2 id={headingId} className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#85650F]">
              Your {course.hours.total}-hour journey
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-subtle-border to-transparent" />
          </div>

          {/* Desktop / tablet: horizontal journey */}
          <motion.div
            {...stage}
            className="mt-2 hidden md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)]"
          >
            <div className="relative col-span-4 col-start-1 row-start-1">
              <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={STATIONS[0][0]} y1="0" x2={LINE_END[0]} y2="0">
                    <stop offset="0" stopColor="#2D5A43" />
                    <stop offset="0.5" stopColor="#6ab43e" />
                    <stop offset="1" stopColor="#C59B27" />
                  </linearGradient>
                </defs>
                {/* soft dashed track */}
                <path d={PATH_D} fill="none" stroke="#CFC3AA" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.1 9" />
                {/* glow + line */}
                <motion.path
                  d={PATH_D}
                  fill="none"
                  stroke={`url(#${gradId})`}
                  strokeOpacity={0.16}
                  strokeWidth="12"
                  strokeLinecap="round"
                  variants={drawV(DRAW_DELAY, DRAW_DUR, DRAW_EASE)}
                />
                <motion.path
                  d={PATH_D}
                  fill="none"
                  stroke={`url(#${gradId})`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  variants={drawV(DRAW_DELAY, DRAW_DUR, DRAW_EASE)}
                />
              </svg>
              {STATIONS.map(([x, y], i) => (
                <span
                  key={milestones[i].key}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${(x / VB_W) * 100}%`, top: `${(y / VB_H) * 100}%` }}
                >
                  <StationNode icon={milestones[i].icon} at={STATION_AT[i]} n={i + 1} sizeClass="h-10 w-10 lg:h-12 lg:w-12" />
                </span>
              ))}
            </div>

            <ol aria-labelledby={headingId} className="col-span-3 col-start-1 row-start-2 grid grid-cols-3">
              {milestones.map((m, i) => (
                <li key={m.key} className="pr-5 pt-3 lg:pr-7">
                  <motion.div variants={riseV(STATION_AT[i] + 0.08)}>
                    <MilestoneBody m={m} />
                  </motion.div>
                </li>
              ))}
            </ol>

            <CertificateCard
              src={course.certificate}
              at={CERT_AT}
              className="relative z-10 col-start-4 row-span-2 row-start-1 -mt-1 flex flex-col items-center self-start"
              widthClass="w-[76%]"
            />
          </motion.div>

          {/* Mobile: vertical journey */}
          <motion.div {...stage} className="mt-5 md:hidden">
            <ol aria-labelledby={headingId}>
              {milestones.map((m, i) => (
                <li key={m.key} className="relative pb-8 pl-[3.75rem]">
                  <span aria-hidden="true" className="absolute bottom-0 left-0 w-11" style={{ top: i === 0 ? 20 : 0 }}>
                    <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[radial-gradient(circle,#CFC3AA_1.2px,transparent_1.6px)] bg-repeat-y [background-size:3px_9px]" />
                    <svg viewBox="0 0 44 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" focusable="false">
                      <defs>
                        <linearGradient id={`${uid}-m${i}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
                          <stop offset="0" stopColor={RAIL_COLORS[i]} />
                          <stop offset="1" stopColor={RAIL_COLORS[i + 1]} />
                        </linearGradient>
                      </defs>
                      <motion.path d="M22 0 V100" fill="none" stroke={`url(#${uid}-m${i})`} strokeOpacity={0.16} strokeWidth="10" variants={drawV(mSegStart(i), M_SEG, 'linear')} />
                      <motion.path d="M22 0 V100" fill="none" stroke={`url(#${uid}-m${i})`} strokeWidth="3" variants={drawV(mSegStart(i), M_SEG, 'linear')} />
                    </svg>
                  </span>
                  <span className="absolute left-0.5 top-0">
                    <StationNode icon={m.icon} at={M_NODE_AT[i]} n={i + 1} sizeClass="h-10 w-10" />
                  </span>
                  <motion.div variants={riseV(M_NODE_AT[i] + 0.06)} className="pt-1.5">
                    <MilestoneBody m={m} />
                  </motion.div>
                </li>
              ))}
            </ol>
            <div className="relative pl-[3.75rem]">
              <span aria-hidden="true" className="absolute left-0 top-0 h-8 w-11">
                <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[radial-gradient(circle,#CFC3AA_1.2px,transparent_1.6px)] bg-repeat-y [background-size:3px_9px]" />
                <svg viewBox="0 0 44 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" focusable="false">
                  <defs>
                    <linearGradient id={`${uid}-m3`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
                      <stop offset="0" stopColor={RAIL_COLORS[3]} />
                      <stop offset="1" stopColor={RAIL_COLORS[4]} />
                    </linearGradient>
                  </defs>
                  <motion.path d="M22 0 V100" fill="none" stroke={`url(#${uid}-m3)`} strokeWidth="3" variants={drawV(mSegStart(3), M_TAIL, 'easeOut')} />
                </svg>
                <motion.span variants={dotV(M_CERT_AT - 0.05)} className="absolute -bottom-1.5 left-1/2 -ml-1.5 h-3 w-3 rounded-full bg-ochre-gold ring-4 ring-ochre-light/50" />
              </span>
              <CertificateCard src={course.certificate} at={M_CERT_AT} className="flex flex-col items-start pt-1" widthClass="w-[68%] max-w-[240px]" />
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
};

export default HeroJourney;
