import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { Building2, MapPin, Target, Users2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import CountUp from '../CountUp';

/**
 * "Chapters" variant of the top of the About page: an editorial, scroll-told story.
 * Hero with a slowly drawing gold hairline, then a sticky chapter index (desktop) or a
 * slim progress bar (phones) beside four chapters. Only transform/opacity are animated;
 * scroll progress is a framer-motion value (no React state per scroll event) and the
 * active chapter is tracked with an IntersectionObserver that only sets state on change.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, amount: 0.25 } as const;

const CHAPTERS = [
  { id: 'chapter-who', no: '01', name: 'Who we are' },
  { id: 'chapter-where', no: '02', name: 'Where we work' },
  { id: 'chapter-what', no: '03', name: 'What we do' },
  { id: 'chapter-roots', no: '04', name: 'Rooted in TISS' },
] as const;

const SCOPE = [
  'Self-designed incubation programme with or without seed fund',
  'External funded incubation support programmes',
  'Training on entrepreneurship and related areas',
  'Field-based assignments in areas like Impact Assessment, CSR etc.',
  'External sponsored programmes in related areas like CSR and impact assessment',
] as const;

const FACTS: ReadonlyArray<{ icon: LucideIcon; label: string; value: string }> = [
  { icon: Building2, label: 'Structure', value: 'Non-Profit Company (TISS + BMCWS)' },
  { icon: Target, label: 'Focus', value: 'Rural & difficult areas, social impact' },
  { icon: Users2, label: 'Backed by', value: '80+ years of TISS research' },
];

const HEADLINE_WORDS = ['About', 'TISS', 'Incube', 'Foundation'] as const;

const EYEBROW = 'font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]';

/* ------------------------------------------------------------------ helpers */

function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function ChapterHead({ no, id, title }: { no: string; id: string; title: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative pt-14 sm:pt-20">
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -left-1 top-0 select-none font-serif text-[8rem] font-light leading-none text-ochre-gold/[0.17] sm:text-[11.5rem]"
        initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.6, ease: EASE }}
      >
        {no}
      </motion.span>
      <Reveal className="relative">
        <p className={EYEBROW}>Chapter {no}</p>
        <h2
          id={id}
          className="mt-3 font-serif text-4xl font-medium leading-[1.05] tracking-tight text-foundation-dark sm:text-5xl"
        >
          {title}
        </h2>
      </Reveal>
    </div>
  );
}

/* --------------------------------------------------------------------- main */

