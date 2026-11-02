import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Download, GraduationCap } from 'lucide-react';
import { Container } from '../../ui/Primitives';
import { formatINR, type Mentor } from '../../../data/courses';
import type { CourseHeroProps } from './types';

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * Marquee styles. Only transform is animated (compositor-only), rows run in
 * opposite directions at different speeds, never pause on hover, pause while
 * the hero is offscreen, and stop entirely for prefers-reduced-motion.
 */
const WALL_CSS = `
.hero-mw-viewport {
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
}
@media (min-width: 1024px) {
  .hero-mw-viewport {
    -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 22%, #000 86%, transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0, #000 22%, #000 86%, transparent 100%);
  }
}
.hero-mw-track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: hero-mw-drift-left 38s linear infinite;
}
.hero-mw-track--reverse {
  animation-name: hero-mw-drift-right;
  animation-duration: 46s;
  animation-delay: -17s;
}
.hero-mw[data-paused='true'] .hero-mw-track { animation-play-state: paused; }
@keyframes hero-mw-drift-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes hero-mw-drift-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .hero-mw-track { animation: none; transform: none; will-change: auto; }
}
`;

interface WallPerson extends Mentor {
  guest: boolean;
}

/** "A, B, C and D" */
const joinList = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/** Splits "X & Y" so the "& Y" half can take the gold→green accent. */
const splitTitle = (title: string): [string, string] => {
  const i = title.indexOf(' & ');
  return i === -1 ? [title, ''] : [title.slice(0, i), title.slice(i + 1)];
};

/** Repeat a list until it has at least `min` items, so one copy is always wider than the row's viewport. */
const fill = <T,>(list: T[], min: number): T[] => {
  if (!list.length) return list;
  const out: T[] = [];
  while (out.length < min) out.push(...list);
  return out;
};

