import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Award, ChevronLeft, ChevronRight } from 'lucide-react';
import CountUp from '../CountUp';
import { BACKED_BY, RECOGNITION, TRUSTED_BY, VENTURE_STATS } from '../../data/portfolioHighlights';
import type { Recognition } from '../../data/portfolioHighlights';

/**
 * "The TIF value in the market" — venture stats, a recognition timeline and
 * the market/ecosystem names behind TIF ventures. Every figure comes from
 * data/portfolioHighlights (the client's venture portfolio brochure).
 */

const EASE = [0.22, 1, 0.36, 1] as const;

// Awards grouped under one marker per year (first-seen order).
type YearGroup = { year: string; items: Recognition[] };
const YEAR_GROUPS: YearGroup[] = Array.from(
  RECOGNITION.reduce((map, r) => {
    const list = map.get(r.year);
    if (list) list.push(r);
    else map.set(r.year, [r]);
    return map;
  }, new Map<string, Recognition[]>()),
  ([year, items]) => ({ year, items })
);
const FIRST_YEAR = YEAR_GROUPS[0]?.year ?? '';
const LAST_YEAR = YEAR_GROUPS[YEAR_GROUPS.length - 1]?.year ?? '';

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2 focus-visible:ring-offset-white';

const cardShell =
  'rounded-[20px] border border-stone-200/70 bg-white shadow-[0_1px_2px_rgba(12,35,24,0.04)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(12,35,24,0.25)]';

/* ---------- Stat tile ---------- */
const StatTile = ({ stat, index }: { stat: (typeof VENTURE_STATS)[number]; index: number }) => (
  <div className={`${cardShell} relative flex h-full flex-col overflow-hidden p-4 sm:p-5`}>
    <span aria-hidden="true" className="absolute inset-x-4 top-0 sm:inset-x-5 h-[2px] rounded-b-full bg-gradient-to-r from-ochre-gold/70 via-ochre-light to-transparent" />
    <span aria-hidden="true" className="font-mono text-[10px] font-bold tracking-widest text-stone-400">
      {String(index + 1).padStart(2, '0')}
    </span>
    <p className="mt-2 font-serif text-[2rem] font-bold leading-none sm:text-4xl tracking-tight text-foundation-dark lg:text-[2.6rem]">
      <CountUp>{stat.value}</CountUp>
    </p>
    <p className="mt-2 font-sans text-xs leading-snug text-stone-slate sm:text-[13px]">{stat.label}</p>
    <div className="mt-auto pt-4">
      <Link
        to={stat.href}
        className={`group inline-flex max-w-full items-center gap-1 rounded-lg border border-stone-200 bg-warm-ivory px-2 py-1 font-mono text-[10px] font-bold uppercase leading-tight tracking-wider text-foundation-green transition-colors hover:border-brand-green/40 hover:text-forest-leaf ${focusRing}`}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" aria-hidden="true" />
        {stat.venture}
        <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" aria-hidden="true" />
        <span className="sr-only">: read the story</span>
      </Link>
    </div>
  </div>
);

