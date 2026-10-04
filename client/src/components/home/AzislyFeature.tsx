import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

const MARQUEE_PHRASE = 'TIF × Azisly.ai · AI-enabled entrepreneurship education ·';
const MARQUEE_REPEATS = [0, 1, 2, 3, 4, 5];

type Chip = {
  icon: string;
  label: string;
  position: string;
  duration: string;
  delay: string;
};

// Positions are literal class strings so Tailwind can see them.
const chips: Chip[] = [
  { icon: 'smart_toy', label: 'AI-enabled learning', position: 'left-0 top-1 sm:-left-3', duration: '7s', delay: '0s' },
  { icon: 'rocket_launch', label: 'Entrepreneurship', position: 'right-0 top-12 sm:-right-3', duration: '8.5s', delay: '-2.5s' },
  { icon: 'school', label: 'TIF Gurukul', position: 'left-2 bottom-24 sm:-left-5', duration: '9s', delay: '-4s' },
  { icon: 'location_on', label: 'Gurugram · 2025', position: 'right-2 bottom-3 sm:-right-2', duration: '7.5s', delay: '-1.2s' },
];

const AzislyFeature = () => {
  const reduce = useReducedMotion();
  const animated = !reduce;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-[20px] bg-foundation-dark p-px shadow-[0_36px_80px_-34px_rgba(12,35,24,0.85)] md:col-span-2 lg:col-span-3"
    >
      <style>{`
        @keyframes azf-spin {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes azf-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes azf-float {
          0%, 100% { transform: translate3d(0, 0, 0); }
          33% { transform: translate3d(5px, -9px, 0); }
          66% { transform: translate3d(-5px, -3px, 0); }
        }
        @keyframes azf-ping {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(2.8); opacity: 0; }
        }
        .azf-sweep { animation: azf-spin 16s linear infinite; will-change: transform; }
        .azf-marquee { animation: azf-marquee 48s linear infinite; will-change: transform; }
        .azf-float { animation: azf-float var(--azf-d, 8s) ease-in-out infinite; animation-delay: var(--azf-delay, 0s); will-change: transform; }
        .azf-ping { animation: azf-ping 2.4s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .azf-sweep, .azf-marquee, .azf-float, .azf-ping { animation: none; }
        }
      `}</style>

      {/* Border sweep: a large rotating conic gradient clipped to the 1px gap */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 ${animated ? 'azf-sweep' : ''}`}
        style={{
          width: 'max(170%, 1200px)',
          aspectRatio: '1 / 1',
          transform: 'translate(-50%, -50%)',
          background:
            'conic-gradient(from 0deg, transparent 0deg, rgba(106,180,62,0.85) 50deg, rgba(197,155,39,1) 95deg, rgba(233,210,139,0.9) 120deg, transparent 170deg, transparent 230deg, rgba(197,155,39,0.7) 290deg, rgba(106,180,62,0.6) 320deg, transparent 360deg)',
        }}
      />

      <div className="relative flex flex-col overflow-hidden rounded-[19px] bg-foundation-dark">
        {/* Background texture and glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: 'radial-gradient(rgba(233,210,139,0.16) 1px, transparent 1.2px)',
            backgroundSize: '22px 22px',
            maskImage: 'radial-gradient(ellipse at 70% 40%, #000 0%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 70% 40%, #000 0%, transparent 75%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-[34rem] w-[34rem] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(197,155,39,0.2) 0%, transparent 65%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-24 h-[30rem] w-[30rem] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(106,180,62,0.16) 0%, transparent 65%)' }}
        />

        <div className="relative grid items-center gap-12 px-6 pb-12 pt-10 sm:px-10 sm:pt-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:px-14 lg:pb-16 lg:pt-14">
          {/* Left: story */}
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-ochre-gold/40 bg-foundation-green px-3.5 py-1.5">
              <span className="relative flex h-2 w-2">
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full bg-brand-green ${animated ? 'azf-ping' : ''}`}
                />
                <span className="relative h-2 w-2 rounded-full bg-brand-green" />
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ochre-light">
                New Partnership
              </span>
            </div>

            {/* TIF x Azisly.ai lockup */}
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="flex h-11 items-center rounded-xl bg-warm-ivory px-3 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)]">
                <img src="/logo.png" alt="TISS Incube Foundation" className="h-7 w-auto object-contain" />
              </span>
              <span aria-hidden="true" className="font-serif text-2xl text-ochre-gold">
                ×
              </span>
              <span className="flex h-11 items-baseline gap-0.5 rounded-xl border border-warm-ivory/15 bg-foundation-green px-4 pt-1.5 font-serif text-2xl font-bold leading-none tracking-tight text-warm-ivory">
                Azisly
                <span className="text-brand-green">.ai</span>
              </span>
            </div>

            <h3 className="mt-7 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-warm-ivory sm:text-5xl lg:text-[3.4rem]">
              Revolutionising{' '}
              <span className="italic text-ochre-light">Entrepreneurs</span> and Education
            </h3>

            <p className="mt-6 max-w-xl font-sans text-sm leading-relaxed text-warm-ivory/75 sm:text-base">
              TIF has signed an MoU with Azisly.ai to launch an online course on entrepreneurship and the applied use of AI
              for young graduates and professionals. It pairs TIF&rsquo;s decade of grassroots experience, with 400+
              enterprises trained and mentored, with Azisly.ai&rsquo;s AI-enabled, industry-relevant approach to learning and
              employability.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/partnerships"
                className="group/cta inline-flex items-center gap-2 rounded-full bg-ochre-gold px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-foundation-dark transition-colors hover:bg-ochre-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-light"
              >
                <span>See the partnership</span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover/cta:translate-x-1"
                >
                  arrow_forward
                </span>
              </Link>
              <Link
                to="/courses"
                className="group/cta2 inline-flex items-center gap-2 rounded-full border border-warm-ivory/30 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-colors hover:border-ochre-light hover:text-ochre-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-light"
              >
                <span>Explore the AI course</span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[16px] transition-transform duration-300 group-hover/cta2:translate-x-1"
                >
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>

          {/* Right: MoU photo with floating chips */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, delay: 0.15, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-md px-2 py-10 sm:px-6 lg:max-w-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-[28px] border border-ochre-gold/25"
              style={{ transform: 'rotate(-3deg)' }}
            />
            <figure className="relative" style={{ transform: 'rotate(2deg)' }}>
              <div className="rounded-[22px] bg-foundation-green p-1.5 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.8)] ring-2 ring-ochre-gold/70">
                <img
                  src="/partnerships/azisly-mou-signing.png"
                  alt="Representatives of TISS Incube Foundation and Azisly.ai at the MoU signing in Gurugram"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-3 text-center font-mono text-[10px] font-bold uppercase tracking-widest text-ochre-light/80">
                MoU signing · Gurugram, Haryana · 2025
              </figcaption>
            </figure>

            {/* Course cover tab */}
            <div
              className="absolute -bottom-1 right-5 hidden w-24 sm:block"
              style={{ transform: 'rotate(-5deg)' }}
            >
              <div className="rounded-xl bg-warm-ivory p-1 shadow-[0_16px_30px_-12px_rgba(0,0,0,0.7)] ring-1 ring-ochre-gold/60">
                <img
                  src="/courses/ai-entrepreneurship/cover.webp"
                  alt="Cover of the AI-Driven Entrepreneurship and Innovation course"
                  className="aspect-[4/5] w-full rounded-lg object-cover"
                  loading="lazy"
                />
              </div>
              <span className="mt-1.5 block text-center font-mono text-[8px] font-bold uppercase tracking-widest text-warm-ivory/70">
                Online course
              </span>
            </div>

            {chips.map((chip) => (
              <div key={chip.label} className={`absolute z-10 ${chip.position}`}>
                <span
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-ochre-gold/50 bg-warm-ivory py-1.5 pl-1.5 pr-3.5 shadow-[0_12px_24px_-10px_rgba(0,0,0,0.65)] ${animated ? 'azf-float' : ''}`}
                  style={{ ['--azf-d' as string]: chip.duration, ['--azf-delay' as string]: chip.delay }}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-foundation-green">
                    <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-ochre-light">
                      {chip.icon}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-foundation-dark">
                    {chip.label}
                  </span>
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Marquee strip */}
        <div aria-hidden="true" className="relative overflow-hidden border-t border-ochre-gold/20 bg-black/25 py-2.5">
          <div className={`flex w-max whitespace-nowrap ${animated ? 'azf-marquee' : ''}`}>
            {[0, 1].map((half) => (
              <div key={half} className="flex shrink-0">
                {MARQUEE_REPEATS.map((n) => (
                  <span
                    key={n}
                    className="px-4 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ochre-light/80"
                  >
                    {MARQUEE_PHRASE}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AzislyFeature;
