import { memo, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin, Search, X } from 'lucide-react';
import { INCUBATEE_STORIES, type IncubateeStoryData } from '../../data/incubatees';

/**
 * "Living Wall" concept for the Incubatees page: a dense mosaic of venture tiles in
 * three sizes, tinted by sector family. Chips and search re-flow the wall with
 * framer-motion layout animations (transform/opacity only). Hovering or focusing a
 * tile lifts it and slides a short story excerpt up from the bottom edge.
 */

/* ------------------------------------------------------------------ */
/* Sector families                                                     */
/* ------------------------------------------------------------------ */

type FamilyId = 'agri' | 'health' | 'youth' | 'env' | 'craft' | 'culture';

interface FamilyStyle {
  label: string;
  tile: string; // background + border of the tile
  ink: string; // micro-label colour on the tile
  dot: string; // colour dot on chips
}

const FAMILIES: Record<FamilyId, FamilyStyle> = {
  agri: {
    label: 'Agriculture & Farming',
    tile: 'bg-[#E3EAD2] border-[#CDD9B4]',
    ink: 'text-[#3E5A2E]',
    dot: 'bg-[#6ab43e]',
  },
  health: {
    label: 'Health & Care',
    tile: 'bg-[#EED9CF] border-[#DFC0B1]',
    ink: 'text-[#8A4B32]',
    dot: 'bg-[#C77B58]',
  },
  youth: {
    label: 'Youth & Learning',
    tile: 'bg-[#F3E5B8] border-[#E6D08E]',
    ink: 'text-[#85650F]',
    dot: 'bg-[#C59B27]',
  },
  env: {
    label: 'Environment & Energy',
    tile: 'bg-[#D3E3D9] border-[#B6CFBF]',
    ink: 'text-[#245037]',
    dot: 'bg-[#2D5A43]',
  },
  craft: {
    label: 'Livelihood & Craft',
    tile: 'bg-[#EBD5BC] border-[#DDBF9E]',
    ink: 'text-[#7A5230]',
    dot: 'bg-[#B07A45]',
  },
  culture: {
    label: 'Culture & Society',
    tile: 'bg-[#E1DECF] border-[#CDC8B3]',
    ink: 'text-[#5B5A45]',
    dot: 'bg-[#8C8A6A]',
  },
};

const FAMILY_ORDER: FamilyId[] = ['agri', 'health', 'youth', 'env', 'craft', 'culture'];

/** Group the free-text sector ("Primary / Secondary") into one of six families. */
function familyOf(sector?: string): FamilyId {
  const s = (sector ?? '').toLowerCase();
  if (/health|cancer|medic/.test(s)) return 'health';
  if (/education|youth|skill|learning/.test(s)) return 'youth';
  if (/agri|farm|poultry|livestock|organic/.test(s)) return 'agri';
  if (/energy|waste|environment|water|climate/.test(s)) return 'env';
  if (/livelihood|handloom|textile|handicraft|artisan|women|employment/.test(s)) return 'craft';
  return 'culture';
}

/* ------------------------------------------------------------------ */
/* Tile data                                                           */
/* ------------------------------------------------------------------ */

type TileSize = 'large' | 'wide' | 'normal';

// Official logos we have on disk, keyed by incubatee slug (files in /public/ventures).
const LOGOS: Record<string, string> = {
  ayansh: '/ventures/ayansh-logo.webp',
  'espirito-kashi': '/ventures/espirito-kashi-logo.webp',
  organifresh24: '/ventures/organifresh24-logo.webp',
  'even-cargo': '/ventures/evencargo-logo.webp',
  swayambhu: '/ventures/swayambhu-logo.webp',
  'uncancer-india': '/ventures/uncancer-india-logo.webp',
  'thread-craft-india': '/ventures/thread-craft-india-logo.webp',
  'apni-shala': '/ventures/apni-shala-logo.webp',
  'sampurn-earth-environment-solutions-pvt-ltd': '/ventures/sampurnearth-logo.webp',
  'krishi-naturals': '/ventures/krishi-naturals-logo.webp',
  'clips-india-foundation': '/ventures/clips-india-logo.webp',
  'bharat-calling': '/ventures/bharat-calling-logo.webp',
};

