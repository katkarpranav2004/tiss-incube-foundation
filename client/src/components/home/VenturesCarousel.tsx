import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import BlurWords from './BlurWords';
import { INCUBATEE_STORIES } from '../../data/incubatees';

type Venture = { name: string; sub: string; href: string; logo?: string };

// Logos we have on disk, keyed by incubatee slug.
const LOGOS: Record<string, string> = {
  'even-cargo': '/ventures/evencargo-logo.png',
  'sampurn-earth-environment-solutions-pvt-ltd': '/ventures/sampurnearth-logo.png',
};

const subtitle = (sector?: string, location?: string) => [sector, location].filter(Boolean).join(' · ');

// Every incubatee, plus the featured ventures that only have story pages.
const ventures: Venture[] = [
  { name: 'Unexplored Bastar', sub: 'Sustainable Tourism · Bastar, Chhattisgarh', href: '/events/story/unexplored-bastar', logo: '/ventures/bastar-logo.png' },
  ...INCUBATEE_STORIES.map((v) => ({
    name: v.name,
    sub: subtitle(v.sector, v.location),
    href: `/incubatees/${v.slug}`,
    logo: LOGOS[v.slug],
  })),
  { name: 'XEN Farms', sub: 'AgriTech · Rural India', href: '/events/story/xen-farms', logo: '/ventures/xen-logo.png' },
];

const MONO_TINTS = ['text-foundation-green', 'text-ochre-gold', 'text-brand-green', 'text-heritage-sage'];

const initials = (name: string) =>
  name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-zÀ-ÿ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

// Tiles ride the rim of a large wheel below the stage: the active tile sits
// upright at the top, neighbours drop lower and tilt outward.
const useGeometry = () => {
  const get = () =>
    typeof window !== 'undefined' && window.innerWidth < 640
      ? { tile: 104, radius: 520, step: 14 }
      : { tile: 156, radius: 780, step: 13.5 };
  const [g, setG] = useState(get);
  useEffect(() => {
    const onResize = () => setG(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return g;
};

const VISIBLE = 3; // tiles beyond this offset are hidden
const INTERVAL_MS = 2000;

const Tile = ({ venture, index }: { venture: Venture; index: number }) => (
  <div className="flex h-full w-full items-center justify-center rounded-[24px] bg-stone-100/90 ring-1 ring-stone-200/60">
    {venture.logo ? (
      <img src={venture.logo} alt={venture.name} draggable={false} className="max-h-[48%] max-w-[62%] object-contain" />
    ) : (
      <span className={`font-serif text-4xl font-bold tracking-tight sm:text-5xl ${MONO_TINTS[index % MONO_TINTS.length]}`}>
        {initials(venture.name)}
      </span>
    )}
  </div>
);

const VenturesCarousel = () => {
  const { tile, radius, step } = useGeometry();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = ventures.length;

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % n), INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused, n]);

  const current = ventures[active];

  return (
    <section className="w-full border-b border-subtle-border bg-parchment px-4 py-16 sm:px-6 lg:px-12" id="portfolio">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-stone-200/80 bg-white px-6 pb-12 pt-12 shadow-[0_1px_2px_rgba(12,35,24,0.04)]">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white ring-1 ring-stone-200/80 shadow-[0_8px_20px_-8px_rgba(12,35,24,0.3)]"
          >
            <span className="material-symbols-outlined text-[24px] text-foundation-green">rocket_launch</span>
          </motion.div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green"></span>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">Our Portfolio</span>
          </div>
          <h2 className="font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">
            <BlurWords text="Ventures We Support" />
          </h2>
        </div>

        {/* Arc carousel */}
        <div
          className="relative mx-auto mt-10"
          style={{ height: tile + 120 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {ventures.map((v, i) => {
            let k = (((i - active) % n) + n) % n;
            if (k > n / 2) k -= n;
            const hidden = Math.abs(k) > VISIBLE;
            const kk = Math.max(-VISIBLE - 1, Math.min(VISIBLE + 1, k));
            const rad = (kk * step * Math.PI) / 180;
            const opacity = hidden ? 0 : Math.max(0, Math.min(1, 1 - (Math.abs(k) - 1) * 0.55));
            return (
              <motion.div
                key={v.name}
                className="absolute left-1/2 top-0"
                style={{ width: tile, height: tile, marginLeft: -tile / 2, zIndex: 10 - Math.abs(kk) }}
                initial={false}
                animate={{
                  x: radius * Math.sin(rad),
                  y: radius * (1 - Math.cos(rad)),
                  rotate: kk * step,
                  opacity,
                }}
                transition={hidden ? { duration: 0 } : { duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
              >
                <Link
                  to={v.href}
                  tabIndex={k === 0 ? 0 : -1}
                  aria-hidden={k !== 0}
                  className="block h-full w-full"
                  onClick={(e) => {
                    if (k !== 0) {
                      e.preventDefault();
                      setActive(i);
                    }
                  }}
                >
                  <Tile venture={v} index={i} />
                </Link>
              </motion.div>
            );
          })}

          {/* Active venture label, crossfades with a blur */}
          <div className="absolute inset-x-0 flex justify-center" style={{ top: tile + 22 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, filter: 'blur(6px)', y: 4 }}
                animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                exit={{ opacity: 0, filter: 'blur(6px)', y: -4 }}
                transition={{ duration: 0.35 }}
                className="max-w-[16rem] text-center sm:max-w-xs"
              >
                <p className="font-serif text-xl font-bold text-foundation-dark">{current.name}</p>
                {current.sub && <p className="mt-1 text-xs text-stone-slate sm:text-sm">{current.sub}</p>}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-2 flex justify-center">
          <Link
            className="inline-flex items-center gap-2 border-b-2 border-foundation-green pb-0.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:text-brand-green"
            to="/incubatees"
          >
            <span>View all incubatees</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default VenturesCarousel;
