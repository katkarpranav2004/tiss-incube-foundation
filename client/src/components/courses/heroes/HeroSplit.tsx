import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, CalendarDays, Clock, Download, GraduationCap, Users } from 'lucide-react';
import { Container } from '../../ui/Primitives';
import { formatINR } from '../../../data/courses';
import type { CourseHeroProps } from './types';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Variant 1 — split layout: copy on the left, campus photo with floating proof cards on the right. */
const HeroSplit = ({ course, onRegister }: CourseHeroProps) => {
  const fee = formatINR(course.fee.amount);
  const register = onRegister;
  return (
  <section className="relative isolate overflow-hidden border-b border-subtle-border bg-warm-ivory">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-ochre-light/40 blur-3xl" />
      <div className="absolute -bottom-48 -left-32 h-[30rem] w-[30rem] rounded-full bg-brand-green/15 blur-3xl" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(19,51,36,0.07)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_30%_40%,black_20%,transparent_70%)]" />
    </div>

    <Container className="pb-14 pt-8 md:pb-20 md:pt-10">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-slate transition-colors hover:text-foundation-green">
        <ArrowLeft className="h-4 w-4" /> All courses
      </Link>

      <div className="mt-8 grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white/80 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-green/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-green" />
            </span>
            Admissions open · {course.kicker}
          </span>
          <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.04] tracking-[-0.02em] text-foundation-dark sm:text-5xl lg:text-[3.6rem]">
            AI-Driven Entrepreneurship <span className="silk-accent font-medium italic">&amp; Innovation</span>
          </h1>
          <p className="mt-4 font-serif text-xl italic text-heritage-sage">{course.tagline}</p>
          <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-stone-slate">{course.summary}</p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            {[
              { icon: CalendarDays, text: `${course.duration} · ${course.mode}` },
              { icon: Clock, text: `${course.hours.total} certified hours` },
              { icon: Users, text: 'Taught by industry experts' },
              { icon: GraduationCap, text: 'UG & PG students' },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="inline-flex items-center gap-2 rounded-full border border-subtle-border bg-white px-3.5 py-2 text-[13px] font-medium text-foundation-dark shadow-[0_6px_16px_-12px_rgba(19,51,36,0.4)]">
                <Icon className="h-4 w-4 text-brand-green" /> {text}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={register}
              className="inline-flex items-center gap-2 rounded-xl bg-foundation-green px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory shadow-[0_16px_34px_-16px_rgba(19,51,36,0.75)] transition-all hover:-translate-y-px hover:bg-forest-leaf"
            >
              <GraduationCap className="h-4 w-4 text-ochre-light" /> Register now · {fee} {course.fee.note}
            </button>
            <a
              href={course.brochure}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-forest-leaf/30 bg-white px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf transition-colors hover:border-forest-leaf/60 hover:bg-brand-green/10"
            >
              <Download className="h-4 w-4" /> Brochure
            </a>
          </div>
        </motion.div>

        {/* Visual with floating proof cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="overflow-hidden rounded-[30px] border-4 border-white shadow-[0_40px_80px_-35px_rgba(12,35,24,0.55)]">
            <img src={course.cover} alt="TISS Incube Foundation campus" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="absolute -left-4 top-8 rounded-2xl border border-subtle-border bg-white/95 px-4 py-3 shadow-[0_18px_40px_-20px_rgba(12,35,24,0.5)] sm:-left-10">
            <p className="font-mono text-[9.5px] font-bold uppercase tracking-widest text-stone-slate">Course fee</p>
            <p className="mt-0.5 font-serif text-2xl font-bold text-foundation-dark">
              {fee} <span className="font-sans text-xs font-semibold text-stone-slate">{course.fee.note}</span>
            </p>
          </div>
          <div className="absolute -right-3 bottom-24 flex items-center gap-2.5 rounded-2xl border border-subtle-border bg-white/95 px-4 py-3 shadow-[0_18px_40px_-20px_rgba(12,35,24,0.5)] sm:-right-8">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ochre-light/50">
              <Award className="h-5 w-5 text-[#85650F]" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foundation-dark">Verifiable certificate</p>
              <p className="text-xs text-stone-slate">Issued by TISS Incube Foundation</p>
            </div>
          </div>
          <div className="absolute -bottom-5 left-6 right-6 flex items-center justify-around rounded-2xl bg-foundation-green px-4 py-3 text-warm-ivory shadow-[0_20px_40px_-20px_rgba(12,35,24,0.7)]">
            <div className="text-center">
              <p className="font-serif text-xl font-bold">{course.hours.learning}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-warm-ivory/70">Learning hrs</p>
            </div>
            <span className="text-ochre-light">+</span>
            <div className="text-center">
              <p className="font-serif text-xl font-bold">{course.hours.proving}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-warm-ivory/70">Proving it</p>
            </div>
            <span className="text-ochre-light">=</span>
            <div className="text-center">
              <p className="font-serif text-xl font-bold text-ochre-light">{course.hours.total}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-warm-ivory/70">Certified</p>
            </div>
          </div>
        </motion.div>
      </div>
    </Container>
  </section>
  );
};

export default HeroSplit;
