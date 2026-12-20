import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarClock } from 'lucide-react';
import { INCUBATION_CALL as CALL, daysLeft, isCallOpen } from '../../data/incubationCall';

/**
 * Homepage announcement for the open Call for Incubation. The whole card opens
 * the programme page; "Apply now" goes straight to the application form.
 * Hidden automatically once the call is unpublished or the deadline passes.
 */
export default function IncubationCallBanner() {
  if (!isCallOpen(CALL)) return null;
  const left = daysLeft(CALL);

  return (
    <section aria-labelledby="incubation-call-heading" className="w-full border-b border-subtle-border bg-warm-alabaster py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="group relative isolate overflow-hidden rounded-3xl border border-foundation-green/15 bg-foundation-dark text-warm-ivory shadow-[0_30px_70px_-40px_rgba(12,35,24,0.7)]">
          {/* Brand diagonals, echoing the poster */}
          <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-[34%] -rotate-[8deg] bg-forest-leaf/60" aria-hidden="true" />
          <div className="pointer-events-none absolute -left-10 top-24 h-2.5 w-[30%] -rotate-[8deg] bg-brand-green/70" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{ backgroundImage: 'radial-gradient(circle, rgba(233,210,139,0.12) 1px, transparent 1.2px)', backgroundSize: '22px 22px' }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 items-center gap-8 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-10 lg:p-10">
            {/* Poster thumbnail */}
            <div className="mx-auto w-36 shrink-0 sm:w-40 md:mx-0 lg:w-44">
              <div className="-rotate-[3deg] rounded-md bg-white p-1.5 shadow-[0_20px_40px_-18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:rotate-0 motion-reduce:rotate-0 motion-reduce:transition-none">
                <img
                  src={CALL.poster.src}
                  width={CALL.poster.width}
                  height={CALL.poster.height}
                  alt={CALL.poster.alt}
                  loading="lazy"
                  className="h-auto w-full rounded-sm"
                />
              </div>
            </div>

            {/* Copy */}
            <div className="text-center md:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-green/40 bg-brand-green/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-brand-green">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-green opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-green" />
                </span>
                Applications open · next cohort
              </span>
              <h2 id="incubation-call-heading" className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                {/* The link covers the whole card, so the card opens the programme page. */}
                <Link
                  to={CALL.path}
                  className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-brand-green"
                >
                  {CALL.title}
                </Link>
              </h2>
              <p className="mt-2 font-serif text-lg italic text-ochre-light">{CALL.subtitle}</p>
              <p className="mx-auto mt-3 max-w-xl font-sans text-sm leading-relaxed text-warm-sand/80 md:mx-0">
                Business mentoring, workshops and training, network support and funding opportunities for entrepreneurs,
                innovators and early-stage founders.
              </p>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-wider text-warm-sand/90 md:justify-start">
                <CalendarClock className="h-4 w-4 shrink-0 text-brand-green" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  Apply by <time dateTime="2026-12-25" className="font-bold text-warm-ivory">{CALL.deadline.label}</time>
                </span>
                {left !== null && (
                  <span className="whitespace-nowrap normal-case tracking-normal text-warm-sand/60">
                    ({left === 0 ? 'last day' : `${left} day${left === 1 ? '' : 's'} left`})
                  </span>
                )}
              </p>
            </div>

            {/* Actions sit above the card-wide link */}
            <div className="relative z-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center md:col-span-2 lg:col-span-1 lg:flex-col">
              <a
                href={CALL.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand-green px-7 text-sm font-bold uppercase tracking-wider text-foundation-dark transition-colors hover:bg-status-verified focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                Apply now <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to={CALL.path}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/20 px-6 text-sm font-semibold text-warm-ivory transition-colors hover:border-ochre-light hover:text-ochre-light"
              >
                Programme details <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
