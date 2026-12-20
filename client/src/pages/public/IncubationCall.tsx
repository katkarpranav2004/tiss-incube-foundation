import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  HandCoins,
  Handshake,
  Mail,
  Network,
  Presentation,
  ZoomIn,
  type LucideIcon,
} from 'lucide-react';
import { INCUBATION_CALL as CALL, daysLeft, isCallOpen } from '../../data/incubationCall';
import { usePageMeta } from '../../lib/usePageMeta';

const OFFER_ICONS: Record<(typeof CALL.offers)[number]['icon'], LucideIcon> = {
  mentoring: Handshake,
  training: Presentation,
  network: Network,
  funding: HandCoins,
};

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
      <span className={`font-mono text-xs font-bold uppercase tracking-widest ${light ? 'text-ochre-light' : 'text-foundation-green'}`}>
        {children}
      </span>
    </div>
  );
}

function ApplyButton({ open, className = '' }: { open: boolean; className?: string }) {
  if (!open) {
    return (
      <span className={`inline-flex h-12 cursor-not-allowed items-center justify-center rounded-md bg-stone-200 px-7 text-sm font-bold uppercase tracking-wider text-stone-500 ${className}`}>
        Applications closed
      </span>
    );
  }
  return (
    <a
      href={CALL.applyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand-green px-7 text-sm font-bold uppercase tracking-wider text-foundation-dark shadow-[0_10px_24px_-12px_rgba(106,180,62,0.9)] transition-colors hover:bg-status-verified focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green ${className}`}
    >
      Apply now <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}

function StatusPill({ open, left }: { open: boolean; left: number | null }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
        open ? 'border-brand-green/40 bg-brand-green/10 text-forest-leaf' : 'border-stone-300 bg-stone-100 text-stone-500'
      }`}
    >
      <span className="relative flex h-2 w-2">
        {open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-green opacity-60 motion-reduce:hidden" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${open ? 'bg-brand-green' : 'bg-stone-400'}`} />
      </span>
      {open ? 'Applications open' : 'Applications closed'}
      {open && left !== null && (
        <span className="font-medium normal-case tracking-normal text-stone-slate">
          · {left === 0 ? 'last day' : `${left} day${left === 1 ? '' : 's'} left`}
        </span>
      )}
    </span>
  );
}

const IncubationCall = () => {
  const open = isCallOpen(CALL);
  const left = daysLeft(CALL);

  usePageMeta({
    title: `${CALL.title}: Applications open until ${CALL.deadline.label} | TISS Incube Foundation`,
    description: `${CALL.lead} Business mentoring, workshops and training, network support and funding opportunities. Apply by ${CALL.deadline.label}.`,
    path: CALL.path,
    image: CALL.poster.og,
    imageAlt: CALL.poster.alt,
  });

  return (
    <div className="bg-warm-alabaster">
      {/* 1. Hero */}
      <section className="relative overflow-hidden border-b border-subtle-border bg-warm-ivory pb-14 pt-10 sm:pt-12 lg:pb-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{ backgroundImage: 'radial-gradient(circle, rgba(36,80,55,0.10) 1px, transparent 1.2px)', backgroundSize: '22px 22px' }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-green/10 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:px-12">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 font-mono text-[11px] uppercase tracking-wider text-stone-slate">
              <Link to="/" className="hover:text-foundation-green">Home</Link>
              <span className="mx-2 text-stone-300">/</span>
              <span className="text-foundation-green">Call for Incubation</span>
            </nav>
            <StatusPill open={open} left={left} />
            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.05] tracking-tight text-foundation-dark sm:text-5xl lg:text-6xl">
              {CALL.title}
            </h1>
            <p className="mt-4 font-serif text-xl italic text-forest-leaf sm:text-2xl">{CALL.subtitle}</p>
            <p className="mt-6 max-w-xl font-sans text-base leading-relaxed text-stone-slate sm:text-lg">{CALL.lead}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ApplyButton open={open} />
              <a
                href={`mailto:${CALL.contactEmail}?subject=${encodeURIComponent('Call for Incubation Programme')}`}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-foundation-green/25 bg-white px-6 text-sm font-semibold text-foundation-green transition-colors hover:border-foundation-green hover:bg-parchment"
              >
                <Mail className="h-4 w-4" aria-hidden="true" /> Ask a question
              </a>
            </div>

            <dl className="mt-10 grid max-w-xl grid-cols-1 gap-4 border-t border-subtle-border pt-6 sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-stone-slate">Application deadline</dt>
                <dd className="mt-1 font-serif text-2xl font-bold text-foundation-dark">
                  <time dateTime="2026-12-25">{CALL.deadline.label}</time>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-stone-slate">Contact</dt>
                <dd className="mt-1 break-all font-sans text-base font-semibold text-foundation-green">
                  <a href={`mailto:${CALL.contactEmail}`} className="underline decoration-brand-green/40 underline-offset-4 hover:decoration-brand-green">
                    {CALL.contactEmail}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Official poster */}
          <figure className="mx-auto w-full max-w-[400px] lg:max-w-[430px]">
            <a
              href={CALL.poster.full}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block rotate-[1.5deg] rounded-lg bg-white p-2.5 shadow-[0_40px_80px_-40px_rgba(19,51,36,0.45),0_2px_8px_-2px_rgba(19,51,36,0.12)] ring-1 ring-subtle-border transition-transform duration-500 hover:rotate-0 motion-reduce:rotate-0 motion-reduce:transition-none"
              aria-label="Open the official poster in full size"
            >
              <img
                src={CALL.poster.src}
                width={CALL.poster.width}
                height={CALL.poster.height}
                alt={CALL.poster.alt}
                className="h-auto w-full rounded"
                fetchPriority="high"
              />
              <span className="absolute bottom-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-foundation-dark/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-warm-ivory opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" /> View full poster
              </span>
            </a>
            <figcaption className="mt-5 text-center font-mono text-[11px] uppercase tracking-wider text-stone-slate">
              Official programme poster
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className="border-b border-subtle-border bg-white py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-12">
          <div>
            <Eyebrow>About the programme</Eyebrow>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">
              Turn your idea into a venture that creates impact.
            </h2>
          </div>
          <div className="space-y-5 font-sans text-base leading-relaxed text-stone-slate sm:text-lg">
            {CALL.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="border-l-2 border-brand-green pl-4 text-base text-foundation-green">
              TISS Incube Foundation is the incubation centre of the Tata Institute of Social Sciences, Mumbai. It has
              mentored more than 400 enterprises since 2012.
            </p>
          </div>
        </div>
      </section>

      {/* 3. What the programme offers */}
      <section className="border-b border-subtle-border py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-subtle-border pb-6 md:flex-row md:items-end">
            <div>
              <Eyebrow>What the programme offers</Eyebrow>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">Support at every step</h2>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CALL.offers.map((o, i) => {
              const Icon = OFFER_ICONS[o.icon];
              return (
                <li
                  key={o.title}
                  className="group relative overflow-hidden rounded-2xl border border-subtle-border bg-white p-6 shadow-card transition-shadow hover:shadow-[0_20px_40px_-20px_rgba(19,51,36,0.25)]"
                >
                  <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-forest-leaf to-brand-green opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-green/10 text-forest-leaf">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-stone-300">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-6 font-serif text-xl font-bold text-foundation-dark">{o.title}</h3>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-stone-slate">{o.text}</p>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 rounded-2xl border border-subtle-border bg-parchment p-6 sm:p-8">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">Why join</h3>
            <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {CALL.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5 font-sans text-sm font-medium text-foundation-dark sm:text-base">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4–6. Deadline, contact and apply */}
      <section className="relative overflow-hidden bg-foundation-dark py-16 text-warm-ivory">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{ backgroundImage: 'radial-gradient(circle, rgba(233,210,139,0.12) 1px, transparent 1.2px)', backgroundSize: '24px 24px' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:px-12">
          <div>
            <Eyebrow light>Application deadline</Eyebrow>
            <p className="flex items-center gap-3 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
              <CalendarClock className="h-9 w-9 shrink-0 text-brand-green sm:h-11 sm:w-11" aria-hidden="true" />
              <time dateTime="2026-12-25">{CALL.deadline.label}</time>
            </p>
            <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-warm-sand/75 sm:text-base">
              {open
                ? 'Submit your application before the deadline to be considered for the next cohort.'
                : 'Applications for this cohort have closed. Write to us to hear about the next call.'}
            </p>
            <div className="mt-8">
              <ApplyButton open={open} />
            </div>
            {open && (
              <p className="mt-3 font-sans text-xs text-warm-sand/60">
                The application form is a Google Form; you may be asked to sign in with a Google account.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-ochre-light">Contact us</h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-warm-sand/75">
              Questions about the programme or the application? Write to the TIF team.
            </p>
            <a
              href={`mailto:${CALL.contactEmail}?subject=${encodeURIComponent('Call for Incubation Programme')}`}
              className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-foundation-green/60 p-4 transition-colors hover:border-brand-green/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-green/15 text-brand-green">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-warm-sand/60">Email</span>
                <span className="block break-all font-sans text-base font-semibold text-warm-ivory">{CALL.contactEmail}</span>
              </span>
            </a>
            <a
              href={CALL.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-warm-sand/60 transition-colors hover:text-ochre-light"
            >
              See the announcement on LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default IncubationCall;
