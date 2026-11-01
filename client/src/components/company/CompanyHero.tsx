import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

// Date of incorporation on the Certificate of Incorporation (IST).
const INC = { y: 2022, m: 2, d: 25 };

type IstNow = { y: number; m: number; d: number; hh: number; mm: number; ss: number; label: string };

const istFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const istLabel = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

const istNow = (): IstNow => {
  const now = new Date();
  const p = Object.fromEntries(istFormat.formatToParts(now).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, hh: +p.hour, mm: +p.minute, ss: +p.second, label: istLabel.format(now) };
};

// Calendar difference from the incorporation date (midnight IST) to now, in IST.
const sinceIncorporation = (t: IstNow) => {
  let years = t.y - INC.y;
  let months = t.m - INC.m;
  let days = t.d - INC.d;
  if (days < 0) {
    months -= 1;
    days += new Date(Date.UTC(t.y, t.m - 1, 0)).getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return [
    { label: 'Years', value: years },
    { label: 'Months', value: months },
    { label: 'Days', value: days },
    { label: 'Hours', value: t.hh },
    { label: 'Mins', value: t.mm },
    { label: 'Secs', value: t.ss },
  ];
};

const useIstClock = () => {
  const [now, setNow] = useState(istNow);
  useEffect(() => {
    const id = window.setInterval(() => setNow(istNow()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

const pad = (n: number) => String(n).padStart(2, '0');

/* ------------------------------------------------------------------ */
/* Living leaf inside a 60-second dial                                 */
/* ------------------------------------------------------------------ */

const C = 220; // dial centre
const LEAF = 'M220,62 C300,110 352,190 338,272 C326,336 272,372 220,376 C168,372 114,336 102,272 C88,190 140,110 220,62 Z';
const MIDRIB = 'M220,394 L220,82';
const LEFT_VEINS = [
  'M220,330 Q178,318 128,312',
  'M220,284 Q170,268 112,252',
  'M220,236 Q176,214 122,192',
  'M220,188 Q190,166 150,138',
  'M220,142 Q204,124 184,104',
];
// Mirror a vein across the midrib.
const mirror = (d: string) => d.replace(/(\d+),(\d+)/g, (_, x: string, y: string) => `${440 - Number(x)},${y}`);
const VEINS = [...LEFT_VEINS, ...LEFT_VEINS.map(mirror)];
const veinEnd = (d: string) => {
  const nums = d.match(/\d+/g)!.map(Number);
  return [nums[nums.length - 2], nums[nums.length - 1]] as const;
};

const LiveLeaf = ({ second }: { second: number }) => {
  const reduce = useReducedMotion();
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { pathLength: { duration: 1.4, delay, ease: EASE }, opacity: { duration: 0.3, delay } },
        };

  return (
    <svg viewBox="0 0 440 440" className="h-full w-full overflow-visible" role="img" aria-label={`A leaf inside a dial; ${second} seconds past the minute`}>
      <defs>
        <radialGradient id="leaf-fill" cx="50%" cy="55%" r="60%">
          <stop offset="0%" stopColor="#6ab43e" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#6ab43e" stopOpacity="0.04" />
        </radialGradient>
      </defs>

      {/* Growth rings breathing out from the centre */}
      {!reduce &&
        [0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={C}
            cy={C}
            r={120}
            fill="none"
            stroke="#6ab43e"
            strokeWidth={1}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: [0.7, 1.45], opacity: [0, 0.35, 0] }}
            transition={{ duration: 6, delay: i * 2, repeat: Infinity, ease: 'easeOut' }}
            style={{ transformOrigin: `${C}px ${C}px` }}
          />
        ))}

      {/* 60-tick dial: ticks fill in gold as the minute passes */}
      <g>
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i * 6 - 90) * (Math.PI / 180);
          const major = i % 5 === 0;
          const r1 = major ? 196 : 200;
          const lit = i <= second;
          return (
            <line
              key={i}
              x1={C + r1 * Math.cos(a)}
              y1={C + r1 * Math.sin(a)}
              x2={C + 208 * Math.cos(a)}
              y2={C + 208 * Math.sin(a)}
              stroke={lit ? '#C59B27' : '#133324'}
              strokeOpacity={lit ? 0.9 : 0.14}
              strokeWidth={major ? 2 : 1.2}
              strokeLinecap="round"
              style={{ transition: 'stroke 300ms, stroke-opacity 300ms' }}
            />
          );
        })}
        {/* Seconds marker riding the dial */}
        <g style={{ transform: `rotate(${second * 6}deg)`, transformOrigin: `${C}px ${C}px`, transition: second === 0 ? 'none' : 'transform 400ms cubic-bezier(.22,1,.36,1)' }}>
          <circle cx={C} cy={C - 214} r={5} fill="#C59B27" />
          <circle cx={C} cy={C - 214} r={9} fill="none" stroke="#C59B27" strokeOpacity={0.35} />
        </g>
      </g>

      {/* The leaf, swaying gently from its stem */}
      <motion.g
        style={{ transformOrigin: `${C}px 394px` }}
        animate={reduce ? undefined : { rotate: [-1.6, 1.6] }}
        transition={{ duration: 7, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      >
        <motion.path d={LEAF} fill="url(#leaf-fill)" stroke="#133324" strokeWidth={2.2} strokeLinejoin="round" {...draw(0)} />
        <motion.path d={MIDRIB} fill="none" stroke="#133324" strokeWidth={2.2} strokeLinecap="round" {...draw(0.3)} />
        {VEINS.map((d, i) => (
          <motion.path key={d} d={d} fill="none" stroke="#245037" strokeWidth={1.5} strokeLinecap="round" {...draw(0.6 + (i % 5) * 0.12)} />
        ))}

        {/* Circuit nodes at the vein tips, echoing the TIF mark */}
        {VEINS.map((d, i) => {
          const [x, y] = veinEnd(d);
          return (
            <motion.g
              key={`n-${d}`}
              initial={reduce ? undefined : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 1.5 + (i % 5) * 0.1 }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <circle cx={x} cy={y} r={6.5} fill="#FDFBF7" stroke="#133324" strokeWidth={1.6} />
              <circle cx={x} cy={y} r={2.4} fill="#6ab43e" />
            </motion.g>
          );
        })}

        {/* Sap: gold pulses travel up the midrib and out along the veins */}
        {!reduce && (
          <>
            <circle r={3.2} fill="#C59B27">
              <animateMotion dur="3.2s" repeatCount="indefinite" begin="1.8s" path="M220,394 L220,82" />
              <animate attributeName="opacity" values="0;1;1;0" dur="3.2s" repeatCount="indefinite" begin="1.8s" />
            </circle>
            {VEINS.map((d, i) => (
              <circle key={`p-${d}`} r={2.6} fill="#C59B27" opacity={0}>
                <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${2 + i * 0.37}s`} path={d} />
                <animate attributeName="opacity" values="0;1;1;0" dur="2.4s" repeatCount="indefinite" begin={`${2 + i * 0.37}s`} />
              </circle>
            ))}
          </>
        )}
      </motion.g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */

const Unit = ({ label, value }: { label: string; value: number }) => (
  <div className="flex min-w-0 flex-col items-center rounded-xl border border-subtle-border bg-white px-1 py-2 shadow-[0_8px_20px_-14px_rgba(12,35,24,0.4)] sm:min-w-[4rem] sm:px-3">
    <span className="relative h-7 overflow-hidden font-mono text-lg font-bold tabular-nums leading-7 text-foundation-dark sm:h-8 sm:text-2xl sm:leading-8">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="block"
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {pad(value)}
        </motion.span>
      </AnimatePresence>
    </span>
    <span className="mt-0.5 font-mono text-[8px] font-bold uppercase tracking-wide text-stone-slate sm:text-[9px] sm:tracking-widest">{label}</span>
  </div>
);

const CompanyHero = () => {
  const now = useIstClock();
  const units = sinceIncorporation(now);

  return (
    <section className="relative overflow-hidden border-b border-subtle-border bg-warm-ivory pb-12 pt-10 sm:pt-12 lg:pb-8 lg:pt-8">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(rgba(19,51,36,0.07) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-brand-green/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-7">
          {/* Live strip */}
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex w-fit flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-subtle-border bg-white/80 px-3.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-foundation-green backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-green opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-green" />
            </span>
            Live from Rajgurunagar, Pune
            <span className="text-ochre-gold" aria-hidden="true">·</span>
            <span className="text-stone-slate">{now.label} IST</span>
          </motion.p>

          <p className="mt-7 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">
            <span className="h-2 w-2 rounded-full bg-brand-green" /> Company details
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">TISS Incube Foundation</h1>
          <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-stone-slate">
            The foundation&rsquo;s legal registration, company documents and founding directors.
          </p>

          {/* Registration age, ticking */}
          <div className="mt-8">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-slate">Registered for</p>
            <div className="mt-2.5 grid grid-cols-6 items-center gap-1.5 sm:flex sm:gap-2" aria-hidden="true">
              {units.slice(0, 3).map((u) => (
                <Unit key={u.label} {...u} />
              ))}
              <span className="mx-1 hidden h-8 w-px bg-subtle-border sm:block" />
              {units.slice(3).map((u) => (
                <Unit key={u.label} {...u} />
              ))}
            </div>
            <p className="sr-only">
              Registered for {units[0].value} years, {units[1].value} months and {units[2].value} days.
            </p>
            <p className="mt-3 font-sans text-xs text-stone-slate">Since 25 February 2022 · incorporated under the Companies Act, 2013</p>
          </div>
        </div>

        <div className="relative hidden aspect-square w-full max-w-[380px] justify-self-end lg:col-span-5 lg:block">
          <LiveLeaf second={now.ss} />
        </div>
      </div>
    </section>
  );
};

export default CompanyHero;
