import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  BarChart3,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Cpu,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Lightbulb,
  Mail,
  MapPin,
  MonitorPlay,
  Phone,
  Presentation,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Container } from '../ui/Primitives';
import RegisterDialog from './RegisterDialog';
import HeroJourney from './heroes/HeroJourney';
import { formatINR, type TifCourse } from '../../data/courses';
import { COURSE_CONTACT_EMAIL, COURSE_CONTACT_PHONE, REGISTERED_ADDRESS } from '../../lib/site';

const EASE = [0.22, 1, 0.36, 1] as const;
const MODULE_ICONS = [Lightbulb, Users, TrendingUp, FileSpreadsheet, Settings2, Cpu];
const ASSESS_ICONS = [FileSpreadsheet, BarChart3, Presentation];
const WHY_ICONS = [Briefcase, Cpu, Target, Award, TrendingUp];

const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, delay: i * 0.06, ease: EASE },
});

const Block = ({ id, kicker, title, children }: { id?: string; kicker: string; title: ReactNode; children: ReactNode }) => (
  <section id={id} className="scroll-mt-28">
    <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#85650F]">{kicker}</p>
    <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-foundation-dark sm:text-3xl">{title}</h2>
    <div className="mt-6">{children}</div>
  </section>
);

const TifCourseDetail = ({ course }: { course: TifCourse }) => {
  const [open, setOpen] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const fee = formatINR(course.fee.amount);
  const register = () => setOpen(true);

  return (
    <div className="bg-warm-alabaster">
      <HeroJourney course={course} onRegister={register} />

      {/* ---------------- Body ---------------- */}
      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14 lg:py-20">
        <div className="min-w-0 space-y-16">
          <Block kicker="About the program" title="Your professional journey starts here">
            <div className="space-y-4 text-[15.5px] leading-relaxed text-stone-slate">
              {course.about.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {course.pillars.map((p, i) => (
                <motion.div key={p.title} {...reveal(i)} className="rounded-2xl border border-subtle-border bg-white p-5">
                  <Sparkles className="h-5 w-5 text-ochre-gold" />
                  <p className="mt-3 font-semibold text-foundation-dark">{p.title}</p>
                  <p className="mt-1 text-sm text-stone-slate">{p.text}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-semibold text-foundation-dark">Domains covered:</span>
              {course.domains.map((d) => (
                <span key={d} className="rounded-full bg-brand-green/10 px-3 py-1 text-[13px] font-medium text-forest-leaf">
                  {d}
                </span>
              ))}
            </div>
          </Block>

          <Block id="curriculum" kicker="Curriculum" title="What you will learn">
            <ol className="grid gap-3 sm:grid-cols-2">
              {course.modules.map((m, i) => {
                const Icon = MODULE_ICONS[i % MODULE_ICONS.length];
                return (
                  <motion.li
                    key={m.title}
                    {...reveal(i)}
                    className="group flex gap-4 rounded-2xl border border-subtle-border bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-green/35 hover:shadow-[0_18px_40px_-26px_rgba(19,51,36,0.45)]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foundation-green font-serif text-lg font-bold text-warm-ivory">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="flex items-center gap-2 font-semibold text-foundation-dark">
                        <Icon className="h-4 w-4 text-brand-green" /> {m.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-stone-slate">{m.text}</p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
            <div className="mt-5 rounded-2xl border border-dashed border-brand-green/35 bg-white/70 p-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-slate">Tools you’ll work with</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {course.tools.map((t) => (
                  <span key={t} className="rounded-lg border border-subtle-border bg-warm-ivory px-3 py-1.5 text-sm font-semibold text-foundation-dark">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Block>

          <Block kicker="AI-enhanced learning" title={<>Learn it. Prove it. Get certified.</>}>
            <div className="grid gap-3 sm:grid-cols-3">
              {course.assessment.map((a, i) => {
                const Icon = ASSESS_ICONS[i % ASSESS_ICONS.length];
                return (
                  <motion.div key={a.title} {...reveal(i)} className="rounded-2xl border border-subtle-border bg-white p-5 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10">
                      <Icon className="h-5 w-5 text-foundation-green" />
                    </span>
                    <p className="mt-3 font-serif text-3xl font-bold text-foundation-dark">{a.hours} hrs</p>
                    <p className="font-semibold text-foundation-dark">{a.title}</p>
                    <p className="mt-1 text-sm text-stone-slate">{a.text}</p>
                  </motion.div>
                );
              })}
            </div>
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center rounded-2xl bg-foundation-green px-4 py-5 text-center text-warm-ivory sm:px-8">
              <div>
                <p className="font-serif text-3xl font-bold sm:text-4xl">{course.hours.learning}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-widest text-warm-ivory/70">Hours learning</p>
              </div>
              <span className="px-2 text-2xl text-ochre-light">+</span>
              <div>
                <p className="font-serif text-3xl font-bold sm:text-4xl">{course.hours.proving}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-widest text-warm-ivory/70">Hours proving it</p>
              </div>
              <span className="px-2 text-2xl text-ochre-light">=</span>
              <div>
                <p className="font-serif text-3xl font-bold text-ochre-light sm:text-4xl">{course.hours.total}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-widest text-warm-ivory/70">Hours, certified</p>
              </div>
            </div>
          </Block>

          <Block kicker="Why this program" title="Why choose this program?">
            <div className="grid gap-3 sm:grid-cols-2">
              {course.why.map((w, i) => {
                const Icon = WHY_ICONS[i % WHY_ICONS.length];
                const last = i === course.why.length - 1;
                return (
                  <motion.div
                    key={w.title}
                    {...reveal(i)}
                    className={
                      last
                        ? 'flex gap-4 rounded-2xl bg-gradient-to-br from-foundation-green to-forest-leaf p-5 text-warm-ivory sm:col-span-2'
                        : 'flex gap-4 rounded-2xl border border-subtle-border bg-white p-5'
                    }
                  >
                    <span className={last ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10' : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-green/10'}>
                      <Icon className={last ? 'h-5 w-5 text-ochre-light' : 'h-5 w-5 text-foundation-green'} />
                    </span>
                    <div>
                      <p className={last ? 'font-semibold' : 'font-semibold text-foundation-dark'}>{w.title}</p>
                      <p className={last ? 'mt-1 text-sm text-warm-ivory/80' : 'mt-1 text-sm text-stone-slate'}>{w.text}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Block>

          <Block kicker="Who should enrol" title="Is this program for you?">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-subtle-border bg-white p-5">
                <GraduationCap className="h-6 w-6 text-foundation-green" />
                <p className="mt-3 font-semibold text-foundation-dark">Who it’s for</p>
                <p className="mt-1 text-sm leading-relaxed text-stone-slate">{course.audience}</p>
              </div>
              <div className="rounded-2xl border border-ochre-gold/40 bg-ochre-light/20 p-5">
                <BadgeCheck className="h-6 w-6 text-[#85650F]" />
                <p className="mt-3 font-semibold text-foundation-dark">Eligibility criteria</p>
                <p className="mt-1 font-serif text-xl font-semibold text-foundation-dark">Pursuing UG or PG</p>
              </div>
            </div>
          </Block>

          <Block kicker="Experience · insights · real-world guidance" title="Learn from our mentors">
            <div className="space-y-3">
              {course.mentors.map((m, i) => (
                <motion.div key={m.name} {...reveal(i)} className="flex flex-col gap-4 rounded-2xl border border-subtle-border bg-white p-5 sm:flex-row sm:items-start">
                  <img src={m.photo} alt={m.name} loading="lazy" className="h-20 w-20 shrink-0 rounded-2xl bg-brand-green/10 object-cover ring-4 ring-warm-ivory" />
                  <div>
                    <p className="font-serif text-lg font-bold text-foundation-dark">{m.name}</p>
                    <p className="text-sm font-semibold text-forest-leaf">
                      {m.role}, {m.org}
                    </p>
                    {m.credential && <p className="mt-0.5 text-xs text-stone-slate">{m.credential}</p>}
                    {m.bio && <p className="mt-2 text-sm leading-relaxed text-stone-slate">{m.bio}</p>}
                  </div>
                </motion.div>
              ))}
            </div>
            <p className="mt-8 font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#85650F]">Guest mentors · industry leaders</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {course.guestMentors.map((m, i) => (
                <motion.div key={m.name} {...reveal(i)} className="rounded-2xl border border-subtle-border bg-white p-5 text-center">
                  <img src={m.photo} alt={m.name} loading="lazy" className="mx-auto h-20 w-20 rounded-full object-cover ring-4 ring-brand-green/15" />
                  <p className="mt-3 font-semibold text-foundation-dark">{m.name}</p>
                  <p className="text-sm text-stone-slate">
                    {m.role}, <span className="font-semibold text-forest-leaf">{m.org}</span>
                  </p>
                </motion.div>
              ))}
            </div>
          </Block>

          <Block kicker="Your credentials" title="Learn. Apply. Get recognised.">
            <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <img src={course.certificate} alt="Sample TIF certificate for the program" loading="lazy" className="w-full rounded-2xl border border-subtle-border bg-white p-2 shadow-[0_24px_50px_-30px_rgba(12,35,24,0.5)]" />
              <div>
                <p className="text-[15px] leading-relaxed text-stone-slate">
                  Complete the program and receive a bilingual certificate from TISS Incube Foundation, signed by the MD and CEO, with your batch,
                  duration, grade and a unique certificate number you can verify online.
                </p>
                <p className="mt-6 font-mono text-[10.5px] font-bold uppercase tracking-widest text-stone-slate">Plus a TIF merchandise kit</p>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {course.merch.map((m) => (
                    <div key={m.name} className="rounded-2xl border border-subtle-border bg-white p-3 text-center">
                      <img src={m.image} alt={`TIF ${m.name}`} loading="lazy" className="mx-auto h-20 w-full object-contain" />
                      <p className="mt-2 text-xs font-semibold text-foundation-dark">{m.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Block>

          <Block kicker="FAQs" title="Good to know">
            <div className="divide-y divide-subtle-border overflow-hidden rounded-2xl border border-subtle-border bg-white">
              {course.faqs.map((f, i) => (
                <div key={f.q}>
                  <button
                    type="button"
                    aria-expanded={faq === i}
                    onClick={() => setFaq(faq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-foundation-dark transition-colors hover:bg-brand-green/[0.04]"
                  >
                    {f.q}
                    <ChevronDown className={faq === i ? 'h-4 w-4 shrink-0 rotate-180 text-ochre-gold transition-transform' : 'h-4 w-4 shrink-0 text-stone-slate transition-transform'} />
                  </button>
                  {faq === i && <p className="px-5 pb-4 text-sm leading-relaxed text-stone-slate">{f.a}</p>}
                </div>
              ))}
            </div>
          </Block>
        </div>

        {/* Sticky enrol card */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 overflow-hidden rounded-3xl border border-subtle-border bg-white shadow-[0_30px_60px_-40px_rgba(12,35,24,0.55)]">
            <div className="bg-gradient-to-br from-foundation-green to-forest-leaf p-6 text-warm-ivory">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ochre-light">Course fee</p>
              <p className="mt-1 font-serif text-4xl font-bold">
                {fee} <span className="font-sans text-sm font-medium text-warm-ivory/75">{course.fee.note}</span>
              </p>
              <p className="mt-1 text-xs text-warm-ivory/75">or reserve your seat for {formatINR(course.fee.registration)} + GST</p>
            </div>
            <div className="p-6">
              <ul className="space-y-2.5 text-sm text-foundation-dark">
                {[
                  { icon: CalendarDays, t: `${course.duration}, ${course.mode.toLowerCase()}` },
                  { icon: Clock, t: `${course.hours.total} certified hours` },
                  { icon: MonitorPlay, t: `${course.modules.length} modules · ${course.tools.length} AI & analytics tools` },
                  { icon: Award, t: 'Verifiable TIF certificate' },
                  { icon: Sparkles, t: 'Merchandise kit included' },
                ].map(({ icon: Icon, t }) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-brand-green" /> {t}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={register}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-foundation-green px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-all hover:-translate-y-px hover:bg-forest-leaf hover:shadow-[0_14px_30px_-14px_rgba(19,51,36,0.7)]"
              >
                <GraduationCap className="h-4 w-4 text-ochre-light" /> Register now
              </button>
              <p className="mt-3 flex items-start gap-2 text-xs text-stone-slate">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-green" /> Step 1: pay (registration or full fee) · Step 2: fill the registration form
              </p>
              <a href={course.brochure} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-subtle-border px-5 py-3 text-sm font-semibold text-foundation-dark transition-colors hover:bg-warm-alabaster">
                <Download className="h-4 w-4" /> Download brochure
              </a>
              <div className="mt-6 space-y-2 border-t border-subtle-border pt-5 text-sm">
                <a href={`tel:${COURSE_CONTACT_PHONE.replace(/[^+\d]/g, '')}`} className="flex items-center gap-2 text-foundation-green hover:underline">
                  <Phone className="h-4 w-4" /> {COURSE_CONTACT_PHONE}
                </a>
                <a href={`mailto:${COURSE_CONTACT_EMAIL}`} className="flex items-center gap-2 break-all text-foundation-green hover:underline">
                  <Mail className="h-4 w-4 shrink-0" /> {COURSE_CONTACT_EMAIL}
                </a>
                <p className="flex items-start gap-2 text-stone-slate">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {REGISTERED_ADDRESS.join(' ')}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </Container>

      {/* Closing CTA */}
      <section className="border-t border-subtle-border bg-foundation-green">
        <Container className="flex flex-col items-center gap-5 py-14 text-center text-warm-ivory md:flex-row md:justify-between md:text-left">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-ochre-light">A brighter tomorrow, together</p>
            <h2 className="mt-2 font-serif text-3xl font-bold">Ready to build for what’s next?</h2>
            <p className="mt-1 text-warm-ivory/75">
              {course.duration} · {course.mode} · {fee} {course.fee.note}
            </p>
          </div>
          <button
            type="button"
            onClick={register}
            className="inline-flex items-center gap-2 rounded-xl bg-warm-ivory px-7 py-4 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-all hover:-translate-y-px hover:bg-white"
          >
            <GraduationCap className="h-4 w-4" /> Register now
          </button>
        </Container>
      </section>

      {/* Mobile sticky register bar */}
      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-3 border-t border-subtle-border bg-warm-ivory/95 px-5 py-3 lg:hidden">
        <p className="font-serif text-xl font-bold text-foundation-dark">
          {fee} <span className="font-sans text-xs font-medium text-stone-slate">{course.fee.note}</span>
        </p>
        <button
          type="button"
          onClick={register}
          className="inline-flex items-center gap-2 rounded-xl bg-foundation-green px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory"
        >
          Register now
        </button>
      </div>

      <RegisterDialog course={course} open={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default TifCourseDetail;
