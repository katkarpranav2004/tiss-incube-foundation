import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUp,
  CircleCheck,
  Download,
  FileText,
  GraduationCap,
  IndianRupee,
  Layers,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  WandSparkles,
} from 'lucide-react';
import { Container } from '../../ui/Primitives';
import { formatINR } from '../../../data/courses';
import type { CourseHeroProps } from './types';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Demo script — generic analysis steps, no figures presented as fact  */
/* ------------------------------------------------------------------ */
const PROMPT = 'Evaluate the business model for my rural agri-startup';

const STEPS = [
  { icon: Target, title: 'Market size check', text: 'Size the opportunity and test demand', tool: 'Perplexity' },
  { icon: IndianRupee, title: 'Pricing & costing', text: 'Map unit costs, margins and a fair price', tool: 'Excel' },
  { icon: Rocket, title: 'Go-to-market plan', text: 'Pick channels, partners and a launch path', tool: 'Notion' },
] as const;

const CHART_TOOL = 'Power BI';
/** Relative bar heights (%) for a purely illustrative chart. */
const BARS = [30, 46, 38, 58, 50, 72, 90];
const REPORT_LINES = [
  { w: '56%', cls: 'h-2 bg-foundation-green/75' },
  { w: '94%', cls: 'h-1.5 bg-heritage-sage/25' },
  { w: '80%', cls: 'h-1.5 bg-ochre-gold/45' },
  { w: '88%', cls: 'h-1.5 bg-heritage-sage/25' },
  { w: '62%', cls: 'h-1.5 bg-heritage-sage/25' },
];
const TOOL_DOTS = ['bg-forest-leaf', 'bg-ochre-gold', 'bg-brand-green', 'bg-heritage-sage'];
const PILLAR_ICONS = [Users, Layers, TrendingUp];

/* Choreography (ms). One loop ≈ 10 s: type → think → answer → hold → clear. */
const STEP_GAP = 420;
const CHART_AT = 1000;
const REPORT_AT = 1400;
type Phase = 'typing' | 'thinking' | 'answer' | 'clearing';
const HOLD: Record<Exclude<Phase, 'typing'>, number> = { thinking: 950, answer: 4700, clearing: 850 };

/** When (ms into the answer) a tool chip lights up, or null if it isn't used in the demo. */
const litDelay = (tool: string): number | null => {
  const i = STEPS.findIndex((s) => s.tool === tool);
  if (i >= 0) return i * STEP_GAP;
  return tool === CHART_TOOL ? CHART_AT : null;
};

const splitTitle = (title: string): [string, string | null] => {
  const i = title.lastIndexOf(' & ');
  return i === -1 ? [title, null] : [title.slice(0, i), title.slice(i + 1)];
};

/* ------------------------------------------------------------------ */
/* Static backdrop styles (no animation)                              */
/* ------------------------------------------------------------------ */
const GRID_LINES =
  'linear-gradient(to right, rgba(19,51,36,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(19,51,36,0.065) 1px, transparent 1px)';
const gridStyle = (mask: string): CSSProperties => ({
  backgroundImage: GRID_LINES,
  backgroundSize: '44px 44px',
  backgroundPosition: 'center top',
  maskImage: mask,
  WebkitMaskImage: mask,
});
const GRID_DESKTOP = gridStyle('radial-gradient(ellipse 50% 80% at 78% 52%, #000 18%, transparent 74%)');
const GRID_MOBILE = gridStyle('radial-gradient(ellipse 95% 45% at 50% 78%, #000 20%, transparent 78%)');
const glow = (rgb: string, a: number): CSSProperties => ({
  background: `radial-gradient(closest-side, rgba(${rgb},${a}), rgba(${rgb},0))`,
});
const GOLD = '233,210,139';
const GREEN = '106,180,62';

