import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, CalendarDays, Clock, Download, GraduationCap, MonitorPlay, Sparkles, Users } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import { Container } from '../../components/ui/Primitives';
import RegisterDialog from '../../components/courses/RegisterDialog';
import { COURSES, formatINR, type TifCourse } from '../../data/courses';

const EASE = [0.22, 1, 0.36, 1] as const;

const CourseCard = ({ course, onRegister }: { course: TifCourse; onRegister: () => void }) => (
  <motion.article
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7, ease: EASE }}
    className="group relative grid overflow-hidden rounded-[28px] border border-subtle-border bg-white shadow-[0_30px_70px_-40px_rgba(12,35,24,0.45)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]"
  >
    {/* Visual */}
    <div className="relative min-h-[260px] overflow-hidden bg-foundation-green lg:min-h-full">
      <img
        src={course.cover}
        alt="TISS Incube Foundation campus"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-foundation-dark/85 via-foundation-dark/20 to-transparent" />
      <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-warm-ivory/95 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-foundation-green shadow-sm">
        <Sparkles className="h-3.5 w-3.5 text-ochre-gold" /> Admissions open
      </div>
      <div className="absolute inset-x-5 bottom-5 flex flex-wrap gap-2">
        {course.domains.map((d) => (
          <span key={d} className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-warm-ivory backdrop-blur-[2px]">
            {d}
          </span>
        ))}
      </div>
    </div>

    {/* Content */}
    <div className="flex flex-col p-6 sm:p-8 lg:p-10">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#85650F]">{course.kicker} in</p>
      <h2 className="mt-2 font-serif text-3xl font-bold leading-[1.1] tracking-tight text-foundation-dark sm:text-[2.35rem]">
        {course.title}
      </h2>
      <p className="mt-2 font-serif text-lg italic text-heritage-sage">{course.tagline}</p>
      <p className="mt-4 text-[15px] leading-relaxed text-stone-slate">{course.summary}</p>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: CalendarDays, label: 'Duration', value: course.duration },
          { icon: MonitorPlay, label: 'Mode', value: course.mode },
          { icon: Clock, label: 'Certified', value: `${course.hours.total} hours` },
          { icon: Award, label: 'Outcome', value: 'Certificate' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-subtle-border bg-warm-ivory px-3.5 py-3">
            <Icon className="h-4 w-4 text-brand-green" />
            <dt className="mt-2 font-mono text-[9.5px] font-bold uppercase tracking-widest text-stone-slate">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foundation-dark">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 flex items-center gap-2 text-sm text-stone-slate">
        <Users className="h-4 w-4 text-brand-green" />
        <span>
          <span className="font-semibold text-foundation-dark">Eligibility:</span> {course.eligibility}
        </span>
      </p>

      <div className="mt-7 flex flex-col gap-5 border-t border-subtle-border pt-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-slate">Course fee</p>
          <p className="mt-1 font-serif text-3xl font-bold text-foundation-dark">
            {formatINR(course.fee.amount)} <span className="font-sans text-base font-medium text-stone-slate">{course.fee.note}</span>
          </p>
          <p className="mt-1 text-xs text-stone-slate">
            or reserve your seat with a {formatINR(course.fee.registration)} + GST registration fee
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/courses/${course.slug}`}
            className="group/v inline-flex items-center gap-2 rounded-xl border border-forest-leaf/30 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf transition-colors hover:border-forest-leaf/60 hover:bg-brand-green/10"
          >
            View details
            <ArrowRight className="h-4 w-4 transition-transform group-hover/v:translate-x-0.5" />
          </Link>
          <button
            type="button"
            onClick={onRegister}
            className="inline-flex items-center gap-2 rounded-xl bg-foundation-green px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory shadow-[0_14px_30px_-14px_rgba(19,51,36,0.7)] transition-all hover:-translate-y-px hover:bg-forest-leaf"
          >
            <GraduationCap className="h-4 w-4 text-ochre-light" />
            Register now
          </button>
        </div>
      </div>
    </div>
  </motion.article>
);

const Courses = () => {
  const [registering, setRegistering] = useState<TifCourse>(COURSES[0]);
  const [open, setOpen] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow="Learn"
        title="Courses & Training"
        description="Practical, mentor-led programmes from TISS Incube Foundation — built to turn entrepreneurial ideas into real-world skills."
      />

      <Container className="py-12 md:py-16">
        <div className="space-y-8">
          {COURSES.map((c) => (
            <CourseCard key={c.slug} course={c} onRegister={() => {
                setRegistering(c);
                setOpen(true);
              }} />
          ))}
        </div>

        <p className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-sm text-stone-slate">
          Want the full picture first?
          <a
            href={COURSES[0].brochure}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-foundation-green hover:underline"
          >
            <Download className="h-4 w-4" /> Download the brochure (PDF)
          </a>
        </p>
      </Container>

      <RegisterDialog course={registering} open={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default Courses;