const AboutChapters = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string>(CHAPTERS[0].id);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const lastActive = useRef<string>(CHAPTERS[0].id);

  const { scrollYProgress } = useScroll({
    target: chaptersRef,
    offset: ['start 0.5', 'end 0.5'],
  });

  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(`${c.id}-section`)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute('data-chapter');
          if (id && id !== lastActive.current) {
            lastActive.current = id;
            setActive(id);
          }
        }
      },
      { rootMargin: '-38% 0px -56% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(`${id}-section`);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  const activeChapter = CHAPTERS.find((c) => c.id === active) ?? CHAPTERS[0];

  return (
    <div className="overflow-x-clip bg-warm-ivory">
      {/* ------------------------------------------------------------ hero */}
      <header className="relative border-b border-subtle-border pb-16 pt-32 sm:pb-24 sm:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 70% at 88% 0%, rgba(197,155,39,0.10) 0%, rgba(197,155,39,0) 70%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-8">
          <motion.p
            className={EYEBROW}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: EASE }}
          >
            About
          </motion.p>

          <h1 className="mt-5 max-w-4xl font-serif text-5xl font-medium leading-[1.02] tracking-tight text-foundation-dark sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
            {HEADLINE_WORDS.map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span
                  className={`inline-block pr-[0.25em] ${
                    w === 'Foundation' ? 'italic text-heritage-sage' : ''
                  }`}
                  initial={reduce ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 1.3, delay: 0.15 + i * 0.16, ease: EASE }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* slowly drawing gold hairline */}
          <div className="mt-8 flex max-w-xl items-center gap-3" aria-hidden="true">
            <motion.span
              className="block h-1.5 w-1.5 shrink-0 rounded-full bg-ochre-gold"
              initial={reduce ? false : { opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
            />
            <motion.span
              className="block h-px flex-1 origin-left"
              style={{ background: 'linear-gradient(90deg, #C59B27 0%, rgba(197,155,39,0) 100%)' }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 3, delay: 0.8, ease: EASE }}
            />
          </div>

          <motion.p
            className="mt-8 max-w-2xl text-lg leading-relaxed text-stone-slate sm:text-xl"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.1, ease: EASE }}
          >
            An independent non-profit company driving inclusive innovation and entrepreneurship,
            with a focus on rural and difficult areas.
          </motion.p>
        </div>
      </header>

      {/* ------------------------------------------------- index + chapters */}
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        {/* phone progress bar */}
        <nav
          aria-label="Chapters"
          className="sticky top-20 z-30 -mx-6 border-b border-subtle-border bg-warm-ivory px-6 pb-3 pt-3 sm:-mx-8 sm:px-8 lg:hidden"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#85650F]">
              {activeChapter.no} / 04 <span className="text-stone-slate">· {activeChapter.name}</span>
            </p>
            <ul className="flex items-center gap-1">
              {CHAPTERS.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}-section`}
                    onClick={(e) => go(e, c.id)}
                    aria-label={`Chapter ${c.no}: ${c.name}`}
                    aria-current={active === c.id ? 'true' : undefined}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-gold ${
                      active === c.id ? 'bg-foundation-green text-warm-ivory' : 'text-stone-slate'
                    }`}
                  >
                    {c.no}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-2 h-px w-full bg-subtle-border">
            <motion.span
              className="block h-px w-full origin-left bg-ochre-gold"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
        </nav>

        <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-24">
          {/* desktop sticky index */}
          <aside className="hidden lg:block">
            <nav aria-label="Chapters" className="sticky top-28 pt-24">
              <p className={EYEBROW}>Chapters</p>
              <div className="relative mt-6">
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-[5px] top-2 block w-px bg-subtle-border"
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute bottom-2 left-[5px] top-2 block w-px origin-top bg-ochre-gold"
                  style={{ scaleY: scrollYProgress }}
                />
                <ul className="relative space-y-6">
                  {CHAPTERS.map((c) => {
                    const on = active === c.id;
                    return (
                      <li key={c.id}>
                        <a
                          href={`#${c.id}-section`}
                          onClick={(e) => go(e, c.id)}
                          aria-current={on ? 'true' : undefined}
                          className="group flex items-start gap-4 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ochre-gold"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-1.5 block h-[11px] w-[11px] shrink-0 rounded-full border transition-colors duration-700 ${
                              on
                                ? 'border-ochre-gold bg-ochre-gold'
                                : 'border-subtle-border bg-warm-ivory group-hover:border-ochre-gold'
                            }`}
                          />
                          <span className="block">
                            <span
                              className={`block font-mono text-[11px] font-bold tracking-[0.22em] transition-colors duration-700 ${
                                on ? 'text-[#85650F]' : 'text-stone-slate/60'
                              }`}
                            >
                              {c.no}
                            </span>
                            <span
                              className={`mt-0.5 block font-serif text-lg leading-tight transition-colors duration-700 ${
                                on ? 'text-foundation-green' : 'text-stone-slate/70 group-hover:text-foundation-green'
                              }`}
                            >
                              {c.name}
                            </span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>
          </aside>

          {/* chapters */}
          <div ref={chaptersRef} className="min-w-0 pb-16 lg:pb-28">
            {/* 01 — Who we are */}
            <section
              id="chapter-who-section"
              data-chapter="chapter-who"
              aria-labelledby="chapter-who"
              tabIndex={-1}
              className="scroll-mt-36 pb-16 focus:outline-none lg:scroll-mt-24 lg:pb-24"
            >
              <ChapterHead no="01" id="chapter-who" title="Who we are" />
              <div className="mt-8 max-w-2xl">
                <Reveal delay={0.1}>
                  <p className="font-serif text-xl leading-[1.6] text-foundation-dark sm:text-2xl">
                    TISS Incube Foundation is an independent non-profit entity jointly set up by the
                    Tata Institute of Social Sciences (TISS) and the Bombay Mothers and Children
                    Welfare Society (BMCWS), with its registered office at Rajgurunagar (District
                    Pune, Maharashtra) and operating offices in Mumbai at the TISS and BMCWS
                    campuses.
                  </p>
                </Reveal>
                <Reveal delay={0.15} className="mt-10 flex items-end gap-10 border-t border-subtle-border pt-6">
                  <div>
                    <p className="font-serif text-4xl font-medium leading-none text-foundation-green sm:text-5xl">
                      <CountUp>400+</CountUp>
                    </p>
                    <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-stone-slate">
                      Enterprises
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-4xl font-medium leading-none text-foundation-green sm:text-5xl">
                      2012
                    </p>
                    <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-stone-slate">
                      Partnering since
                    </p>
                  </div>
                </Reveal>
              </div>
            </section>

            {/* 02 — Where we work */}
            <section
              id="chapter-where-section"
              data-chapter="chapter-where"
              aria-labelledby="chapter-where"
              tabIndex={-1}
              className="scroll-mt-36 border-t border-subtle-border pb-16 focus:outline-none lg:scroll-mt-24 lg:pb-24"
            >
              <ChapterHead no="02" id="chapter-where" title="Where we work" />
              <div className="mt-8 grid grid-cols-1 items-start gap-12 md:grid-cols-2 md:gap-10">
                <Reveal delay={0.1}>
                  <p className="text-[17px] leading-[1.9] text-stone-slate">
                    The Incubation Centre focuses on rural and difficult areas, undertaking projects
                    across self-designed and externally funded incubation programmes,
                    entrepreneurship training, field-based assignments, impact assessment and
                    CSR-related work.
                  </p>
                </Reveal>

                <Reveal delay={0.2} y={28} className="mx-auto w-full max-w-sm md:max-w-none">
                  <div className="overflow-hidden rounded-t-[999px] rounded-b-2xl bg-warm-sand">
                    <motion.img
                      src="/about-field.jpeg"
                      alt="A field visit with entrepreneurs and partners at a rural site"
                      loading="lazy"
                      className="block aspect-[4/5] w-full object-cover object-[42%_center]"
                      initial={reduce ? { scale: 1 } : { scale: 1.1 }}
                      whileInView={{ scale: 1 }}
                      viewport={VIEWPORT}
                      transition={{ duration: 2.4, ease: EASE }}
                    />
                  </div>
                  <ul className="relative z-10 -mt-7 flex flex-col items-start gap-2 px-3">
                    <li className="flex items-center gap-2.5 rounded-full border border-subtle-border bg-warm-ivory py-2 pl-2.5 pr-4 shadow-card">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ochre-gold/15 text-[#85650F]">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="block leading-tight">
                        <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#85650F]">
                          Registered office
                        </span>
                        <span className="block font-serif text-sm text-foundation-dark">
                          Rajgurunagar, Pune
                        </span>
                      </span>
                    </li>
                    <li className="ml-6 flex items-center gap-2.5 rounded-full border border-subtle-border bg-warm-ivory py-2 pl-2.5 pr-4 shadow-card">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ochre-gold/15 text-[#85650F]">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="block leading-tight">
                        <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#85650F]">
                          Operating offices
                        </span>
                        <span className="block font-serif text-sm text-foundation-dark">
                          Mumbai · TISS &amp; BMCWS campuses
                        </span>
                      </span>
                    </li>
                  </ul>
                </Reveal>
              </div>
            </section>

            {/* 03 — What we do */}
            <section
              id="chapter-what-section"
              data-chapter="chapter-what"
              aria-labelledby="chapter-what"
              tabIndex={-1}
              className="scroll-mt-36 border-t border-subtle-border pb-16 focus:outline-none lg:scroll-mt-24 lg:pb-24"
            >
              <ChapterHead no="03" id="chapter-what" title="What we do" />
              <Reveal delay={0.1} className="mt-6">
                <p className="font-serif text-xl italic text-heritage-sage sm:text-2xl">
                  Scope of operation
                </p>
              </Reveal>
              <ol className="mt-8 border-t border-subtle-border">
                {SCOPE.map((s, i) => (
                  <li key={s} className="group relative border-b border-subtle-border">
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 block h-full w-[3px] origin-top scale-y-0 bg-ochre-gold transition-transform duration-700 ease-out group-hover:scale-y-100 motion-reduce:transition-none"
                    />
                    <Reveal delay={0.05}>
                      <div className="flex items-baseline gap-5 py-7 pl-4 transition-transform duration-700 ease-out group-hover:translate-x-3 motion-reduce:transition-none sm:gap-8 sm:py-9 sm:pl-6">
                        <span
                          aria-hidden="true"
                          className="w-12 shrink-0 font-serif text-4xl font-light leading-none text-ochre-gold/60 transition-colors duration-700 group-hover:text-ochre-gold sm:w-16 sm:text-6xl"
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <p className="font-serif text-xl leading-snug text-foundation-dark sm:text-2xl">
                          {s}
                        </p>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </section>

            {/* 04 — Rooted in TISS */}
            <section
              id="chapter-roots-section"
              data-chapter="chapter-roots"
              aria-labelledby="chapter-roots"
              tabIndex={-1}
              className="scroll-mt-36 border-t border-subtle-border focus:outline-none lg:scroll-mt-24"
            >
              <ChapterHead no="04" id="chapter-roots" title="Rooted in TISS" />
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
                {FACTS.map((f, i) => (
                  <Reveal key={f.label} delay={0.1 + i * 0.15} y={22} className="h-full">
                    <div className="flex h-full flex-col rounded-2xl border border-subtle-border bg-warm-alabaster p-6">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ochre-gold/40 text-[#85650F]">
                        <f.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <p className={`${EYEBROW} mt-6`}>{f.label}</p>
                      <p className="mt-2 font-serif text-xl leading-snug text-foundation-dark">
                        <CountUp>{f.value}</CountUp>
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutChapters;