const CSS = `
@keyframes hero-dash-caret { 0%, 46% { opacity: 1; } 54%, 100% { opacity: 0; } }
@keyframes hero-dash-dot { 0%, 80%, 100% { transform: translateY(0); opacity: .45; } 40% { transform: translateY(-3px); opacity: 1; } }
@keyframes hero-dash-sweep { from { transform: translateX(-120%); } to { transform: translateX(320%); } }
@keyframes hero-dash-press { 0% { transform: scale(1); } 40% { transform: scale(.86); } 100% { transform: scale(1); } }
@keyframes hero-dash-in { from { opacity: 0; } to { opacity: 1; } }
.hero-dash-caret { animation: hero-dash-caret 1.05s linear infinite; }
.hero-dash-dot { animation: hero-dash-dot 1s ease-in-out infinite; }
.hero-dash-sweep { animation: hero-dash-sweep 1.25s cubic-bezier(.45,0,.25,1) infinite; }
.hero-dash-press { animation: hero-dash-press .42s cubic-bezier(.22,1,.36,1) both; }
.hero-dash-in { animation: hero-dash-in .45s ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .hero-dash-caret, .hero-dash-dot, .hero-dash-sweep, .hero-dash-press, .hero-dash-in { animation: none !important; }
  .hero-dash-sweep { opacity: 0; }
  .hero-dash-card, .hero-dash-card * { transition: none !important; }
}
`;

/* ------------------------------------------------------------------ */
/* Typing prompt — the only thing that re-renders per keystroke        */
/* ------------------------------------------------------------------ */
const Caret = () => (
  <span className="hero-dash-caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.18em] rounded-full bg-forest-leaf" />
);

interface TypedPromptProps {
  text: string;
  /** Typing advances only while true (in view, typing phase, motion allowed). */
  run: boolean;
  /** Show the whole prompt immediately (reduced motion). */
  full: boolean;
  caret: boolean;
  fading: boolean;
  pressed: boolean;
  startDelay: number;
  onDone: () => void;
  /** Left side of the composer toolbar, rendered by the parent. */
  children: ReactNode;
}

const TypedPrompt = ({ text, run, full, caret, fading, pressed, startDelay, onDone, children }: TypedPromptProps) => {
  const [n, setN] = useState(0);
  const shown = full ? text.length : n;
  const ready = shown >= text.length;

  useEffect(() => {
    if (!run) return;
    if (n >= text.length) {
      const t = window.setTimeout(onDone, 650);
      return () => window.clearTimeout(t);
    }
    // A calm, slightly uneven human cadence; a short beat after each word.
    const delay = n === 0 ? startDelay : text.charAt(n - 1) === ' ' ? 85 : 28 + ((n * 7) % 4) * 8;
    const t = window.setTimeout(() => setN((v) => v + 1), delay);
    return () => window.clearTimeout(t);
  }, [n, run, text, startDelay, onDone]);

  return (
    <>
      {/* The invisible copy reserves the final height so nothing shifts while typing. */}
      <p className="relative text-[14px] font-medium leading-[1.45] text-foundation-dark sm:text-[15px]">
        <span className="invisible">{text}</span>
        <span className={`absolute inset-0 transition-opacity duration-500 ${fading ? 'opacity-0' : 'opacity-100'}`}>
          {shown === 0 ? (
            <span className="hero-dash-in">
              {caret && <Caret />}
              <span className="font-normal text-[#6B736F]"> Ask anything about your venture…</span>
            </span>
          ) : (
            <>
              {text.slice(0, shown)}
              {caret && <Caret />}
            </>
          )}
        </span>
      </p>
      <div className="mt-2.5 flex items-center gap-2">
        {children}
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-foundation-green text-ochre-light shadow-[0_8px_18px_-10px_rgba(19,51,36,0.8)] transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-40'} ${pressed ? 'hero-dash-press' : ''}`}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
        </span>
      </div>
    </>
  );
};

const Status = ({ view }: { view: Phase }) => {
  if (view === 'thinking') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-forest-leaf">
        <span className="flex items-center gap-[3px]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="hero-dash-dot h-1 w-1 rounded-full bg-forest-leaf" style={{ animationDelay: `${i * 0.14}s` }} />
          ))}
        </span>
        Analysing
      </span>
    );
  }
  if (view === 'answer') {
    return (
      <span className="hero-dash-in inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-forest-leaf">
        <CircleCheck className="h-3.5 w-3.5" /> {STEPS.length}-step plan
      </span>
    );
  }
  return null;
};

