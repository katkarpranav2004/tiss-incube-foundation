import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * The Azisly.ai card in the "Values We Create" grid. Same white-card language as the other
 * five (hairline border, soft shadow, mock-UI panels), but full width, with a slow
 * green-gold sheen, a live "new partnership" pill and a three-panel visual so it reads as
 * the focus of the grid.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

const panel =
  'absolute rounded-2xl border border-stone-200/80 bg-white shadow-[0_16px_36px_-18px_rgba(12,35,24,0.28)]';

const PanelTitle = ({ children }: { children: string }) => (
  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foundation-dark">
    <span className="h-3 w-[3px] rounded-full bg-brand-green" />
    {children}
  </span>
);

// What the partnership is about — the notices cycle through the same way as the grants card.
const NOTICES = [
  { icon: 'smart_toy', text: 'AI-enabled learning' },
  { icon: 'rocket_launch', text: 'Entrepreneurship course online' },
  { icon: 'school', text: 'A new step for TIF Gurukul' },
  { icon: 'location_on', text: 'Gurugram, Haryana · 2025' },
];

const STAGES = ['Idea', 'Validate', 'Pilot', 'Scale'];

const Visual = () => {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % NOTICES.length), 2800);
    return () => window.clearInterval(id);
  }, [reduce]);

  const notice = NOTICES[i];

  return (
    <div className="relative h-full w-full">
      {/* Photo panel */}
      <div className={`${panel} left-0 top-0 w-[17rem] p-3.5`}>
        <div className="mb-3 flex items-center justify-between">
          <PanelTitle>MoU Signing</PanelTitle>
          <span className="rounded-md border border-stone-200 px-2 py-0.5 text-[9px] font-medium text-foundation-dark">2025</span>
        </div>
        <div className="relative overflow-hidden rounded-xl">
          <img
            src="/partnerships/azisly-mou-signing.png"
            alt="TIF and Azisly.ai signing the MoU"
            loading="lazy"
            className="h-36 w-full object-cover object-center"
          />
          <span className="absolute left-1/2 top-3 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-foundation-dark px-2 py-0.5 text-[9px] font-semibold text-white">
            TIF × Azisly.ai
          </span>
        </div>
      </div>

      {/* Learning path panel — bars fill in like the cohort chart */}
      <div className={`${panel} left-[18rem] top-0 w-[14.5rem] p-3.5`}>
        <div className="mb-3 flex items-center justify-between">
          <PanelTitle>AI Learning Path</PanelTitle>
          <span className="rounded-md border border-stone-200 px-1.5 py-0.5 text-[9px] text-stone-slate">Online ▾</span>
        </div>
        <div className="space-y-2.5">
          {STAGES.map((stage, n) => (
            <div key={stage} className="flex items-center gap-2.5">
              <span className="w-12 text-[9px] text-stone-slate">{stage}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-heritage-sage to-brand-green"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${[88, 72, 56, 38][n]}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.2 + 0.15 * n, ease: 'easeOut' }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[9px] text-stone-slate">
          <span className="material-symbols-outlined text-[13px] text-brand-green">auto_awesome</span>
          Entrepreneurship, with applied AI
        </p>
      </div>

      {/* Cycling notice, like the grants card */}
      <div className="absolute left-[7rem] top-[11.75rem] w-[19rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={notice.text}
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex h-12 items-center gap-3 rounded-2xl border border-stone-200/80 bg-white px-3 shadow-[0_18px_36px_-16px_rgba(12,35,24,0.3)]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-foundation-green/10">
              <span className="material-symbols-outlined text-[18px] text-foundation-green">{notice.icon}</span>
            </span>
            <span className="text-sm font-medium text-foundation-dark">{notice.text}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const AzislyFeature = () => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="group relative flex flex-col overflow-hidden rounded-[20px] border border-brand-green/40 bg-white shadow-[0_18px_44px_-22px_rgba(19,51,36,0.35)] md:min-h-[19rem] md:flex-row md:col-span-2 lg:col-span-3"
    >
      <style>{`
        @keyframes azf-sheen { 0% { transform: translateX(-120%) skewX(-14deg); } 55%, 100% { transform: translateX(420%) skewX(-14deg); } }
        @keyframes azf-ping { 0% { transform: scale(1); opacity: .6; } 80%, 100% { transform: scale(2.6); opacity: 0; } }
        .azf-sheen { animation: azf-sheen 7s ease-in-out infinite; }
        .azf-ping { animation: azf-ping 2s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .azf-sheen, .azf-ping { animation: none; } }
      `}</style>

      {/* Soft green wash + slow sheen, the only things that set this card apart from its neighbours */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(106,180,62,0.12),transparent_55%)]" aria-hidden="true" />
      {!reduce && (
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/5" aria-hidden="true">
          <div className="azf-sheen h-full w-full bg-gradient-to-r from-transparent via-brand-green/10 to-transparent" />
        </div>
      )}

      <div className="relative flex flex-col justify-between gap-8 p-6 md:w-[44%] md:shrink-0 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white ring-1 ring-stone-200/80 shadow-[0_8px_20px_-8px_rgba(12,35,24,0.3)]">
            <img src="/logo.png" alt="TISS Incube Foundation" className="h-7 w-auto object-contain" />
          </div>
          <span className="font-mono text-sm text-stone-slate" aria-hidden="true">×</span>
          <div className="flex h-12 items-center rounded-xl bg-foundation-green px-4 shadow-[0_8px_20px_-8px_rgba(12,35,24,0.4)]">
            <span className="font-serif text-lg font-bold text-warm-ivory">
              Azisly<span className="text-brand-green">.ai</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-green/40 bg-brand-green/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-foundation-green">
            <span className="relative flex h-2 w-2">
              <span className="azf-ping absolute inline-flex h-full w-full rounded-full bg-brand-green" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-green" />
            </span>
            New partnership
          </span>
        </div>

        <div>
          <h3 className="font-serif text-2xl font-bold leading-tight text-foundation-dark sm:text-[1.7rem]">
            Revolutionising Entrepreneurs and Education
          </h3>
          <p className="mt-2 font-sans text-xs leading-relaxed text-stone-slate sm:text-sm">
            TIF has signed an MoU with Azisly.ai to launch an online course on entrepreneurship and the applied use of AI for
            young graduates and professionals, pairing TIF&rsquo;s decade of grassroots experience with Azisly.ai&rsquo;s AI-enabled,
            industry-relevant approach to learning and employability.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to="/partnerships"
              className="inline-flex items-center gap-2 border-b-2 border-foundation-green pb-0.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:text-brand-green"
            >
              See the partnership
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 border-b-2 border-transparent pb-0.5 font-mono text-xs font-bold uppercase tracking-wider text-stone-slate transition-colors hover:border-brand-green hover:text-foundation-green"
            >
              Explore the AI course
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="relative h-72 flex-1 overflow-hidden md:h-auto">
        <div className="absolute inset-0 pl-2 pt-8 md:pl-0 md:pt-9">
          <Visual />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent" />
      </div>
    </motion.div>
  );
};

export default AzislyFeature;
