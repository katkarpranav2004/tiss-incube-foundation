import { useState } from 'react';
import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { ANNUAL_REPORTS, REPORTS_HEADING } from '../../data/annualReports';
import type { AnnualReport } from '../../data/annualReports';

/**
 * "Bookshelf" variant of the homepage Annual Reports section.
 * Desktop (>= 640px): leather-bound spines stand on a wooden ledge; hovering or
 * focusing a spine lifts it and opens its cover card. Mobile: a plain stacked
 * list of the same cards, so nothing depends on hover.
 */

interface SpineStyle {
  base: string;
  dark: string;
  light: string;
  /** Tailwind height + width classes (literal strings so JIT picks them up). */
  size: string;
}

// One entry per report, same order as ANNUAL_REPORTS. Slight size variation.
const SPINES: SpineStyle[] = [
  { base: '#1F4A34', dark: '#0F2D1F', light: '#2C6046', size: 'h-[288px] w-[92px] sm:h-[296px] sm:w-[98px]' }, // forest green
  { base: '#17565A', dark: '#0A3235', light: '#226F73', size: 'h-[268px] w-[84px] sm:h-[276px] sm:w-[88px]' }, // deep teal
  { base: '#46664F', dark: '#2B4334', light: '#5C8067', size: 'h-[278px] w-[78px] sm:h-[284px] sm:w-[82px]' }, // sage
  { base: '#7A5A22', dark: '#4A3413', light: '#94702F', size: 'h-[258px] w-[90px] sm:h-[264px] sm:w-[94px]' }, // gold-brown
  { base: '#2F4858', dark: '#1A2C38', light: '#3F5E72', size: 'h-[272px] w-[86px] sm:h-[280px] sm:w-[90px]' }, // slate blue
];

const FOIL: CSSProperties = {
  backgroundImage: 'linear-gradient(180deg, #F8E7A8 0%, #D9B04A 48%, #F3DC92 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const GRAIN: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(35deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 5px), repeating-linear-gradient(125deg, rgba(0,0,0,0.06) 0 1px, transparent 1px 4px)',
};

function spineFor(i: number): SpineStyle {
  return SPINES[i % SPINES.length];
}

function Bands() {
  return (
    <div className="flex w-full flex-col items-center gap-[3px]" aria-hidden="true">
      <span className="block h-[2px] w-full" style={{ background: 'linear-gradient(90deg, transparent, #D9B04A 20%, #F3DC92 50%, #D9B04A 80%, transparent)' }} />
      <span className="block h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, #C59B27 20%, #E9D28B 50%, #C59B27 80%, transparent)' }} />
    </div>
  );
}

function Spine({ report, index }: { report: AnnualReport; index: number }) {
  const s = spineFor(index);
  return (
    <span
      className={`relative flex flex-col items-center justify-between overflow-hidden rounded-[3px] px-2 py-4 ${s.size}`}
      style={{
        background: `linear-gradient(90deg, ${s.dark} 0%, ${s.base} 14%, ${s.light} 40%, ${s.base} 68%, ${s.dark} 100%)`,
      }}
    >
      <span className="pointer-events-none absolute inset-0" style={GRAIN} aria-hidden="true" />
      <span className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-black/25" aria-hidden="true" />
      <span className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/10" aria-hidden="true" />

      <span className="relative flex w-full flex-col items-center gap-2">
        <Bands />
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] pl-[0.3em]" style={FOIL}>
          TIF
        </span>
        <Bands />
      </span>

      <span
        className="relative font-serif text-[22px] font-bold leading-none tracking-wide"
        style={{ ...FOIL, writingMode: 'vertical-rl' }}
      >
        {report.year}
      </span>

      <span className="relative flex w-full flex-col items-center gap-2">
        <Bands />
        <span className="block h-1.5 w-1.5 rotate-45" style={{ background: 'linear-gradient(135deg, #F3DC92, #C59B27)' }} aria-hidden="true" />
      </span>
    </span>
  );
}

function CoverChips({ covers }: { covers: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Covers">
      {covers.map((c) => (
        <li
          key={c}
          className="rounded-full border border-subtle-border bg-parchment px-2.5 py-1 font-mono text-[11px] text-stone-slate"
        >
          {c}
        </li>
      ))}
    </ul>
  );
}

