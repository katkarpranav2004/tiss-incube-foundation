import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Download, GraduationCap, Users } from 'lucide-react';
import { Container } from '../../ui/Primitives';
import SilkHeroBackground from '../../home/SilkHeroBackground';
import { formatINR } from '../../../data/courses';
import type { CourseHeroProps } from './types';

const EASE = [0.22, 1, 0.36, 1] as const;

// The silk engine measures the copy block (textRef) to keep bright silk clear
// of it, so that block only fades (no translate that would skew the measure).
// Everything below it may rise into place.
const fade = (delay: number) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.9, delay, ease: EASE },
});
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory';
const LABEL = 'font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-stone-slate sm:text-[10px]';

/** One term of the 72 + 18 = 90 hours sum in the fee strip. */
const Stat = ({ value, label, dot, accent }: { value: number; label: string; dot?: string; accent?: boolean }) => (
  <dl className="flex flex-col">
    <dt className={`order-2 mt-1.5 flex items-center gap-1.5 whitespace-nowrap ${LABEL}`}>
      {dot && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
      {label}
    </dt>
    <dd className="order-1 flex items-baseline gap-1 whitespace-nowrap font-serif text-[1.75rem] font-bold leading-none text-foundation-dark sm:text-[2rem]">
      <span className={accent ? 'silk-accent italic' : undefined}>{value}</span>
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-slate">hrs</span>
    </dd>
  </dl>
);

/**
 * Variant "Silk" — the homepage's WebGL silk carried onto the course page, so
 * the site reads as one brand. Centred editorial copy, fact chips, CTAs and a
 * solid ivory strip spelling out the 72 + 18 = 90 hours and the fee.
 */
const HeroSilk = ({ course, onRegister }: CourseHeroProps) => {
  const textRef = useRef<HTMLDivElement>(null);
  const fee = formatINR(course.fee.amount);
  const reserve = formatINR(course.fee.registration ?? course.fee.amount);
  const { learning, proving, total } = course.hours;
  const learnPct = total > 0 ? (learning / total) * 100 : 0;
  // "3 assessments × 6 hrs" when every assessment is the same length
  const blocks = course.assessment;
  const assessNote =
    blocks.length > 0 && blocks.every((b) => b.hours === blocks[0].hours)
      ? `${blocks.length} assessments × ${blocks[0].hours} hrs`
      : '';

  // "AI-Driven Entrepreneurship" + "& Innovation" (the accent takes the silk gradient)
  const amp = course.title.lastIndexOf(' & ');
  const lead = amp > -1 ? course.title.slice(0, amp) : course.title;
  const accent = amp > -1 ? course.title.slice(amp + 1) : '';

  const facts = [
    { icon: CalendarDays, text: `${course.duration} · ${course.mode}` },
    { icon: Clock, text: `${total} certified hours` },
    { icon: Users, text: 'Taught by industry experts' },
    { icon: GraduationCap, text: 'UG & PG students' },
  ];

  return (
    <section
      aria-labelledby="course-hero-title"
      className="relative isolate flex min-h-[clamp(620px,calc(100svh_-_5rem),860px)] flex-col overflow-hidden border-b border-subtle-border bg-warm-alabaster"
    >
      <SilkHeroBackground textRef={textRef} />
      {/* The silk layer can run a little taller than this section on tall
          screens; melt its lower edge into the page so there is no seam. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 bg-gradient-to-b from-warm-alabaster/0 to-warm-alabaster"
      />

      <Container className="relative z-10 flex flex-1 flex-col pb-6 pt-5 sm:pb-8 sm:pt-6">
        <div>
          <Link
            to="/courses"
            className={`group inline-flex items-center gap-1.5 rounded-full border border-subtle-border bg-warm-ivory px-3.5 py-1.5 text-sm font-medium text-stone-slate shadow-[0_6px_18px_-14px_rgba(19,51,36,0.45)] transition-colors hover:border-forest-leaf/40 hover:text-foundation-green ${FOCUS}`}
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            All courses
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-9 text-center sm:py-10 [@media(min-width:1024px)_and_(max-height:800px)]:py-6">
          {/* Copy block the silk keeps clear of (measured by the engine) */}
          <div ref={textRef} className="flex flex-col items-center">
            <motion.p
              {...fade(0)}
              className="mb-5 inline-flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#85650F] sm:mb-6 sm:text-[11px]"
            >
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, delay: 0.15, ease: EASE }}
                style={{ originX: 1 }}
                className="h-px w-6 bg-gradient-to-r from-ochre-gold/0 to-ochre-gold/80 sm:w-10"
              />
              <span>
                {course.kicker}
                <span className="hidden sm:inline">&nbsp;· TISS Incube Foundation</span>
              </span>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, delay: 0.15, ease: EASE }}
                style={{ originX: 0 }}
                className="h-px w-6 bg-gradient-to-l from-ochre-gold/0 to-ochre-gold/80 sm:w-10"
              />
            </motion.p>

            <motion.h1
              {...fade(0.08)}
              id="course-hero-title"
              className="max-w-5xl font-serif text-[2.55rem] font-bold leading-[1.03] tracking-[-0.025em] text-foundation-green [text-wrap:balance] sm:text-6xl lg:text-[4.1rem] xl:text-[4.75rem] [@media(min-width:1024px)_and_(max-height:800px)]:text-[3.9rem]"
            >
              {lead}
              {accent && (
                <>
                  {' '}
                  <br className="hidden lg:inline" />
                  <span className="silk-accent font-medium italic">{accent}</span>
                </>
              )}
            </motion.h1>

            <motion.p
              {...fade(0.22)}
              className="mt-5 max-w-2xl font-serif text-xl italic leading-snug text-heritage-sage [text-wrap:balance] sm:mt-6 sm:text-2xl"
            >
              {course.tagline}
            </motion.p>
          </div>

          <motion.ul
            {...rise(0.32)}
            aria-label="Course at a glance"
            className="mt-8 flex max-w-3xl flex-wrap justify-center gap-2 sm:mt-9 sm:gap-2.5"
          >
            {facts.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="inline-flex items-center gap-2 rounded-full border border-subtle-border bg-warm-ivory px-3.5 py-2 text-[13px] font-medium text-foundation-dark shadow-[0_8px_20px_-14px_rgba(19,51,36,0.45)]"
              >
                <Icon aria-hidden="true" className="h-4 w-4 text-forest-leaf" />
                {text}
              </li>
            ))}
          </motion.ul>

          <motion.div
            {...rise(0.42)}
            className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:items-center"
          >
            <button
              type="button"
              onClick={onRegister}
              className={`group inline-flex items-center justify-center gap-2 rounded-xl border border-foundation-green bg-foundation-green px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory shadow-[0_18px_36px_-18px_rgba(19,51,36,0.8)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-forest-leaf ${FOCUS}`}
            >
              <GraduationCap aria-hidden="true" className="h-4 w-4 text-ochre-light" />
              Register now · {fee} {course.fee.note}
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            <a
              href={course.brochure}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 rounded-xl border border-forest-leaf/35 bg-warm-ivory px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf shadow-[0_10px_24px_-18px_rgba(19,51,36,0.5)] transition-[transform,border-color,background-color] duration-200 hover:-translate-y-px hover:border-forest-leaf/60 hover:bg-white ${FOCUS}`}
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              Brochure
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </motion.div>
        </div>

        {/* Hours + fee strip: solid ivory, no glass */}
        <motion.div
          {...rise(0.55)}
          className="relative mx-auto w-full max-w-4xl rounded-2xl border border-subtle-border bg-warm-ivory shadow-[0_24px_60px_-34px_rgba(12,35,24,0.45),0_2px_6px_-4px_rgba(12,35,24,0.12)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-ochre-gold/0 via-ochre-gold/70 to-ochre-gold/0"
          />
          {/* Side by side only from md: at sm the 72 + 18 = 90 row (~345px)
              doesn't fit beside the fee column and runs into it. */}
          <div className="grid md:grid-cols-[minmax(0,1fr)_auto]">
            {/* 72 + 18 = 90 */}
            <div className="px-5 py-4 sm:px-7 sm:py-5">
              <div className="flex items-start justify-between gap-2 sm:justify-start sm:gap-6">
                <Stat value={learning} label="Learning" dot="bg-heritage-sage" />
                <span aria-hidden="true" className="mt-0.5 font-serif text-xl leading-none text-[#85650F] sm:mt-1">+</span>
                <Stat value={proving} label="Proving it" dot="bg-ochre-gold" />
                <span aria-hidden="true" className="mt-0.5 font-serif text-xl leading-none text-[#85650F] sm:mt-1">=</span>
                <Stat value={total} label="Certified" accent />
                {assessNote && (
                  <p className={`ml-auto hidden self-end whitespace-nowrap pb-px text-right lg:block ${LABEL}`}>{assessNote}</p>
                )}
              </div>
              {/* Proportion of learning vs assessed hours */}
              <div aria-hidden="true" className="mt-3.5 flex h-1.5 w-full overflow-hidden rounded-full bg-subtle-border/70">
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.1, delay: 0.8, ease: EASE }}
                  style={{ originX: 0, width: `${learnPct}%` }}
                  className="block h-full rounded-l-full bg-gradient-to-r from-heritage-sage to-forest-leaf"
                />
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, delay: 1.5, ease: EASE }}
                  style={{ originX: 0, width: `${100 - learnPct}%` }}
                  className="block h-full rounded-r-full border-l-2 border-warm-ivory bg-gradient-to-r from-ochre-gold to-ochre-light"
                />
              </div>
            </div>

            {/* Fee */}
            <div className="flex flex-col items-start justify-center gap-2.5 border-t border-subtle-border px-5 py-4 sm:px-7 sm:py-5 md:border-l md:border-t-0">
              <div>
                <p className={LABEL}>Course fee</p>
                <p className="mt-1.5 whitespace-nowrap font-serif text-[1.6rem] font-bold leading-none text-foundation-dark sm:text-[1.75rem]">
                  {fee} <span className="font-sans text-xs font-semibold text-stone-slate">{course.fee.note}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onRegister}
                className={`group rounded-md text-left text-[12.5px] font-semibold leading-snug text-forest-leaf underline decoration-ochre-gold/60 decoration-1 underline-offset-4 transition-colors hover:text-foundation-green hover:decoration-ochre-gold ${FOCUS}`}
              >
                or reserve a seat for {reserve} {course.fee.note}
                <ArrowRight aria-hidden="true" className="ml-1 inline h-3.5 w-3.5 align-[-2px] transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};

export default HeroSilk;
