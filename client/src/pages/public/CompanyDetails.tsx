import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Building2, CalendarDays, Eye, FileCheck2, Hash, Landmark, MapPin, ShieldCheck, X } from 'lucide-react';
import logoImage from '../../assets/image.png';
import { COMPANY_DOCS, COMPANY_FACTS, FOUNDING_DIRECTORS, type CompanyDoc, type FoundingDirector } from '../../data/companyDocs';

const EASE = [0.22, 1, 0.36, 1] as const;

// Documents are shown as images in a view-only viewer: no download link, no right-click save,
// no dragging, and hidden when printing. (A determined visitor can still screenshot a screen;
// that cannot be prevented on any website.)
const blockSave = (e: { preventDefault: () => void }) => e.preventDefault();

const DocViewer = ({ doc, onClose }: { doc: CompanyDoc; onClose: () => void }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      // Block the browser's save / print shortcuts while a document is open.
      if ((e.ctrlKey || e.metaKey) && ['s', 'p'].includes(e.key.toLowerCase())) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      className="company-doc-viewer fixed inset-0 z-[100] flex flex-col bg-foundation-dark/95 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.1 : 0.25 }}
      onClick={onClose}
      onContextMenu={blockSave}
    >
      <style>{`@media print { .company-doc-viewer { display: none !important; } }`}</style>
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ochre-light">{doc.issuer}</p>
          <p className="truncate font-serif text-lg font-semibold text-warm-ivory">{doc.title}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-warm-sand/80 sm:inline-flex">
            <Eye className="h-3.5 w-3.5" /> View only
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close document"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-warm-ivory transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-6 sm:px-6" onClick={onClose}>
        <div className="mx-auto flex max-w-3xl flex-col gap-6" onClick={(e) => e.stopPropagation()}>
          {doc.pages.map((src, i) => (
            <div key={src} className="relative overflow-hidden rounded-lg bg-white shadow-2xl">
              <img
                src={src}
                alt={`${doc.title}, page ${i + 1} of ${doc.pages.length}`}
                draggable={false}
                onDragStart={blockSave}
                onContextMenu={blockSave}
                className="block h-auto w-full select-none"
              />
              {/* Transparent layer over the page so the image itself can't be right-clicked or dragged out. */}
              <span className="absolute inset-0" aria-hidden="true" onContextMenu={blockSave} />
            </div>
          ))}
          <p className="pb-4 text-center font-mono text-[10px] uppercase tracking-widest text-warm-sand/50">
            Official company document · TISS Incube Foundation
          </p>
        </div>
      </div>
    </motion.div>,
    document.body
  );
};

const DocCard = ({ doc, onOpen, delay }: { doc: CompanyDoc; onOpen: () => void; delay: number }) => (
  <motion.button
    type="button"
    onClick={onOpen}
    onContextMenu={blockSave}
    aria-label={`View ${doc.title}`}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 0.6, delay, ease: EASE }}
    className="group flex w-full flex-col overflow-hidden rounded-[20px] border border-subtle-border bg-white text-left shadow-[0_18px_44px_-26px_rgba(12,35,24,0.45)] transition-shadow duration-300 hover:shadow-[0_26px_56px_-26px_rgba(12,35,24,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ochre-gold/50"
  >
    {/* Thumbnail: the top few lines of the real document, laid on the card like a sheet of paper */}
    <div className="relative overflow-hidden border-b border-subtle-border bg-warm-sand/50 px-5 pt-6 sm:px-7 sm:pt-7">
      <div className="-rotate-[1.5deg] rounded-t-md bg-white px-2 pt-2 shadow-[0_10px_28px_-12px_rgba(12,35,24,0.45)] transition-transform duration-500 ease-out group-hover:rotate-0 group-hover:scale-[1.02]">
        <img
          src={doc.thumbnail}
          alt=""
          width={doc.thumbSize[0]}
          height={doc.thumbSize[1]}
          draggable={false}
          loading="lazy"
          className="block h-auto w-full select-none"
        />
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/90 to-transparent" aria-hidden="true" />
      <span className="absolute right-3 top-3inline-flex items-center gap-1.5 rounded-full bg-foundation-green px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-warm-ivory opacity-0 shadow-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <Eye className="h-3.5 w-3.5" /> View
      </span>
    </div>
    <div className="flex items-start gap-3 p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foundation-green/10 text-foundation-green">
        <FileCheck2 className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#85650F]">{doc.issuer}</p>
        <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-foundation-dark">{doc.title}</h3>
        {doc.note && <p className="mt-1 text-sm text-stone-slate">{doc.note}</p>}
      </div>
    </div>
  </motion.button>
);

const FACT_ICONS = [Building2, CalendarDays, Hash, ShieldCheck, Landmark, MapPin];

const SEAL_TEXT = 'FOUNDING DIRECTORS • TISS INCUBE FOUNDATION • ';

// Slowly turning ring of text around the TIF mark, sitting between the two directors.
const Seal = ({ className = '' }: { className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <div className={`relative aspect-square ${className}`} aria-hidden="true">
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <path id="tif-seal-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="100" cy="100" r="64" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
        <text fill="currentColor" style={{ fontSize: 11.5, letterSpacing: '0.2em', fontWeight: 700 }} className="font-mono">
          <textPath href="#tif-seal-ring" textLength="486">
            {SEAL_TEXT + SEAL_TEXT}
          </textPath>
        </text>
      </motion.svg>
      <div className="absolute inset-[22%] flex items-center justify-center rounded-full bg-warm-ivory p-[14%] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]">
        <img src={logoImage} alt="" className="h-full w-full object-contain" />
      </div>
    </div>
  );
};