/** Interleave mentors and guest mentors so both kinds appear along every stretch of a row. */
const interleave = (a: WallPerson[], b: WallPerson[]) => {
  const out: WallPerson[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
};

const PersonCard = ({ person, eager }: { person: WallPerson; eager: boolean }) => (
  <li className="flex w-[10.25rem] shrink-0 flex-col rounded-2xl bg-white p-2 shadow-[0_22px_40px_-28px_rgba(12,35,24,0.55)] ring-1 ring-foundation-green/[0.08] sm:w-[11rem] lg:w-[11.25rem] lg:p-2.5 xl:w-[12.25rem]">
    <div className="relative rounded-[14px] bg-warm-ivory p-1 ring-1 ring-subtle-border/70">
      <img
        src={person.photo}
        alt=""
        width={360}
        height={360}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="aspect-square w-full select-none rounded-[10px] bg-warm-alabaster object-cover"
      />
      {person.guest ? (
        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#FBF1D3] px-2 py-[3px] font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#85650F] shadow-[0_4px_10px_-4px_rgba(133,101,15,0.45)] ring-1 ring-ochre-gold/40">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ochre-gold" />
          Guest mentor
        </span>
      ) : (
        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-foundation-green px-2 py-[3px] font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-warm-ivory shadow-[0_4px_10px_-4px_rgba(12,35,24,0.6)]">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ochre-light" />
          Mentor
        </span>
      )}
    </div>
    <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3">
      <p className="font-serif text-[15px] font-semibold leading-snug text-foundation-dark lg:text-[15.5px]">{person.name}</p>
      <p className="mt-1 text-[12px] leading-snug text-stone-slate">
        {/* separator is glued to the role so it stays on the role's line when the org wraps */}
        {person.role}
        <span aria-hidden="true">{' ·'}</span>{' '}
        <span className="font-semibold text-forest-leaf">{person.org}</span>
      </p>
    </div>
  </li>
);

/**
 * One seamless, decorative row: the list rendered twice and translated by exactly one
 * copy (-50%). Screen readers get a single static list instead (see HeroMentorWall).
 */
const WallRow = ({ people, reverse = false, className = '' }: { people: WallPerson[]; reverse?: boolean; className?: string }) => (
  <div aria-hidden="true" className={`hero-mw-viewport ${className}`}>
    <div className={reverse ? 'hero-mw-track hero-mw-track--reverse' : 'hero-mw-track'}>
      {[0, 1].map((copy) => (
        <ul key={copy} className="flex shrink-0 gap-3 py-4 pr-3 sm:gap-4 sm:pr-4 xl:gap-5 xl:pr-5">
          {people.map((p, i) => (
            <PersonCard key={`${copy}-${i}-${p.name}`} person={p} eager={copy === 0} />
          ))}
        </ul>
      ))}
    </div>
  </div>
);

/** Variant — "Mentor wall": copy on the left, the six mentors drifting past in two opposing rows. */
const HeroMentorWall = ({ course, onRegister }: CourseHeroProps) => {
  const wallRef = useRef<HTMLDivElement>(null);
  const headingId = useId();

  // Pause the (CSS) drift while the hero is scrolled out of view.
  useEffect(() => {
    const el = wallRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.paused = entry.isIntersecting ? 'false' : 'true';
      },
      { rootMargin: '160px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fee = formatINR(course.fee.amount);
  const regFee = formatINR(course.fee.registration ?? course.fee.amount);
  const [titleLead, titleAccent] = splitTitle(course.title);

  const mentors: WallPerson[] = course.mentors.map((m) => ({ ...m, guest: false }));
  const guests: WallPerson[] = course.guestMentors.map((m) => ({ ...m, guest: true }));
  const everyone = interleave(mentors, guests);
  const orgs = joinList([...new Set([...mentors, ...guests].map((p) => p.org))]);

  const focusRing =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory';

  return (
    <section className="relative isolate overflow-hidden border-b border-subtle-border bg-warm-ivory">
      <style>{WALL_CSS}</style>

      {/* Static decoration */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 -top-48 h-[32rem] w-[32rem] rounded-full bg-brand-green/[0.12] blur-3xl" />
        <div className="absolute -bottom-40 right-[-8rem] h-[36rem] w-[36rem] rounded-full bg-ochre-light/35 blur-3xl lg:right-[8%] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(19,51,36,0.07)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_22%_35%,black_15%,transparent_65%)]" />
        {/* Soft stage behind the wall on desktop */}
        <div className="absolute inset-y-0 right-0 hidden w-[58%] bg-gradient-to-r from-warm-alabaster/0 via-warm-alabaster/80 to-warm-alabaster lg:block" />
      </div>

      <Container className="relative z-10 pb-10 pt-8 md:pt-10 lg:flex lg:min-h-[45rem] lg:flex-col lg:pb-14">
        <Link
          to="/courses"
          className={`inline-flex w-fit items-center gap-1.5 rounded-md text-sm font-medium text-stone-slate transition-colors hover:text-foundation-green ${focusRing}`}
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All courses
        </Link>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
          className="mt-6 max-w-xl sm:mt-8 lg:my-auto lg:max-w-[28rem] lg:py-6 xl:max-w-[29rem]"
        >
          {[
            <span
              key="eyebrow"
              className="inline-flex items-center gap-2 rounded-full border border-ochre-gold/30 bg-white/85 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green shadow-[0_6px_16px_-12px_rgba(133,101,15,0.5)]"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ochre-gold" />
              {course.kicker}
              <span aria-hidden="true" className="text-ochre-gold">
                ·
              </span>
              {course.mode}
            </span>,
            <h1
              key="title"
              className="mt-5 font-serif text-[2.35rem] font-bold leading-[1.04] tracking-[-0.02em] text-foundation-dark sm:text-5xl lg:text-[3.05rem] xl:text-[3.4rem]"
            >
              {titleLead} {titleAccent && <span className="silk-accent whitespace-nowrap font-medium italic">{titleAccent}</span>}
            </h1>,
            <p key="tagline" className="mt-4 font-serif text-xl italic leading-snug text-heritage-sage">
              {course.tagline}
            </p>,
            <p key="lede" className="mt-4 text-[15.5px] leading-relaxed text-stone-slate">
              {/* Wording from courses.ts (why[] "Expert Guidance") — no unsourced claims. */}
              Mentored by TIF leadership and industry practitioners —{' '}
              <span className="font-semibold text-foundation-dark">
                {mentors.length} mentors and {guests.length} guest mentors
              </span>
              {/* Phones show each org on the cards right below; skip the long list there. */}
              <span className="hidden sm:inline"> from {orgs}</span>.
            </p>,
            <ul key="facts" className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] font-medium text-foundation-dark">
              {[
                { icon: CalendarDays, text: course.duration },
                { icon: Clock, text: `${course.hours.total} certified hours` },
                { icon: GraduationCap, text: 'UG & PG students' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-[0_4px_12px_-8px_rgba(19,51,36,0.5)] ring-1 ring-subtle-border">
                    <Icon className="h-3.5 w-3.5 text-forest-leaf" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>,
            <div key="ctas" className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onRegister}
                className={`group inline-flex items-center justify-center gap-2.5 rounded-xl bg-foundation-green px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory shadow-[0_16px_34px_-16px_rgba(19,51,36,0.75)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-forest-leaf ${focusRing}`}
              >
                Register now · {fee} {course.fee.note}
                <ArrowRight aria-hidden="true" className="h-4 w-4 text-ochre-light transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <a
                href={course.brochure}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2 rounded-xl border border-forest-leaf/30 bg-white px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf transition-colors hover:border-forest-leaf/60 hover:bg-brand-green/10 ${focusRing}`}
              >
                <Download aria-hidden="true" className="h-4 w-4" /> Brochure
              </a>
            </div>,
            <p key="reg" className="mt-3.5 text-[13px] leading-relaxed text-stone-slate">
              Or{' '}
              <button
                type="button"
                onClick={onRegister}
                className={`rounded-sm font-semibold text-forest-leaf underline decoration-ochre-gold/70 decoration-2 underline-offset-4 transition-colors hover:text-foundation-green ${focusRing}`}
              >
                reserve your seat
              </button>{' '}
              with the {regFee} {course.fee.note} registration fee.
            </p>,
          ].map((node) => (
            <motion.div
              key={node.key}
              variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}
            >
              {node}
            </motion.div>
          ))}
        </motion.div>
      </Container>

      {/* The mentor wall — below the copy on small screens, filling the right half on desktop */}
      <motion.div
        ref={wallRef}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 0.25, ease: EASE }}
        className="hero-mw relative pb-8 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-[45%] lg:right-0 lg:flex lg:max-w-[50rem] lg:flex-col lg:justify-center lg:pb-0 xl:left-[calc(50%-3.5rem)]"
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-6 lg:mx-0 lg:max-w-none lg:justify-start lg:gap-5 lg:pl-[20%] lg:pr-8">
          <p id={headingId} className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#85650F]">
            Meet your mentors
          </p>
          <span aria-hidden="true" className="hidden h-px flex-1 bg-gradient-to-r from-ochre-gold/50 to-transparent sm:block lg:max-w-[5rem]" />
          <p aria-hidden="true" className="flex items-center gap-3 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-stone-slate">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-foundation-green" />
              {mentors.length} Mentors
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-ochre-gold" />
              {guests.length} <span className="sm:hidden">Guests</span>
              <span className="hidden sm:inline">Guest mentors</span>
            </span>
          </p>
        </div>

        {/* Phones & tablets: one row with everyone. Desktop: mentors drift left, guest mentors drift right. */}
        <div className="mt-1 lg:-mb-2">
          <WallRow people={fill(everyone, 6)} className="lg:hidden" />
          <div className="hidden lg:block">
            <WallRow people={fill(mentors, 6)} />
            <WallRow people={fill(guests, 6)} reverse className="-mt-2" />
          </div>
        </div>

        <ul className="sr-only" aria-labelledby={headingId}>
          {everyone.map((p) => (
            <li key={p.name}>
              {p.name} — {p.role}, {p.org} ({p.guest ? 'guest mentor' : 'mentor'})
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
};

export default HeroMentorWall;