/* ------------------------------------------------------------------ */
/* AI workspace mockup (decorative)                                    */
/* ------------------------------------------------------------------ */
const WorkspaceDemo = ({ tools, moduleLabel }: { tools: string[]; moduleLabel: string }) => {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  const [phase, setPhase] = useState<Phase>('typing');
  const [cycle, setCycle] = useState(0);

  // Pause the whole loop while the card is off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => setInView(entries[0]?.isIntersecting ?? false));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Phase clock (typing hands over via onTyped). A handful of renders per loop, none per frame.
  useEffect(() => {
    if (reduce || !inView || phase === 'typing') return;
    const wait = HOLD[phase];
    const t = window.setTimeout(() => {
      if (phase === 'thinking') setPhase('answer');
      else if (phase === 'answer') setPhase('clearing');
      else {
        setCycle((c) => c + 1);
        setPhase('typing');
      }
    }, wait);
    return () => window.clearTimeout(t);
  }, [phase, inView, reduce]);

  const onTyped = useCallback(() => setPhase('thinking'), []);

  const view: Phase = reduce ? 'answer' : phase;
  const show = view === 'answer';
  const at = (ms: number) => (show ? `${ms}ms` : '0ms');

  return (
    <div ref={ref} aria-hidden="true" className="hero-dash-card relative mx-auto w-full max-w-[34rem] lg:mr-0">
      {/* Soft halo + stacked plates for depth (static) */}
      <div className="pointer-events-none absolute -inset-x-10 -inset-y-12" style={glow(GREEN, 0.13)} />
      <div className="absolute inset-x-10 -bottom-7 top-10 rounded-[28px] border border-subtle-border/70 bg-white/45" />
      <div className="absolute inset-x-5 -bottom-3.5 top-6 rounded-[28px] border border-subtle-border bg-warm-alabaster" />

      <span className="absolute -top-3.5 left-5 z-10 inline-flex items-center gap-1.5 rounded-full bg-foundation-green px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-warm-ivory shadow-[0_10px_24px_-12px_rgba(12,35,24,0.75)]">
        <Sparkles className="h-3 w-3 text-ochre-light" /> What you&rsquo;ll learn to do
      </span>

      <div className="relative overflow-hidden rounded-[26px] border border-subtle-border bg-white shadow-[0_50px_100px_-42px_rgba(12,35,24,0.5),0_18px_40px_-30px_rgba(12,35,24,0.3)]">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-subtle-border/80 bg-parchment/70 px-4 pb-2.5 pt-5 sm:px-5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-forest-leaf to-foundation-dark">
            <WandSparkles className="h-4 w-4 text-ochre-light" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-semibold leading-tight text-foundation-dark">AI workspace</p>
            <p className="mt-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-stone-slate">Illustrative example</p>
          </div>
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-subtle-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-subtle-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-ochre-light" />
          </span>
        </div>

        <div className="space-y-3 p-4 sm:px-5">
          {/* Composer */}
          <div className="rounded-2xl bg-gradient-to-r from-forest-leaf/50 via-brand-green/45 to-ochre-gold/65 p-px shadow-[0_16px_32px_-22px_rgba(19,51,36,0.6)]">
            <div className="relative overflow-hidden rounded-[15px] bg-white px-3.5 pb-2.5 pt-3">
              <TypedPrompt
                key={cycle}
                text={PROMPT}
                run={!reduce && inView && phase === 'typing'}
                full={reduce}
                caret={!reduce && phase === 'typing'}
                fading={view === 'clearing'}
                pressed={view === 'thinking'}
                startDelay={cycle === 0 ? 1100 : 450}
                onDone={onTyped}
              >
                <span className="hidden items-center gap-1.5 rounded-lg border border-subtle-border bg-parchment px-2 py-1 font-mono text-[9.5px] font-bold uppercase tracking-wider text-stone-slate sm:inline-flex">
                  <Layers className="h-3 w-3 text-[#85650F]" /> {moduleLabel}
                </span>
                <span className="ml-auto">
                  <Status view={view} />
                </span>
              </TypedPrompt>
              {view === 'thinking' && (
                <span className="hero-dash-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-ochre-light/30 to-transparent" />
              )}
            </div>
          </div>

          {/* Answer steps */}
          <ol className="space-y-2">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="relative overflow-hidden rounded-xl border border-subtle-border bg-white">
                  <div
                    className={`flex items-center gap-3 px-3 py-[7px] transition-[opacity,transform] duration-500 ease-out ${show ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'}`}
                    style={{ transitionDelay: at(i * STEP_GAP) }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-green/10 text-forest-leaf">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold leading-tight text-foundation-dark">
                        <span className="mr-1.5 font-mono text-[10px] font-bold text-[#85650F]">0{i + 1}</span>
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-snug text-stone-slate sm:truncate">{s.text}</p>
                    </div>
                    <span className="hidden shrink-0 rounded-md border border-subtle-border bg-parchment px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-stone-slate sm:inline-block">
                      {s.tool}
                    </span>
                    <CircleCheck className="h-4 w-4 shrink-0 text-forest-leaf" />
                  </div>
                  {/* Skeleton while the answer is pending */}
                  <div
                    className={`absolute inset-0 flex items-center gap-3 px-3 transition-opacity duration-300 ${show ? 'opacity-0' : 'opacity-100'}`}
                    style={{ transitionDelay: at(i * STEP_GAP) }}
                  >
                    <span className="h-8 w-8 shrink-0 rounded-lg bg-warm-sand/70" />
                    <span className="flex-1 space-y-1.5">
                      <span className="block h-2 w-2/5 rounded-full bg-warm-sand" />
                      <span className="block h-1.5 w-3/4 rounded-full bg-warm-sand/60" />
                    </span>
                    {view === 'thinking' && (
                      <span
                        className="hero-dash-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/90 to-transparent"
                        style={{ animationDelay: `${i * 0.12}s` }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Outputs: chart + report draft */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative flex flex-col overflow-hidden rounded-xl bg-foundation-green p-3 sm:p-3.5">
              <div className="pointer-events-none absolute -right-10 -top-12 h-28 w-28" style={glow(GOLD, 0.3)} />
              <div className="relative flex items-center justify-between gap-2">
                <p className="font-mono text-[9.5px] font-bold uppercase tracking-widest text-warm-ivory/85">Scenarios</p>
                <TrendingUp className="h-3.5 w-3.5 text-ochre-light" />
              </div>
              <div className="relative mt-3 min-h-14 flex-1">
                <span className="absolute inset-x-0 top-0 border-t border-dashed border-white/10" />
                <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/10" />
                <div className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
                  {BARS.map((h, i) => (
                    <span
                      key={h}
                      className={`flex-1 origin-bottom rounded-t-[3px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === BARS.length - 1 ? 'bg-ochre-light' : 'bg-warm-ivory/25'}`}
                      style={{ height: `${h}%`, transform: `scaleY(${show ? 1 : 0.08})`, transitionDelay: at(CHART_AT + i * 60) }}
                    />
                  ))}
                </div>
              </div>
              <span className="relative block h-px bg-white/25" />
            </div>

            <div className="flex flex-col rounded-xl border border-subtle-border bg-parchment p-3 sm:p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[9.5px] font-bold uppercase tracking-widest text-foundation-green">Report</p>
                <FileText className="h-3.5 w-3.5 text-[#85650F]" />
              </div>
              <div className="mt-3 flex flex-1 flex-col justify-between gap-[7px]">
                {REPORT_LINES.map((l, i) => (
                  <span
                    key={l.w}
                    className={`block origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${l.cls}`}
                    style={{ width: l.w, transform: `scaleX(${show ? 1 : 0.06})`, transitionDelay: at(REPORT_AT + i * 110) }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tool strip */}
        <div className="border-t border-subtle-border bg-parchment/80 px-4 py-3 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#85650F]">Tools you&rsquo;ll practise with</p>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-slate">{tools.length} tools</p>
          </div>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {tools.map((tool, i) => {
              const d = litDelay(tool);
              const lit = show && d !== null;
              return (
                <li key={tool} className="relative inline-flex items-center gap-1.5 rounded-full border border-subtle-border bg-white px-2.5 py-[3px] text-[11.5px] font-medium text-foundation-dark">
                  <span
                    className={`absolute -inset-px rounded-full border border-forest-leaf/40 bg-brand-green/10 transition-opacity duration-500 ${lit ? 'opacity-100' : 'opacity-0'}`}
                    style={{ transitionDelay: lit ? `${d}ms` : '0ms' }}
                  />
                  <span className={`relative h-1.5 w-1.5 rounded-full ${TOOL_DOTS[i % TOOL_DOTS.length]}`} />
                  <span className="relative">{tool}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */
/** Variant — "AI dashboard": copy on the left, a live-typing AI workspace mockup on the right. */
const HeroDashboard = ({ course, onRegister }: CourseHeroProps) => {
  const headingId = useId();
  const fee = formatINR(course.fee.amount);
  const [lead, accent] = splitTitle(course.title);
  const moduleLabel = course.modules[0]?.title.split(' & ')[0] ?? 'Business Models';

  return (
    <section aria-labelledby={headingId} className="relative isolate overflow-hidden border-b border-subtle-border bg-warm-ivory">
      <style>{CSS}</style>

      {/* Static atmosphere: faint grid + soft gold / green glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-warm-ivory via-parchment to-warm-alabaster" />
        <div className="absolute inset-0 hidden lg:block" style={GRID_DESKTOP} />
        <div className="absolute inset-0 lg:hidden" style={GRID_MOBILE} />
        <div className="absolute -right-48 -top-64 h-[44rem] w-[44rem]" style={glow(GOLD, 0.55)} />
        <div className="absolute -bottom-40 -right-40 h-[36rem] w-[36rem] lg:bottom-auto lg:right-[2%] lg:top-[24%]" style={glow(GREEN, 0.16)} />
        <div className="absolute -bottom-56 -left-56 h-[32rem] w-[32rem]" style={glow(GOLD, 0.3)} />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ochre-gold/40 to-transparent" />
      </div>

      <Container className="pb-14 pt-8 md:pb-16 md:pt-10">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-stone-slate transition-colors hover:text-foundation-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All courses
        </Link>

        <div className="mt-8 grid items-center gap-16 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-12 xl:gap-16">
          {/* Copy */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-forest-leaf/20 bg-white/85 px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green shadow-[0_6px_16px_-12px_rgba(19,51,36,0.45)]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#85650F]" aria-hidden="true" />
              <span>
                {course.kicker}
                <span aria-hidden="true" className="px-1.5 text-ochre-gold">·</span>
                {course.mode}
                <span aria-hidden="true" className="px-1.5 text-ochre-gold">·</span>
                {course.duration}
              </span>
            </p>

            <h1
              id={headingId}
              className="mt-5 font-serif text-[2.4rem] font-bold leading-[1.03] tracking-[-0.02em] text-foundation-dark [text-wrap:balance] sm:text-5xl lg:text-[3.45rem]"
            >
              {lead}
              {accent && (
                <>
                  {' '}
                  <span className="silk-accent font-medium italic">{accent}</span>
                </>
              )}
            </h1>
            <p className="mt-4 font-serif text-xl italic text-heritage-sage sm:text-[1.35rem]">{course.tagline}</p>

            <ul className="mt-7 space-y-3.5">
              {course.pillars.slice(0, 3).map((p, i) => {
                const Icon = PILLAR_ICONS[i % PILLAR_ICONS.length];
                return (
                  <li key={p.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-forest-leaf/15 bg-white text-forest-leaf shadow-[0_8px_18px_-14px_rgba(19,51,36,0.6)]">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <p className="text-[14.5px] leading-snug text-stone-slate">
                      <span className="block font-semibold text-foundation-dark">{p.title}</span>
                      {p.text}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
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
                <span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-stone-slate">
              Or reserve your seat with the{' '}
              <span className="font-semibold text-foundation-dark">
                {formatINR(course.fee.registration ?? course.fee.amount)} {course.fee.note}
              </span>{' '}
              registration fee.
            </p>
          </motion.div>

          {/* AI workspace mockup */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
            className="pb-4"
          >
            <WorkspaceDemo tools={course.tools} moduleLabel={moduleLabel} />
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

export default HeroDashboard;
