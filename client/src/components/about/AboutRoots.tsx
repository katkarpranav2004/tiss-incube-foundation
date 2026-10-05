import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Cpu, HeartHandshake, Network, TrendingUp, Users } from 'lucide-react';

/**
 * "Roots to Canopy" variant of the homepage "About the Foundation" section.
 * A fine green-to-gold stem draws down the left edge of the content; the heading,
 * the paragraphs and each feature box hang off it via short branches that end in
 * a small leaf. The photo sits in a leaf-shaped frame on the right (below the text
 * on mobile). Only transform/opacity and SVG-free CSS transforms are animated.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

const PILLARS = [
  { icon: HeartHandshake, word: 'Society', line: 'Rural and social entrepreneurs, with a focus on rural and difficult areas.' },
  { icon: Cpu, word: 'Technology', line: 'Technology in service of society: AI-enabled entrepreneurship education, together with Azisly.ai.' },
  { icon: TrendingUp, word: 'Impact', line: '400+ enterprises supported, with societal value creation at the centre of impact assessment.' },
] as const;

const EMPOWERING_LINES = [
  'Every idea deserves a chance to grow.',
  'Where grassroots grit meets global ambition.',
  'Building ventures that lift whole communities.',
];
const VIEWPORT = { once: true, amount: 0.3 } as const;

const DOT_GRID = {
  backgroundImage: 'radial-gradient(rgba(19,51,36,0.09) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
} as const;

const STEM_GRADIENT = {
  background: 'linear-gradient(180deg, #6ab43e 0%, #2D5A43 42%, #C59B27 100%)',
} as const;

const BRANCH_GRADIENT = {
  background: 'linear-gradient(90deg, #C59B27 0%, #2D5A43 100%)',
} as const;

const LEAF_PATH = 'M0 0 C 8 -13 30 -13 38 0 C 30 13 8 13 0 0 Z';
const LEAF_FILLS = ['#6ab43e', '#2D5A43', '#245037'] as const;

/** Leaf-shaped silhouette: two sharp corners, two big curves. */
const LEAF_FRAME = 'rounded-[0_70%_0_70%]';

function LeafIcon({ fill, className = '' }: { fill: string; className?: string }) {
  return (
    <svg
      viewBox="-1 -14 40 28"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={LEAF_PATH} fill={fill} fillOpacity="0.95" />
      <path d="M2 0 C 12 0 24 0 34 0" stroke="#FDFBF7" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Short connector from the stem to an item: gold bead, line, then a leaf that pops in. */
function Branch({ delay, fill, topClass }: { delay: number; fill: string; topClass: string }) {
  return (
    <span
      className={`pointer-events-none absolute right-full flex h-4 w-8 items-center sm:w-14 ${topClass}`}
      aria-hidden="true"
    >
      <span className="absolute -left-[3px] top-1/2 -mt-[3.5px] block h-[7px] w-[7px]">
        <motion.span
          className="block h-full w-full rounded-full bg-ochre-gold ring-2 ring-warm-ivory"
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.4, delay, ease: EASE }}
        />
      </span>
      <motion.span
        className="block h-px flex-1 origin-left"
        style={BRANCH_GRADIENT}
        initial={{ opacity: 0, scaleX: 0 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.5, delay: delay + 0.1, ease: EASE }}
      />
      <motion.span
        className="-ml-0.5 block h-3.5 w-5 shrink-0 origin-left"
        initial={{ opacity: 0, scale: 0.2 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.5, delay: delay + 0.45, ease: EASE }}
      >
        <LeafIcon fill={fill} className="h-full w-full" />
      </motion.span>
    </span>
  );
}

function Item({
  children,
  delay,
  fill,
  topClass,
  className = '',
}: {
  children: ReactNode;
  delay: number;
  fill: string;
  topClass: string;
  className?: string;
}) {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      <Branch delay={delay} fill={fill} topClass={topClass} />
      {children}
    </motion.div>
  );
}

