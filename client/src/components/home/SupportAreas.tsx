import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BlurWords from './BlurWords';

const APPLY_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSdh6Y12LkpMjNVRetQnPYi8HPBeGmgis8siEsYx5dMCSUPyPA/viewform';

const panel =
  'rounded-xl border border-stone-200/80 bg-white shadow-[0_14px_30px_-14px_rgba(12,35,24,0.25)]';

// Fades the bottom of a visual into the white card body.
const BottomFade = () => (
  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
);

const IconTile = ({ icon, className = '' }: { icon: string; className?: string }) => (
  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-white ring-1 ring-stone-200/80 shadow-[0_8px_20px_-8px_rgba(12,35,24,0.3)] ${className}`}>
    <span className="material-symbols-outlined text-[24px] text-foundation-green">{icon}</span>
  </div>
);

/* ---------- 01 · Cohort: progress chart panel between two ghost panels ---------- */
const cohortBars = [
  { label: 'Idea', a: 55, b: 35 },
  { label: 'Validate', a: 80, b: 50 },
  { label: 'Pilot', a: 65, b: 70 },
  { label: 'Scale', a: 45, b: 30 },
];

const CohortVisual = () => (
  <div className="relative flex h-full items-center justify-center">
    <div className="absolute left-0 h-28 w-10 rounded-r-xl bg-stone-100" />
    <div className="absolute right-0 h-28 w-10 rounded-l-xl bg-stone-100" />
    <div className={`${panel} relative w-56 p-3`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-semibold text-foundation-dark">Cohort Progress</span>
        <span className="rounded-md border border-stone-200 px-1.5 py-0.5 text-[9px] text-stone-slate">Stages ▾</span>
      </div>
      <div className="relative flex h-24 items-end justify-around border-b border-stone-100 pb-1">
        <div className="absolute inset-x-0 top-5 border-t border-dashed border-stone-300" />
        {cohortBars.map((bar, i) => (
          <div key={bar.label} className="flex flex-col items-center gap-1">
            <div className="flex h-20 items-end gap-1">
              <motion.div
                className="w-3.5 rounded-t-[4px] bg-gradient-to-t from-foundation-green to-heritage-sage"
                initial={{ height: 0 }}
                whileInView={{ height: `${bar.a}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.15 * i, ease: 'easeOut' }}
              />
              <motion.div
                className="w-3.5 rounded-t-[4px] bg-gradient-to-t from-ochre-gold to-ochre-light"
                initial={{ height: 0 }}
                whileInView={{ height: `${bar.b}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.15 * i + 0.1, ease: 'easeOut' }}
              />
            </div>
            <span className="text-[8px] text-stone-slate">{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ---------- 02 · Funded: cycling notification pill over concentric rings ---------- */
const grants = [
  { logo: '/partners/birac.png', text: 'Seed support via BIRAC' },
  { logo: '/partners/dst.png', text: 'Innovation grant via DST' },
  { logo: '/leadership/nif.png', text: 'Grassroots backing via NIF' },
  { logo: '/partners/msde.png', text: 'Award programme via MSDE' },
];

const GrantLogo = ({ src, className = '' }: { src: string; className?: string }) => (
  <span className={`flex shrink-0 items-center justify-center rounded-xl bg-white p-1.5 ring-1 ring-stone-200 shadow-[0_4px_10px_-4px_rgba(12,35,24,0.25)] ${className}`}>
    <img src={src} alt="" className="max-h-full max-w-full object-contain" />
  </span>
);

const GrantsVisual = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % grants.length), 2600);
    return () => clearInterval(id);
  }, []);
  const g = grants[i];
  const next = grants[(i + 1) % grants.length];
  const after = grants[(i + 2) % grants.length];
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="absolute h-80 w-80 rounded-full border border-stone-200/80" />
      <div className="absolute h-56 w-56 rounded-full border border-stone-200/80" />
      <div className="absolute h-32 w-32 rounded-full border border-stone-200/60" />
      <div className="relative -mt-6 w-[88%] max-w-[18.5rem]">
        {/* Queued notices peek out below the active one */}
        <div className={`${panel} absolute inset-x-6 top-5 flex h-14 items-end px-3 pb-1.5 opacity-70`}>
          <GrantLogo src={after.logo} className="h-4 w-8 rounded-md p-0.5" />
        </div>
        <div className={`${panel} absolute inset-x-3 top-2.5 flex h-14 items-end px-3 pb-1.5`}>
          <GrantLogo src={next.logo} className="h-5 w-9 rounded-md p-0.5" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={g.text}
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative flex h-14 items-center gap-3 rounded-2xl border border-stone-200/80 bg-white px-3 shadow-[0_18px_36px_-16px_rgba(12,35,24,0.3)]"
          >
            <GrantLogo src={g.logo} className="h-10 w-10" />
            <span className="text-sm font-medium text-foundation-dark">{g.text}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ---------- 03 · Training: CAIE certificates with a verified badge ---------- */
const CaieVisual = () => (
  <div className="relative flex h-full items-center justify-center">
    <div
      className="absolute inset-0"
      style={{ backgroundImage: 'repeating-linear-gradient(to right, rgba(12,35,24,0.05) 0 1px, transparent 1px 28px)' }}
    />
    {[-1, 1].map((dir) => (
      <div
        key={dir}
        className={`${panel} absolute h-24 w-24 p-2.5`}
        style={{ transform: `translateX(${dir * 44}px) rotate(${dir * 6}deg)` }}
      >
        <div className="h-5 w-5 rounded bg-stone-200" />
        <div className="mt-2 h-1.5 w-14 rounded bg-stone-100" />
        <div className="mt-1 h-1.5 w-10 rounded bg-stone-100" />
      </div>
    ))}
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 }}
      className="relative flex flex-col items-center gap-1.5"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-green to-foundation-green shadow-[0_10px_24px_-8px_rgba(19,51,36,0.6)]">
        <span className="material-symbols-outlined text-[26px] text-white">verified</span>
      </div>
      <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[9px] font-bold text-foundation-green ring-1 ring-stone-200">CAIE</span>
    </motion.div>
  </div>
);

/* ---------- 04 · Field: venture list panel + field photo panel ---------- */
const fieldRows = [
  { img: '/ventures/bastar.jpg', name: 'Bastar', place: 'Chhattisgarh' },
  { img: '/ventures/sahayatha.jpg', name: 'Sahayatha Healthcare', place: 'Coimbatore' },
  { img: '/ventures/evencargo.jpg', name: 'Even Cargo', place: 'Delhi' },
];

const PanelTitle = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foundation-dark">
    <span className="h-3 w-[3px] rounded-full bg-stone-300" />
    {children}
  </span>
);

const fieldPanel = 'absolute rounded-2xl border border-stone-200/80 bg-white shadow-[0_16px_36px_-18px_rgba(12,35,24,0.28)]';

const FieldVisual = () => (
  <div className="relative h-full w-full">
    {/* Venture list, styled like a directory panel */}
    <div className={`${fieldPanel} left-0 top-0 w-[13.5rem] p-3.5`}>
      <div className="mb-3 flex items-center justify-between">
        <PanelTitle>Field Ventures</PanelTitle>
        <span className="rounded-md border border-stone-200 px-2 py-0.5 text-[9px] font-medium text-foundation-dark">See all</span>
      </div>
      <div className="mb-1 flex gap-3 border-b border-stone-100 text-[9px]">
        <span className="flex items-center gap-1 border-b-2 border-foundation-dark pb-1.5 font-semibold text-foundation-dark">
          Rural <span className="rounded bg-foundation-dark px-1 text-[8px] text-white">3</span>
        </span>
        <span className="flex items-center gap-1 pb-1.5 text-stone-slate">Tribal</span>
        <span className="flex items-center gap-1 pb-1.5 text-stone-slate">Urban</span>
      </div>
      <div className="divide-y divide-stone-100">
        {fieldRows.map((r) => (
          <div key={r.name} className="flex items-center gap-2.5 py-2.5">
            <img src={r.img} alt="" className="h-7 w-7 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-foundation-dark">{r.name}</p>
              <p className="text-[9px] text-stone-slate">{r.place}</p>
            </div>
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-stone-200">
              <span className="material-symbols-outlined text-[13px] text-foundation-dark">location_on</span>
            </span>
          </div>
        ))}
      </div>
    </div>

    {/* Field photo panel; bleeds off the card's right edge like the reference */}
    <div className={`${fieldPanel} left-[14.5rem] top-0 w-[19rem] p-3.5`}>
      <div className="mb-3 flex items-center justify-between">
        <PanelTitle>On the Ground</PanelTitle>
        <div className="flex gap-1">
          <span className="rounded-md border border-stone-200 px-2 py-0.5 text-[9px] font-medium text-foundation-dark">Rural</span>
          <span className="rounded-md border border-stone-200 px-2 py-0.5 text-[9px] text-stone-slate">Difficult areas</span>
        </div>
      </div>
      <div className="relative overflow-hidden rounded-xl">
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{ backgroundImage: 'repeating-linear-gradient(to right, rgba(255,255,255,0.18) 0 1px, transparent 1px 40px)' }}
        />
        <img src="/about-field.jpeg" alt="" className="h-40 w-full object-cover" />
        <span className="absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-md bg-foundation-dark px-2 py-0.5 text-[9px] font-semibold text-white">
          Field work
        </span>
      </div>
    </div>
  </div>
);

/* ---------- 05 · Impact: ring of venture images orbiting the impact badge ---------- */
const ringImages = [
  { src: '/ventures/bastar.jpg', logo: false },
  { src: '/ventures/evencargo-logo.png', logo: true },
  { src: '/ventures/sahayatha.jpg', logo: false },
  { src: '/ventures/sampurnearth-logo.png', logo: true },
  { src: '/ventures/forschmedx.jpg', logo: false },
  { src: '/ventures/xen-logo.png', logo: true },
  { src: '/ventures/evencargo.jpg', logo: false },
  { src: '/ventures/bastar-logo.png', logo: true },
  { src: '/ventures/zahida.jpg', logo: false },
];
const RING_R = 66;

const ImpactVisual = () => (
  <div className="relative flex h-full items-center justify-center">
    <motion.div
      className="absolute h-40 w-40"
      animate={{ rotate: 360 }}
      transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
    >
      {ringImages.map(({ src, logo }, i) => {
        const a = (i / ringImages.length) * Math.PI * 2;
        return (
          <motion.img
            key={src}
            src={src}
            alt=""
            animate={{ rotate: -360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            className={`absolute h-9 w-9 rounded-xl bg-white shadow-md ring-2 ring-white ${logo ? 'object-contain p-1' : 'object-cover'}`}
            style={{ left: `calc(50% + ${Math.cos(a) * RING_R}px - 18px)`, top: `calc(50% + ${Math.sin(a) * RING_R}px - 18px)` }}
          />
        );
      })}
    </motion.div>
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white ring-1 ring-stone-200 shadow-[0_10px_24px_-10px_rgba(12,35,24,0.35)]">
      <span className="material-symbols-outlined text-[28px] text-foundation-green">fact_check</span>
    </div>
  </div>
);

/* ---------- 06 · CSR: fund flow with a travelling dot ---------- */
const csrSteps = [
  { icon: 'corporate_fare', label: 'Corporate CSR funds' },
  { icon: 'gavel', label: 'Section 135 compliance' },
  { icon: 'volunteer_activism', label: 'Social welfare ventures' },
];

const CsrVisual = () => (
  <div className="relative flex h-full w-full items-center justify-center px-4">
    <div className="relative flex w-full max-w-lg items-center justify-between">
      <div className="absolute inset-x-8 top-6 h-px bg-stone-200" />
      <motion.div
        className="absolute top-[21px] h-2 w-2 rounded-full bg-brand-green shadow-[0_0_0_4px_rgba(106,180,62,0.2)]"
        animate={{ left: ['8%', '92%'] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {csrSteps.map((s) => (
        <div key={s.label} className="relative z-10 flex w-28 flex-col items-center gap-2 text-center">
          <IconTile icon={s.icon} />
          <span className="text-[10px] font-semibold leading-tight text-foundation-dark">{s.label}</span>
        </div>
      ))}
    </div>
  </div>
);

/* ---------- Card shells ---------- */
type Area = { num: string; tag: string; title: string; desc: string };

const cardShell =
  'group relative overflow-hidden rounded-[20px] border border-stone-200/70 bg-white shadow-[0_1px_2px_rgba(12,35,24,0.04)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(12,35,24,0.25)]';

const CardText = ({ area }: { area: Area }) => (
  <>
    <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-green">
      {area.num} · {area.tag}
    </p>
    <h3 className="font-serif text-xl font-bold text-foundation-dark">{area.title}</h3>
    <p className="mt-1.5 font-sans text-xs leading-relaxed text-stone-slate sm:text-sm">{area.desc}</p>
  </>
);

const Reveal = ({ children, className, delay = 0 }: { children: ReactNode; className: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
);

const VisualCard = ({ area, visual, delay }: { area: Area; visual: ReactNode; delay: number }) => (
  <Reveal delay={delay} className={`${cardShell} flex flex-col`}>
    <div className="relative h-48 overflow-hidden">
      {visual}
      <BottomFade />
    </div>
    <div className="px-6 pb-6 pt-2">
      <CardText area={area} />
    </div>
  </Reveal>
);

const WideCard = ({
  area,
  icon,
  visual,
  className,
  delay,
}: {
  area: Area;
  icon: string;
  visual: ReactNode;
  className: string;
  delay: number;
}) => (
  <Reveal delay={delay} className={`${cardShell} flex flex-col md:min-h-[17rem] md:flex-row ${className}`}>
    <div className="flex flex-col justify-between gap-8 p-6 md:w-[42%] md:shrink-0">
      <IconTile icon={icon} />
      <div>
        <CardText area={area} />
      </div>
    </div>
    <div className="relative h-56 flex-1 overflow-hidden md:h-auto">
      <div className="absolute inset-0 pl-2 pt-8">{visual}</div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/80 to-transparent" />
    </div>
  </Reveal>
);

const areas: Area[] = [
  {
    num: '01',
    tag: 'Cohort Incubation',
    title: 'Self-Designed Incubation Programmes',
    desc: 'Incubation programmes designed in-house for early-stage social founders, with mentorship from TISS faculty.',
  },
  {
    num: '02',
    tag: 'Philanthropic Grants',
    title: 'External Funded Incubation Support',
    desc: 'Support for ventures backed by external grants and seed funding from government and philanthropic sources.',
  },
  {
    num: '03',
    tag: 'CAIE Accredited',
    title: 'Entrepreneurship Training',
    desc: 'Training and capacity building for social entrepreneurs, including certificate (CAIE) learning modules.',
  },
  {
    num: '04',
    tag: 'Field Assignments',
    title: 'Field-Based Assignments',
    desc: 'Field work in rural and difficult areas, so founders build solutions with the communities they serve.',
  },
  {
    num: '05',
    tag: 'SROI Impact Audits',
    title: 'Impact Assessment',
    desc: "Assessment of each venture's impact, including Social Return on Investment (SROI) and Theory of Change review.",
  },
  {
    num: '06',
    tag: 'Statutory CSR Compacts',
    title: 'CSR & Sponsored Projects',
    desc: 'CSR-linked work that channels corporate Section 135 CSR funds into social welfare ventures.',
  },
];

const SupportAreas = () => (
  <section className="w-full border-b border-subtle-border bg-parchment py-20" id="programs">
    <div className="mx-auto max-w-7xl px-6 lg:px-12">
      <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-green"></span>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">What We Offer</span>
        </div>
        <h2 className="font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">
          <BlurWords text="Six Areas of Incubation Support" />
        </h2>
        <p className="mt-3 max-w-xl font-sans text-sm text-stone-slate sm:text-base">
          The ways rural and social entrepreneurs work with TISS Incube Foundation to build and grow their ventures.
        </p>
        <a
          className="mt-5 inline-flex items-center gap-2 border-b-2 border-foundation-green pb-0.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:text-brand-green"
          href={APPLY_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span>Apply for Incubation</span>
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </a>
      </div>

      <div className="grid grid-flow-dense grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <VisualCard area={areas[0]} visual={<CohortVisual />} delay={0} />
        <VisualCard area={areas[1]} visual={<GrantsVisual />} delay={0.08} />
        <VisualCard area={areas[2]} visual={<CaieVisual />} delay={0.16} />
        <WideCard area={areas[3]} icon="travel_explore" visual={<FieldVisual />} className="md:col-span-2" delay={0} />
        <VisualCard area={areas[4]} visual={<ImpactVisual />} delay={0.08} />
        <WideCard area={areas[5]} icon="volunteer_activism" visual={<CsrVisual />} className="md:col-span-2 lg:col-span-3" delay={0} />
      </div>
    </div>
  </section>
);

export default SupportAreas;
