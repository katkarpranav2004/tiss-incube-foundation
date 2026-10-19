import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_CATEGORIES, GALLERY_PHOTOS, type GalleryCategory } from '../../data/gallery';

type Filter = 'All' | GalleryCategory;

const Gallery = () => {
  const [filter, setFilter] = useState<Filter>('All');
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const photos = useMemo(() => (filter === 'All' ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter((p) => p.category === filter)), [filter]);
  const current = open !== null ? photos[open] : null;

  const move = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? null : (i + dir + photos.length) % photos.length)),
    [photos.length]
  );

  // Keyboard: Esc closes, arrows move; body scroll is locked while the viewer is open.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastFocus.current?.focus();
    };
  }, [open, move]);

  const openAt = (i: number, el: HTMLElement) => {
    lastFocus.current = el;
    setOpen(i);
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: GALLERY_PHOTOS.length };
    for (const p of GALLERY_PHOTOS) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, []);

  return (
    <div className="bg-warm-ivory">
      <section className="relative overflow-hidden border-b border-subtle-border pb-12 pt-32 sm:pt-36">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(rgba(19,51,36,0.07) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">
            <span className="h-2 w-2 rounded-full bg-brand-green" /> Gallery
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">Moments that matter</h1>
          <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-stone-slate">
            Photographs from TISS Incube Foundation&rsquo;s events, ventures, field work and programmes. More are added as new moments happen.
          </p>

          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter photos by category">
            {(['All', ...GALLERY_CATEGORIES] as Filter[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => {
                  setFilter(c);
                  setOpen(null);
                }}
                className={`rounded-full border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  filter === c
                    ? 'border-foundation-green bg-foundation-green text-warm-ivory'
                    : 'border-subtle-border bg-white text-foundation-dark hover:border-brand-green/50'
                }`}
              >
                {c} <span className="opacity-60">{counts[c] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-12 lg:px-12">
        <div className="mx-auto max-w-7xl">
          {photos.length === 0 ? (
            <p className="py-16 text-center text-sm text-stone-slate">No photos in this category yet.</p>
          ) : (
            <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
              {photos.map((p, i) => (
                <motion.li
                  key={p.src}
                  className="break-inside-avoid"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                >
                  <button
                    type="button"
                    onClick={(e) => openAt(i, e.currentTarget)}
                    aria-label={`View photo: ${p.title}`}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-subtle-border bg-white shadow-[0_14px_34px_-22px_rgba(12,35,24,0.45)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ochre-gold/60"
                  >
                    <img
                      src={p.src}
                      alt={p.title}
                      width={p.width}
                      height={p.height}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-t from-foundation-dark/85 via-foundation-dark/40 to-transparent px-4 pb-3 pt-10 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="font-serif text-base font-semibold leading-snug text-warm-ivory">{p.title}</span>
                      {p.caption && <span className="text-xs text-warm-sand/85">{p.caption}</span>}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <AnimatePresence>
        {current && (
          <motion.div
            key="viewer"
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-foundation-dark/95 p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(null)}
          >
            <button
              ref={closeRef}
              type="button"
              aria-label="Close"
              onClick={() => setOpen(null)}
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-warm-ivory/10 text-warm-ivory transition-colors hover:bg-warm-ivory/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold"
            >
              <X className="h-5 w-5" />
            </button>
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    move(-1);
                  }}
                  className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-warm-ivory/10 text-warm-ivory transition-colors hover:bg-warm-ivory/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    move(1);
                  }}
                  className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-warm-ivory/10 text-warm-ivory transition-colors hover:bg-warm-ivory/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            <figure className="flex max-h-full max-w-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <img src={current.src} alt={current.title} className="max-h-[78vh] max-w-full rounded-xl object-contain shadow-2xl" />
              <figcaption className="mt-4 max-w-2xl text-center">
                <p className="font-serif text-xl font-semibold text-warm-ivory">{current.title}</p>
                {current.caption && <p className="mt-1 text-sm text-warm-sand/80">{current.caption}</p>}
                <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-warm-sand/60">
                  {(open ?? 0) + 1} / {photos.length}
                </p>
              </figcaption>
            </figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