/* ---------- Award card ---------- */
const AwardCard = ({ r }: { r: Recognition }) => (
  <article className={`${cardShell} p-4`}>
    <div className="flex items-start justify-between gap-3">
      <span className="inline-flex items-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 px-2 py-0.5 font-mono text-[10px] font-bold leading-none tracking-wider text-[#85650F]">
        {r.year}
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-ochre-light/50 to-ochre-light/10 text-[#85650F] ring-1 ring-ochre-gold/30">
        <Award className="h-4 w-4" aria-hidden="true" />
      </span>
    </div>
    <h4 className="mt-2.5 font-serif text-[17px] font-bold leading-snug text-foundation-dark">{r.award}</h4>
    <Link
      to={r.href}
      className={`group mt-3 inline-flex items-center gap-1 rounded-sm font-mono text-[11px] font-bold uppercase tracking-wider text-foundation-green transition-colors hover:text-brand-green ${focusRing}`}
    >
      {r.venture}
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" aria-hidden="true" />
      <span className="sr-only">: read the story</span>
    </Link>
  </article>
);

const Pill = ({ name, serif, hidden = false, className = '' }: { name: string; serif: boolean; hidden?: boolean; className?: string }) => (
  <li
    aria-hidden={hidden || undefined}
    className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-stone-200/80 bg-white px-4 py-2 text-foundation-dark shadow-[0_1px_2px_rgba(12,35,24,0.04)] ${serif ? 'font-serif text-[15px] font-semibold' : 'font-sans text-[13px] font-semibold'} ${className}`}
  >
    {!serif && <span className="h-1.5 w-1.5 rounded-full bg-ochre-gold" aria-hidden="true" />}
    {name}
  </li>
);

const PortfolioRecognition = () => {
  const reduce = useReducedMotion();
  const headingId = useId();
  const railId = useId();
  const railRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Track rail edges (only flips booleans; React bails out on equal values).
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setCanPrev(el.scrollLeft > 4);
      setCanNext(el.scrollLeft < max - 4);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, []);

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: reduce ? 'auto' : 'smooth' });
  };

  const rise = (delay: number) =>
    reduce
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.55, delay, ease: EASE },
        };

  return (
    <section aria-labelledby={headingId} className="w-full border-b border-subtle-border bg-warm-ivory py-16 sm:py-20">
      <style>{`
        @keyframes prec-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        .prec-marquee-wrap .prec-marquee { animation: prec-marquee 52s linear infinite; }
        .prec-marquee-wrap:hover .prec-marquee,
        .prec-marquee-wrap:focus-within .prec-marquee { animation-play-state: paused; }
        .prec-mask-x {
          -webkit-mask-image: linear-gradient(to right, transparent, #000 56px, #000 calc(100% - 56px), transparent);
          mask-image: linear-gradient(to right, transparent, #000 56px, #000 calc(100% - 56px), transparent);
        }
        .prec-rail { scrollbar-width: none; }
        .prec-rail::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .prec-marquee-wrap .prec-marquee { animation: none; width: auto; flex-wrap: wrap; }
          .prec-marquee-wrap .prec-half { flex-wrap: wrap; }
          .prec-marquee-wrap .prec-dup { display: none; }
          .prec-marquee-wrap.prec-mask-x { -webkit-mask-image: none; mask-image: none; }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Heading */}
        <div className="mb-10 border-b border-subtle-border pb-8">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green" aria-hidden="true"></span>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">The TIF value in the market</span>
          </div>
          <h2 id={headingId} className="font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">
            Purpose, proven by the market.
          </h2>
          <p className="mt-4 max-w-2xl font-sans text-sm leading-relaxed text-stone-slate sm:text-base">
            TIF-incubated ventures have won global competitions, national awards and investor backing — and built livelihoods for
            women, farmers and tribal youth along the way.
          </p>
        </div>

        {/* 1 · Venture stats */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {VENTURE_STATS.map((stat, i) => (
            <motion.li
              key={`${stat.venture}-${stat.label}`}
              className={i === VENTURE_STATS.length - 1 ? 'col-span-2 md:col-span-1' : ''}
              {...rise(i * 0.07)}
            >
              <StatTile stat={stat} index={i} />
            </motion.li>
          ))}
        </ul>

        {/* 2 · Recognition timeline */}
        <div className="mt-14 sm:mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#85650F]">
                {RECOGNITION.length} awards · {FIRST_YEAR}–{LAST_YEAR}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foundation-dark sm:text-3xl">Recognition earned</h3>
            </div>
            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                disabled={!canPrev}
                aria-controls={railId}
                aria-label="Scroll to earlier awards"
                className={`flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-foundation-dark shadow-[0_1px_2px_rgba(12,35,24,0.06)] transition-[opacity,transform] duration-200 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${focusRing}`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                disabled={!canNext}
                aria-controls={railId}
                aria-label="Scroll to later awards"
                className={`flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-foundation-dark shadow-[0_1px_2px_rgba(12,35,24,0.06)] transition-[opacity,transform] duration-200 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${focusRing}`}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Desktop / tablet: horizontal scroll-snap rail */}
          <div className="relative hidden md:block">
            <div
              ref={railRef}
              id={railId}
              role="region"
              aria-label="Recognition timeline"
              className="prec-rail snap-x snap-mandatory overflow-x-auto overflow-y-hidden pb-6 pt-1"
            >
              <div className="relative w-max px-1">
                {/* Gold line, drawn in on view */}
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 top-6 h-px origin-left bg-gradient-to-r from-ochre-gold via-ochre-gold/80 to-ochre-gold/20"
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 1.4, ease: EASE }}
                />
              <ol className="relative flex gap-5">
                {YEAR_GROUPS.map((g, gi) => (
                  <li key={g.year} className="relative shrink-0 snap-start">
                    <div className="flex h-12 items-center">
                      <span className="relative z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-ochre-gold bg-warm-ivory" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-ochre-gold" />
                      </span>
                      <span className="relative z-10 ml-2 bg-warm-ivory pr-2.5 font-serif text-2xl font-bold leading-none text-foundation-dark">
                        {g.year}
                      </span>
                      {g.items.length > 1 && (
                        <span className="relative z-10 rounded-full border border-ochre-gold/40 bg-warm-ivory px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#85650F]">
                          {g.items.length} awards
                        </span>
                      )}
                    </div>
                    <span aria-hidden="true" className="ml-[7px] block h-4 w-px bg-ochre-gold/50" />
                    <ul className="flex items-stretch gap-3">
                      {g.items.map((r, j) => (
                        <motion.li key={r.award} className="w-[16.5rem] shrink-0 lg:w-[17.5rem]" {...rise(Math.min(gi, 4) * 0.08 + j * 0.07)}>
                          <AwardCard r={r} />
                        </motion.li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              </div>
            </div>
            {/* Edge fades, shown only where the rail can scroll */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-warm-ivory to-transparent transition-opacity duration-300 ${canPrev ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-warm-ivory to-transparent transition-opacity duration-300 ${canNext ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>

          {/* Phones: vertical timeline */}
          <div className="relative md:hidden">
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-ochre-gold via-ochre-gold/70 to-ochre-gold/10"
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 1.6, ease: EASE }}
            />
          <ol className="relative" aria-label="Recognition timeline">
            {YEAR_GROUPS.map((g) => (
              <li key={g.year} className="relative pb-8 pl-8 last:pb-0">
                <span className="absolute left-0 top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-ochre-gold bg-warm-ivory" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-ochre-gold" />
                </span>
                <p className="font-serif text-xl font-bold leading-6 text-foundation-dark">{g.year}</p>
                <ul className="mt-3 flex flex-col gap-3">
                  {g.items.map((r, j) => (
                    <motion.li key={r.award} {...rise(j * 0.07)}>
                      <AwardCard r={r} />
                    </motion.li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          </div>
        </div>

        {/* 3 · Trusted by / Backed by */}
        <div className="mt-12 border-t border-subtle-border">
          <div className="flex flex-col gap-3 border-b border-subtle-border py-5 md:flex-row md:items-center md:gap-6">
            <p className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-widest text-stone-slate md:w-48">Trusted by the market</p>

            {/* Phones: static wrapped row */}
            <ul className="flex flex-wrap gap-2 md:hidden">
              {TRUSTED_BY.map((name) => (
                <Pill key={name} name={name} serif />
              ))}
            </ul>

            {/* Desktop: slow marquee (static under reduced motion) */}
            <div className="prec-marquee-wrap prec-mask-x hidden min-w-0 flex-1 overflow-hidden py-1 md:block">
              <div className="prec-marquee flex w-max">
                {[0, 1].map((half) => (
                  <ul key={half} className={`prec-half flex shrink-0 gap-3 pr-3 ${half === 1 ? 'prec-dup' : ''}`} aria-hidden={half === 1 || undefined}>
                    {[...TRUSTED_BY, ...TRUSTED_BY].map((name, i) => (
                      <Pill
                        key={`${name}-${i}`}
                        name={name}
                        serif
                        hidden={half === 0 && i >= TRUSTED_BY.length}
                        className={i >= TRUSTED_BY.length ? 'prec-dup' : ''}
                      />
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-b border-subtle-border py-5 md:flex-row md:items-center md:gap-6">
            <p className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-widest text-stone-slate md:w-48">Backed by ecosystems</p>
            <ul className="flex flex-wrap gap-2 md:gap-3">
              {BACKED_BY.map((name) => (
                <Pill key={name} name={name} serif={false} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioRecognition;