// Hand-placed sizes keep the mosaic rhythmic: a few big anchors, a few wide
// tiles (also for the long names), everything else medium.
const LARGE = new Set(['ayansh', 'even-cargo', 'uncancer-india']);
const WIDE = new Set([
  'thread-craft-india',
  'sampurn-earth-environment-solutions-pvt-ltd',
  'center-for-livestock-promotion-development-management',
  'clips-india-foundation',
  'integrated-development-program',
]);

const STOPWORDS = new Set(['for', 'of', 'and', 'the', 'pvt', 'ltd']);

function initialsOf(name: string): string {
  const seen = new Set<string>();
  const words: string[] = [];
  for (const raw of name.split(/\s+/)) {
    const w = raw.replace(/[^\p{L}]/gu, '');
    const key = w.toLowerCase();
    if (!w || STOPWORDS.has(key) || seen.has(key)) continue;
    seen.add(key);
    words.push(w);
  }
  if (words.length === 0) return name.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function firstSentence(text: string): string {
  const m = text.match(/^.+?[.!?](?=\s|$)/);
  return (m ? m[0] : text).trim();
}

interface WallItem {
  story: IncubateeStoryData;
  family: FamilyId;
  size: TileSize;
  displayName: string;
  initials: string;
  logo?: string;
  excerpt: string;
  haystack: string;
}

const ITEMS: WallItem[] = INCUBATEE_STORIES.map((story) => ({
  story,
  family: familyOf(story.sector),
  size: LARGE.has(story.slug) ? 'large' : WIDE.has(story.slug) ? 'wide' : 'normal',
  displayName: story.name.replace(/\s+Pvt\.?\s*Ltd\.?$/i, ''),
  initials: initialsOf(story.name),
  logo: LOGOS[story.slug],
  excerpt: firstSentence(story.description[0] ?? ''),
  haystack: [story.name, story.location, story.sector, ...story.description].join(' ').toLowerCase(),
}));

/* ------------------------------------------------------------------ */
/* Tile styling lookups (full literal class strings)                   */
/* ------------------------------------------------------------------ */

interface SizeStyle {
  cell: string;
  pad: string;
  name: string;
  logoBox: string;
  mono: string;
  excerpt: string;
  overlayPad: string;
}

const SIZE_STYLES: Record<TileSize, SizeStyle> = {
  large: {
    cell: 'col-span-2 row-span-2',
    pad: 'p-5 md:p-6',
    name: 'text-2xl leading-tight md:text-3xl line-clamp-3',
    logoBox: 'h-20 w-44 md:h-24 md:w-56',
    mono: 'h-20 w-20 text-3xl md:h-24 md:w-24 md:text-4xl',
    excerpt: 'text-sm leading-relaxed line-clamp-5',
    overlayPad: 'px-5 pb-5 pt-4 md:px-6 md:pb-6',
  },
  wide: {
    cell: 'col-span-2',
    pad: 'p-4 md:p-5',
    name: 'text-lg leading-tight line-clamp-2',
    logoBox: 'h-11 w-32 md:h-12 md:w-36',
    mono: 'h-12 w-12 text-lg',
    excerpt: 'text-[13px] leading-snug line-clamp-3',
    overlayPad: 'px-4 pb-4 pt-3 md:px-5 md:pb-5',
  },
  normal: {
    cell: '',
    pad: 'p-4',
    name: 'text-[15px] leading-tight md:text-base line-clamp-3',
    logoBox: 'h-10 w-24 md:h-11 md:w-28',
    mono: 'h-11 w-11 text-base',
    excerpt: 'text-[12px] leading-snug line-clamp-3',
    overlayPad: 'px-4 pb-4 pt-3',
  },
};

/* ------------------------------------------------------------------ */
/* Tile                                                                */
/* ------------------------------------------------------------------ */

const LAYOUT_SPRING = { type: 'spring', stiffness: 300, damping: 34, mass: 0.9 } as const;

interface TileProps {
  item: WallItem;
  index: number;
  reduce: boolean;
  intro: boolean;
}

const Tile = memo(function Tile({ item, index, reduce, intro }: TileProps) {
  const { story, family, size, displayName, initials, logo, excerpt } = item;
  const fam = FAMILIES[family];
  const sz = SIZE_STYLES[size];
  const microLabel = (story.sector ?? fam.label).split(' / ')[0];
  const delay = intro ? Math.min(index, 18) * 0.03 : 0;

  return (
    <motion.li
      layout={reduce ? false : 'position'}
      initial={reduce ? false : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              layout: LAYOUT_SPRING,
              opacity: { duration: 0.3, delay },
              scale: { duration: 0.3, delay },
            }
      }
      className={`relative ${sz.cell}`}
    >
      <Link
        to={`/incubatees/${story.slug}`}
        aria-label={`${displayName}${story.location ? `, ${story.location}` : ''} - read story`}
        className="group relative block h-full w-full rounded-2xl outline-none transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-alabaster motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 shadow-[0_22px_38px_-18px_rgba(12,35,24,0.5)] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
        />
        <span className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl border ${fam.tile} ${sz.pad}`}>
          {/* soft highlight blob, purely decorative */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/35"
          />

          <span
            className={`relative block max-w-full truncate font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${fam.ink}`}
          >
            {microLabel}
          </span>

          <span className="relative flex min-h-0 flex-1 items-center py-2">
            {logo ? (
              <span className={`flex items-center justify-center rounded-lg bg-warm-ivory/80 p-2 ${sz.logoBox}`}>
                <img
                  src={logo}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="max-h-full max-w-full object-contain"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`flex items-center justify-center rounded-full border border-white/70 bg-white/55 font-serif font-bold ${fam.ink} ${sz.mono}`}
              >
                {initials}
              </span>
            )}
          </span>

          <span className="relative block">
            <span className={`block font-serif font-bold text-foundation-dark ${sz.name}`}>{displayName}</span>
            {story.location && (
              <span className="mt-1 flex items-center gap-1 font-sans text-xs text-foundation-dark/70">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{story.location}</span>
              </span>
            )}
          </span>

          {/* excerpt: slides up on hover and keyboard focus */}
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 block translate-y-full border-t-2 border-ochre-gold bg-foundation-green text-warm-ivory transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none ${sz.overlayPad}`}
          >
            <span className={`block font-sans text-warm-ivory/90 ${sz.excerpt}`}>{excerpt}</span>
            <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ochre-light">
              Read story
              <ArrowRight className="h-3 w-3" />
            </span>
          </span>
        </span>
      </Link>
    </motion.li>
  );
});