function CardBody({ report }: { report: AnnualReport }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <span
          className={
            report.latest
              ? 'rounded bg-ochre-gold/20 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#85650F]'
              : 'font-mono text-[11px] font-semibold uppercase tracking-wider text-[#85650F]'
          }
        >
          {report.tag}
        </span>
        <span className="font-mono text-[11px] text-stone-slate">{report.year}</span>
      </div>
      <h3 className="mt-3 font-serif text-2xl font-bold tracking-tight text-foundation-dark">{report.title}</h3>
      <p className="mt-2 font-sans text-sm leading-relaxed text-stone-slate">{report.description}</p>
      <CoverChips covers={report.covers} />
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-subtle-border pt-4 font-mono text-xs">
        <span className="text-[11px] text-stone-slate">PDF • {report.size}</span>
        <a
          href={report.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded font-bold uppercase tracking-wider text-foundation-green transition-colors hover:text-[#85650F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ochre-gold"
        >
          Download
          <Download className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}

export default function ReportsBookshelf() {
  const [active, setActive] = useState(0);
  const current = ANNUAL_REPORTS[active] ?? ANNUAL_REPORTS[0];

  return (
    <section id="annual-reports" className="relative w-full overflow-hidden border-b border-subtle-border bg-white py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-subtle-border pb-6 md:flex-row md:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">
                {REPORTS_HEADING.eyebrow}
              </span>
            </div>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">
              {REPORTS_HEADING.title}
            </h2>
            <p className="mt-1 max-w-2xl font-sans text-xs text-stone-slate sm:text-sm">{REPORTS_HEADING.blurb}</p>
          </div>
          <span className="w-fit rounded-lg border border-subtle-border bg-parchment px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-stone-slate">
            {REPORTS_HEADING.range}
          </span>
        </div>

        {/* Mobile: stacked list (no hover dependency) */}
        <ul className="grid grid-cols-1 gap-4 sm:hidden">
          {ANNUAL_REPORTS.map((r, i) => (
            <li
              key={r.url}
              className="relative overflow-hidden rounded-2xl border border-subtle-border bg-parchment/60 p-5 pl-7 shadow-card"
            >
              <span
                className="absolute inset-y-0 left-0 w-2"
                style={{ background: `linear-gradient(90deg, ${spineFor(i).dark}, ${spineFor(i).base})` }}
                aria-hidden="true"
              />
              <CardBody report={r} />
            </li>
          ))}
        </ul>

        {/* Desktop: the shelf */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative hidden overflow-hidden rounded-3xl border border-subtle-border px-6 pb-10 pt-10 sm:block lg:px-12"
          style={{
            backgroundColor: '#FDFBF7',
            backgroundImage: 'radial-gradient(circle, rgba(36,80,55,0.11) 1px, transparent 1.2px)',
            backgroundSize: '22px 22px',
          }}
        >
          <div
            className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(197,155,39,0.14), transparent 70%)' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(106,180,62,0.10), transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 items-end gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-14">
            {/* Shelf */}
            <div className="mx-auto w-full max-w-[520px]">
              <ul className="flex items-end justify-center gap-2 px-4 pt-12 md:gap-3">
                {ANNUAL_REPORTS.map((r, i) => (
                  <li key={r.url} className="relative">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Download ${r.title}, PDF ${r.size}`}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      className="relative block origin-bottom rounded-[3px] outline-none transition-transform duration-300 ease-out hover:-translate-y-6 hover:-rotate-2 focus-visible:-translate-y-6 focus-visible:-rotate-2 focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDFBF7] motion-reduce:transition-none"
                    >
                      <Spine report={r} index={i} />
                      {r.latest && (
                        <span
                          className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-deep-charcoal"
                          style={{ background: 'linear-gradient(180deg, #F3DC92, #C59B27)' }}
                        >
                          Latest
                        </span>
                      )}
                    </a>
                    <span
                      className={
                        active === i
                          ? 'pointer-events-none absolute -bottom-3 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-ochre-gold opacity-100 transition-opacity duration-300'
                          : 'pointer-events-none absolute -bottom-3 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-ochre-gold opacity-0 transition-opacity duration-300'
                      }
                      aria-hidden="true"
                    />
                  </li>
                ))}
              </ul>

              {/* Wooden ledge */}
              <div className="relative -mx-2 -mt-px" aria-hidden="true">
                <div
                  className="h-2 rounded-t-sm border-t border-white/40"
                  style={{
                    background: 'linear-gradient(180deg, #D8B27C 0%, #C99F68 100%)',
                    transform: 'perspective(200px) rotateX(35deg)',
                    transformOrigin: 'bottom',
                  }}
                />
                <div
                  className="h-4 rounded-b-md"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(90,55,20,0.10) 0 2px, transparent 2px 11px), linear-gradient(180deg, #B48650 0%, #9C7040 55%, #7F582C 100%)',
                    boxShadow: '0 14px 18px -8px rgba(70,45,20,0.38), 0 2px 3px rgba(70,45,20,0.25)',
                  }}
                />
              </div>
            </div>

            {/* Cover card */}
            <div className="mx-auto w-full max-w-[560px] xl:max-w-none xl:min-h-[300px]">
              <motion.div
                key={current.url}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="rounded-2xl border border-subtle-border bg-white/95 p-6 shadow-card"
              >
                <CardBody report={current} />
              </motion.div>
              <p className="mt-3 font-sans text-xs text-stone-slate">
                Hover or tab through the spines to open a report; select a spine to download the PDF.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
