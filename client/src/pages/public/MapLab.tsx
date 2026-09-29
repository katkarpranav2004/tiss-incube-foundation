import { useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import WorldMapExplorer, { type MapBackdrop } from '../../components/home/WorldMapExplorer';
import SilkWeave from '../../components/home/mapBackdrops/SilkWeave';
import DawnRays from '../../components/home/mapBackdrops/DawnRays';
import ContourFlow from '../../components/home/mapBackdrops/ContourFlow';

const OPTIONS: { key: string; name: string; Backdrop?: MapBackdrop }[] = [
  { key: 'none', name: 'Current (plain)' },
  { key: 'weave', name: 'Silk Weave', Backdrop: SilkWeave },
  { key: 'rays', name: 'Dawn Rays', Backdrop: DawnRays },
  { key: 'contour', name: 'Contour Flow', Backdrop: ContourFlow },
];

/** Dev-only comparison page for the map-card backdrops (/map-lab?bg=<key>). */
const MapLab = () => {
  const [params, setParams] = useSearchParams();
  const index = Math.max(0, OPTIONS.findIndex((o) => o.key === params.get('bg')));
  const current = OPTIONS[index];

  return (
    <div className="min-h-screen bg-warm-alabaster pb-20">
      <div className="sticky top-20 z-30 border-b border-subtle-border bg-warm-ivory/95">
        <div className="mx-auto flex max-w-5xl items-center gap-3 overflow-x-auto px-5 py-2.5">
          <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-widest text-[#85650F]">Map backdrop lab</span>
          {OPTIONS.map((o, i) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={i === index}
              onClick={() => setParams({ bg: o.key }, { replace: true })}
              className={clsx(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                i === index
                  ? 'border-foundation-green bg-foundation-green text-warm-ivory'
                  : 'border-subtle-border bg-white text-foundation-dark hover:border-brand-green/50'
              )}
            >
              {i}. {o.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-10 w-full max-w-4xl px-5">
        <div className="rounded-2xl shadow-[0_40px_90px_-40px_rgba(19,51,36,0.28),0_2px_6px_-3px_rgba(19,51,36,0.08)]">
          <WorldMapExplorer key={current.key} Backdrop={current.Backdrop} />
        </div>
        <p className="mt-6 text-center text-sm text-stone-slate">Hover India on the map to see the backdrop behind the India view too.</p>
      </div>
    </div>
  );
};

export default MapLab;