/* ------------------------------------------------------------------ */
/* Page body                                                           */
/* ------------------------------------------------------------------ */

const DOT_GRID = {
  backgroundImage: 'radial-gradient(rgba(19,51,36,0.08) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
} as const;

const EYEBROW = 'font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function IncubateesWall() {
  const reduce = useReducedMotion() ?? false;
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<FamilyId | 'all'>('all');
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setIntro(false), 1400);
    return () => window.clearTimeout(t);
  }, []);

  const q = query.trim().toLowerCase();

  // Items matching the search box, before the sector chip is applied (for chip counts).
  const searched = useMemo(() => ITEMS.filter((it) => !q || it.haystack.includes(q)), [q]);

  const counts = useMemo(() => {
    const c: Record<FamilyId, number> = { agri: 0, health: 0, youth: 0, env: 0, craft: 0, culture: 0 };
    for (const it of searched) c[it.family] += 1;
    return c;
  }, [searched]);

  const visible = useMemo(
    () => (family === 'all' ? searched : searched.filter((it) => it.family === family)),
    [searched, family],
  );

  const sectorCount = useMemo(() => new Set(visible.map((it) => it.family)).size, [visible]);

  const chips = FAMILY_ORDER.filter((f) => ITEMS.some((it) => it.family === f));
  const clear = () => {
    setQuery('');
    setFamily('all');
  };

  const chipBase =
    'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-sans text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-alabaster';
  const chipOn = 'border-foundation-green bg-foundation-green text-warm-ivory';
  const chipOff =
    'border-subtle-border bg-warm-ivory text-foundation-green hover:border-ochre-gold hover:bg-white';

  return (
    <section className="relative min-h-screen overflow-hidden bg-warm-alabaster pb-24 pt-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70" style={DOT_GRID} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <header className="max-w-3xl">
          <p className={EYEBROW}>The Living Wall</p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.08] text-foundation-green sm:text-5xl lg:text-6xl">
            Founders growing{' '}
            <span className="italic text-heritage-sage">
              from the ground up
              <span className="text-ochre-gold">.</span>
            </span>
          </h1>
          <div className="mt-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-[2px] w-12 bg-ochre-gold" />
            <span className="h-1.5 w-1.5 rounded-full bg-ochre-gold" />
          </div>
          <p className="mt-6 max-w-2xl font-sans text-base leading-relaxed text-stone-slate sm:text-lg">
            Every tile is a venture the Foundation has walked alongside, from village farms and rural clinics to
            handloom collectives. Hover a tile for a glimpse, open it for the full story.
          </p>
        </header>

        {/* Controls */}
        <div className="mt-10 flex flex-col gap-5 sm:mt-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-slate"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by venture, place or theme"
                aria-label="Search ventures"
                className="h-12 w-full rounded-full border border-subtle-border bg-warm-ivory pl-11 pr-11 font-sans text-sm text-foundation-dark placeholder:text-stone-slate/70 focus:border-ochre-gold focus:outline-none focus:ring-2 focus:ring-ochre-gold/40 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-stone-slate hover:bg-warm-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p
              className="flex items-baseline gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-heritage-sage"
              aria-live="polite"
            >
              <span className="relative inline-flex h-7 min-w-[1.75rem] items-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={visible.length}
                    initial={reduce ? false : { y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { y: -14, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: 'easeOut' }}
                    className="inline-block font-serif text-2xl font-bold normal-case leading-none tracking-normal text-foundation-green tabular-nums"
                  >
                    {visible.length}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>
                {visible.length === 1 ? 'venture' : 'ventures'} &middot; {plural(sectorCount, 'sector', 'sectors')}
              </span>
            </p>
          </div>

          <div role="group" aria-label="Filter by sector" className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={family === 'all'}
              onClick={() => setFamily('all')}
              className={`${chipBase} ${family === 'all' ? chipOn : chipOff}`}
            >
              All sectors
              <span className="font-mono text-[10px] opacity-70">{searched.length}</span>
            </button>
            {chips.map((f) => {
              const on = family === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFamily(on ? 'all' : f)}
                  className={`${chipBase} ${on ? chipOn : chipOff}`}
                >
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${FAMILIES[f].dot}`} />
                  {FAMILIES[f].label}
                  <span className="font-mono text-[10px] opacity-70">{counts[f]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wall */}
        <ul className="relative mt-8 grid auto-rows-[184px] grid-flow-dense grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial>
            {visible.map((item, i) => (
              <Tile key={item.story.slug} item={item} index={i} reduce={reduce} intro={intro} />
            ))}
          </AnimatePresence>
        </ul>

        {visible.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-subtle-border bg-warm-ivory px-6 py-14 text-center">
            <p className="font-serif text-2xl font-bold text-foundation-green">No ventures match that yet.</p>
            <p className="mt-2 font-sans text-sm text-stone-slate">Try a different word or another sector.</p>
            <button
              type="button"
              onClick={clear}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-foundation-green px-5 py-2.5 font-sans text-sm font-semibold text-warm-ivory hover:bg-heritage-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-alabaster"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
