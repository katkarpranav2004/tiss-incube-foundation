import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, CalendarDays, Clock, Download, Hourglass, MapPin, MessageCircle, MonitorPlay, Sparkles, Users } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import { Container } from '../../components/ui/Primitives';
import { COURSES, type TifCourse } from '../../data/courses';
import { UPCOMING_COURSES, type UpcomingCourse } from '../../data/upcomingCourses';

const EASE = [0.22, 1, 0.36, 1] as const;

const CourseCard = ({ course }: { course: TifCourse }) => (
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
          { icon: CalendarDays, label: course.durationLabel ?? 'Duration', value: course.duration },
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

      <p className="mt-5 flex items-start gap-2 text-sm text-stone-slate">
        <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" />
        <span>
          <span className="font-semibold text-foundation-dark">{course.eligibility ? 'Eligibility:' : 'Who it’s for:'}</span>{' '}
          {course.eligibility ?? course.audience}
        </span>
      </p>

      <div className="mt-7 flex flex-col gap-5 border-t border-subtle-border pt-6 sm:flex-row sm:items-end sm:justify-between">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-green">Admissions open</p>
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/courses/${course.slug}`}
            className="group/v inline-flex items-center gap-2 rounded-xl border border-forest-leaf/30 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf transition-colors hover:border-forest-leaf/60 hover:bg-brand-green/10"
          >
            View details
            <ArrowRight className="h-4 w-4 transition-transform group-hover/v:translate-x-0.5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-foundation-green px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory shadow-[0_14px_30px_-14px_rgba(19,51,36,0.7)] transition-all hover:-translate-y-px hover:bg-forest-leaf"
          >
            <MessageCircle className="h-4 w-4 text-ochre-light" />
            Ask a query
          </Link>
        </div>
      </div>
    </div>
  </motion.article>
);

const ComingSoonCard = ({ course, delay }: { course: UpcomingCourse; delay: number }) => (
  <motion.article
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{ duration: 0.7, delay, ease: EASE }}
    className="relative flex flex-col overflow-hidden rounded-[24px] border-2 border-dashed border-ochre-gold/50 bg-gradient-to-br from-white to-warm-alabaster p-6 shadow-[0_24px_60px_-44px_rgba(12,35,24,0.45)] sm:p-8 lg:row-span-6 lg:grid lg:grid-rows-subgrid"
  >
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-ochre-gold/40 bg-ochre-light/25 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#85650F]">
      <Hourglass className="h-3.5 w-3.5" /> Coming soon
    </span>

    <div className="mt-5">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#85650F]">{course.kicker}</p>
      <h3 className="mt-2 font-serif text-2xl font-bold leading-[1.15] tracking-tight text-foundation-dark sm:text-3xl">{course.title}</h3>
    </div>
    <p className="mt-2 font-serif text-base italic text-heritage-sage">{course.tagline}</p>

    <div className="mt-4 flex flex-wrap content-start gap-2">
      {course.topics.map((topic) => (
        <span key={topic} className="rounded-full border border-subtle-border bg-white px-2.5 py-1 text-[11px] font-medium text-foundation-green">
          {topic}
        </span>
      ))}
    </div>

    <dl className="mt-6 grid grid-cols-2 gap-3 self-start">
      <div className="rounded-2xl border border-subtle-border bg-white px-3.5 py-3">
        <Clock className="h-4 w-4 text-brand-green" />
        <dt className="mt-2 font-mono text-[9.5px] font-bold uppercase tracking-widest text-stone-slate">{course.learningLabel}</dt>
        <dd className="mt-0.5 text-sm font-semibold text-foundation-dark">{course.learningHours} hours</dd>
      </div>
      <div className="rounded-2xl border border-subtle-border bg-white px-3.5 py-3">
        <MapPin className="h-4 w-4 text-brand-green" />
        <dt className="mt-2 font-mono text-[9.5px] font-bold uppercase tracking-widest text-stone-slate">Field work</dt>
        <dd className="mt-0.5 text-sm font-semibold text-foundation-dark">{course.fieldWorkHours} hours</dd>
      </div>
    </dl>

    <div className="mt-6 flex flex-col gap-4 self-end border-t border-subtle-border pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-stone-slate">Details and admissions will be announced soon.</p>
      <Link
        to="/contact"
        className="inline-flex w-fit items-center gap-2 rounded-xl border border-forest-leaf/30 bg-white px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-forest-leaf transition-colors hover:border-forest-leaf/60 hover:bg-brand-green/10"
      >
        <MessageCircle className="h-4 w-4" />
        Ask a query
      </Link>
    </div>
  </motion.article>
);

const Courses = () => {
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
            <CourseCard key={c.slug} course={c} />
          ))}
        </div>

        <div className="mt-14">
          <div className="mb-6 flex items-center gap-3">
            <h2 className="font-serif text-2xl font-bold text-foundation-dark sm:text-3xl">More programmes on the way</h2>
            <span className="h-px flex-1 bg-gradient-to-r from-ochre-gold/50 to-transparent" aria-hidden="true" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-y-0">
            {UPCOMING_COURSES.map((c, i) => (
              <ComingSoonCard key={c.slug} course={c} delay={i * 0.1} />
            ))}
          </div>
        </div>

        <p className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-center text-sm text-stone-slate">
          Want the full picture first? Download the brochures:
          {COURSES.map((c) => (
            <a
              key={c.slug}
              href={c.brochure}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-foundation-green hover:underline"
            >
              <Download className="h-4 w-4" /> {c.title} (PDF)
            </a>
          ))}
        </p>
      </Container>

    </div>
  );
};

export default Courses;