const AboutRoots = () => {
  return (
    <section id="about" className="relative w-full overflow-hidden border-b border-subtle-border bg-warm-ivory py-16 lg:py-24">
      <style>{`
        @keyframes about-roots-sway {
          0%, 100% { transform: rotate(-4deg); }
          50% { transform: rotate(4deg); }
        }
        .about-roots-sway {
          transform-origin: 0% 100%;
          animation: about-roots-sway 7s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .about-roots-sway { animation: none; }
        }
      `}</style>

      {/* Ground: dot grid + soft green/gold glows */}
      <div className="pointer-events-none absolute inset-0" style={DOT_GRID} aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-32 top-24 h-[420px] w-[420px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(106,180,62,0.16) 0%, rgba(106,180,62,0) 65%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(197,155,39,0.16) 0%, rgba(197,155,39,0) 65%)' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        {/* Top strip */}
        <div className="mb-12 flex flex-col gap-2 border-b border-subtle-border pb-4 sm:flex-row sm:items-center sm:justify-between lg:mb-16">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green"></span>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">About the Foundation</span>
          </div>
          <span className="font-mono text-xs uppercase tracking-wider text-stone-slate">Non-Profit Company • Established 2021</span>
        </div>

        <div className="relative grid grid-cols-1 items-start gap-x-16 gap-y-12 pl-10 sm:pl-16 lg:grid-cols-12">
          {/* The stem */}
          <div className="pointer-events-none absolute bottom-0 left-2 top-0 w-[1.5px]" aria-hidden="true">
            <motion.div
              className="h-full w-full origin-top"
              style={STEM_GRADIENT}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 1.2, ease: EASE }}
            />
            <motion.span
              className="absolute -left-[3px] -top-1 block h-2 w-2 rounded-full bg-brand-green ring-2 ring-warm-ivory"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.4, ease: EASE }}
            />
            <motion.span
              className="absolute -bottom-1 -left-[3px] block h-2 w-2 rounded-full bg-ochre-gold ring-2 ring-warm-ivory"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.4, delay: 1.1, ease: EASE }}
            />
          </div>

          {/* Text column */}
          <div className="flex flex-col gap-9 lg:col-span-7">
            <Item delay={0.1} fill={LEAF_FILLS[0]} topClass="top-3 lg:top-5">
              <h2 className="font-serif text-3xl font-bold leading-[1.15] tracking-tight text-foundation-dark sm:text-4xl lg:text-5xl">
                Society. Technology.{' '}
                <span className="silk-accent italic">Impact</span>
              </h2>
            </Item>

            <Item delay={0.2} fill={LEAF_FILLS[1]} topClass="top-1.5" className="flex flex-col gap-4">
              <p className="font-sans text-sm leading-relaxed text-stone-slate sm:text-base">
                Mentor a founder, invest in a venture, partner on a programme, or bring your idea to the TISS Incube Foundation.
              </p>
            </Item>

            <div className="flex flex-col gap-5">
              <Item delay={0.3} fill={LEAF_FILLS[2]} topClass="top-8">
                <div className="flex items-start gap-4 rounded-2xl border border-subtle-border bg-parchment p-5 shadow-card">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 text-[#85650F]">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green">Expert Mentorship</h3>
                    <p className="font-sans text-xs leading-relaxed text-stone-slate">
                      Founders get guidance from experienced mentors and a supportive startup community.
                    </p>
                  </div>
                </div>
              </Item>

              <Item delay={0.4} fill={LEAF_FILLS[0]} topClass="top-8">
                <div className="flex items-start gap-4 rounded-2xl border border-subtle-border bg-parchment p-5 shadow-card">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 text-[#85650F]">
                    <Network className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green">Networks &amp; Resources</h3>
                    <p className="font-sans text-xs leading-relaxed text-stone-slate">
                      Access to industry leaders, investors, and the resources needed to grow a venture.
                    </p>
                  </div>
                </div>
              </Item>
            </div>
          </div>

          {/* Photo column */}
          <motion.div
            className="relative lg:col-span-5 lg:mt-6"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          >
            <div className="relative">
              {/* Gold hairline outline, offset behind the frame */}
              <div
                className={`pointer-events-none absolute inset-0 translate-x-3 translate-y-3 border border-ochre-gold/60 ${LEAF_FRAME}`}
                aria-hidden="true"
              />
              <div className={`relative aspect-[5/4] overflow-hidden bg-warm-sand ${LEAF_FRAME}`}>
                <img
                  src="/about-field.jpeg"
                  alt="Grassroots social workers in open field dialogue"
                  width={1024}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              {/* Caption pill, resting on the flat bottom edge */}
              <div className="absolute bottom-0 right-6 z-10 translate-y-1/2 rounded-full border border-white/20 bg-foundation-dark/90 px-3 py-1 font-mono text-[10px] tracking-wider text-warm-ivory">
                Field Work in Rural Areas
              </div>
              {/* Sprig on the sharp top-left corner */}
              <span className="pointer-events-none absolute -left-2 -top-5 block h-6 w-10" aria-hidden="true">
                <span className="about-roots-sway block h-full w-full">
                  <LeafIcon fill="#6ab43e" className="h-full w-full" />
                </span>
              </span>
            </div>

          </motion.div>

          {/* Pillars and the closing lines share one row so their tops and bottoms line up */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:col-span-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
                <Item delay={0.5} fill={LEAF_FILLS[1]} topClass="top-1/2" className="h-full">
                  <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-3">
                    {PILLARS.map(({ icon: Icon, word, line }, i) => (
                      <motion.div
                        key={word}
                        className="group relative overflow-hidden rounded-2xl border border-subtle-border bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-[0_18px_40px_-20px_rgba(12,35,24,0.3)]"
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={VIEWPORT}
                        transition={{ duration: 0.6, delay: 0.55 + 0.12 * i, ease: EASE }}
                      >
                        <span
                          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand-green via-ochre-gold to-brand-green transition-transform duration-700 ease-out group-hover:scale-x-100"
                          aria-hidden="true"
                        />
                        <span className="flex items-center justify-between">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foundation-green text-warm-ivory">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-[10px] font-bold tracking-widest text-ochre-gold" aria-hidden="true">
                            0{i + 1}
                          </span>
                        </span>
                        <h3 className="mt-4 font-serif text-xl font-bold text-foundation-dark">{word}</h3>
                        <p className="mt-1.5 font-sans text-xs leading-relaxed text-stone-slate">{line}</p>
                      </motion.div>
                    ))}
                  </div>
                </Item>

            </div>
            <div className="lg:col-span-5">
                <div className="relative h-full overflow-hidden rounded-2xl bg-foundation-dark p-6 text-warm-ivory shadow-card sm:p-7">
                  <span className="pointer-events-none absolute -right-3 -top-6 select-none font-serif text-[7rem] leading-none text-ochre-gold/20" aria-hidden="true">
                    &rdquo;
                  </span>
                  <ul className="relative space-y-3">
                    {EMPOWERING_LINES.map((line, i) => (
                      <motion.li
                        key={line}
                        className="flex items-start gap-3 font-serif text-lg leading-snug sm:text-xl"
                        initial={{ opacity: 0, x: 14 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 0.6, delay: 0.15 * i, ease: EASE }}
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ochre-gold" aria-hidden="true" />
                        <span>{line}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutRoots;