const DirectorCard = ({ d, i }: { d: FoundingDirector; i: number }) => (
  <motion.article
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 0.8, delay: 0.15 * i, ease: EASE }}
    className="group flex flex-col items-center text-center"
  >
    {/* Arched portrait with an offset gold frame that settles in on hover */}
    <div className="relative">
      <span
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full rounded-b-2xl border-2 border-ochre-gold/70 transition-transform duration-500 ease-out group-hover:translate-x-1.5 group-hover:translate-y-1.5"
        aria-hidden="true"
      />
      <div className="relative h-56 w-44 overflow-hidden rounded-t-full rounded-b-2xl bg-foundation-green/40 sm:h-64 sm:w-52">
        <img
          src={d.photo}
          alt={d.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          style={{ objectPosition: d.photoPos ?? '50% 20%' }}
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-foundation-dark/50 to-transparent" aria-hidden="true" />
      </div>
    </div>

    <p className="mt-8 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ochre-light">{d.role}</p>
    <h3 className="mt-2 font-serif text-2xl font-bold text-warm-ivory sm:text-[1.7rem]">{d.name}</h3>
    <span className="mt-3 h-px w-12 bg-ochre-gold/60" aria-hidden="true" />
    <p className="mt-3 max-w-sm font-sans text-sm leading-relaxed text-warm-sand/80">{d.detail}</p>

    {/* Even rows of logos (3 across for six, 2 across for four) so none is left on its own */}
    <ul
      className={`mt-5 grid w-full max-w-sm items-center justify-items-center gap-x-4 gap-y-3 rounded-2xl bg-white px-5 py-4 ${d.logos.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'}`}
      aria-label={`${d.name}: associated institutions`}
    >
      {d.logos.map((l) => (
        <li key={l.src}>
          <img src={l.src} alt={l.name} title={l.name} loading="lazy" className="h-10 w-auto max-w-[6rem] object-contain" />
        </li>
      ))}
    </ul>
  </motion.article>
);

const FoundingDirectors = () => (
  <div className="relative mt-16 overflow-hidden rounded-[28px] bg-foundation-dark px-6 py-12 sm:px-10 sm:py-14">
    <div
      className="pointer-events-none absolute inset-0 opacity-60"
      style={{ backgroundImage: 'radial-gradient(rgba(240,230,210,0.07) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
      aria-hidden="true"
    />
    <div className="relative">
      <div className="text-center">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-brand-green">Founding directors</p>
        <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-warm-ivory sm:text-4xl">The founders on record</h2>
        <p className="mx-auto mt-3 max-w-xl font-sans text-sm leading-relaxed text-warm-sand/70">
          The directors who founded TISS Incube Foundation and continue to guide its work.
        </p>
      </div>

      <Seal className="mx-auto mt-10 w-32 text-ochre-light lg:hidden" />

      <div className="relative mt-10 grid gap-14 lg:mt-14 lg:grid-cols-[1fr_auto_1fr] lg:items-start lg:gap-6">
        {/* Hairline joining the two portraits through the seal */}
        <span className="pointer-events-none absolute left-[18%] right-[18%] top-32 hidden h-px bg-gradient-to-r from-transparent via-ochre-gold/50 to-transparent lg:block" aria-hidden="true" />
        <DirectorCard d={FOUNDING_DIRECTORS[0]} i={0} />
        <Seal className="relative mt-12 hidden w-40 text-ochre-light lg:block" />
        <DirectorCard d={FOUNDING_DIRECTORS[1]} i={1} />
      </div>
    </div>
  </div>
);

const CompanyDetails = () => {
  const [open, setOpen] = useState<CompanyDoc | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);

  return (
    <div className="bg-warm-alabaster">
      <section className="relative overflow-hidden border-b border-subtle-border bg-warm-ivory pb-12 pt-32 sm:pt-36">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(rgba(19,51,36,0.07) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">
            <span className="h-2 w-2 rounded-full bg-brand-green" /> Company details
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">TISS Incube Foundation</h1>
          <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-stone-slate">
            The foundation&rsquo;s legal registration, company documents and founding directors.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16" aria-labelledby="company-details-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="max-w-2xl">
          <h2 id="company-details-heading" className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">
            Legal registration &amp; documents
          </h2>
          <p className="mt-3 font-sans text-sm leading-relaxed text-stone-slate sm:text-base">
            Registration details and the Certificate of Incorporation issued by the Government of India. Click the certificate to view it in full.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <dl className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-7">
            {COMPANY_FACTS.map((f, i) => {
              const Icon = FACT_ICONS[i % FACT_ICONS.length];
              return (
                <motion.div
                  key={f.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
                  className={`rounded-2xl border border-subtle-border bg-white p-5 ${f.wide ? 'sm:col-span-2' : ''}`}
                >
                  <Icon className="h-5 w-5 text-brand-green" aria-hidden="true" />
                  <dt className="mt-3 font-mono text-[10px] font-bold uppercase tracking-widest text-stone-slate">{f.label}</dt>
                  <dd className="mt-1 font-sans text-base font-semibold text-foundation-dark [overflow-wrap:anywhere]">{f.value}</dd>
                </motion.div>
              );
            })}
          </dl>

          <div className="grid content-start gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {COMPANY_DOCS.map((d, i) => (
              <DocCard
                key={d.id}
                doc={d}
                delay={i * 0.08}
                onOpen={() => {
                  lastFocus.current = document.activeElement as HTMLElement | null;
                  setOpen(d);
                }}
              />
            ))}
          </div>
        </div>

        <FoundingDirectors />
      </div>
      </section>

      <AnimatePresence>{open && <DocViewer key={open.id} doc={open} onClose={close} />}</AnimatePresence>
    </div>
  );
};

export default CompanyDetails;
