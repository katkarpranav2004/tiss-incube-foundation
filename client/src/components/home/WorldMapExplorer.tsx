import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ComponentType, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ComposableMap, Geographies, Marker } from 'react-simple-maps';
import type { GeoJsonObject } from 'geojson';
import indiaTopologyRaw from '../../data/geo/india-states-110m.json';
import indiaOutlineRaw from '../../data/geo/india-country-outline.json';
import { INDIA_HIT, WORLD_IMAGE, projectToImage } from '../../data/geo/worldMapImage';

const indiaTopology = indiaTopologyRaw as unknown as GeoJsonObject;
const indiaOutline = indiaOutlineRaw as unknown as GeoJsonObject;
import {
  indiaStatePins,
  indiaSummary,
  worldRegions,
  KIND_LABEL,
  type PinItem,
  type RegionPin,
} from '../../data/mapExplorerData';

type View = 'world' | 'india';
type EnterHandler = (id: string, isIndia: boolean, e: ReactMouseEvent) => void;

const KIND_DOT: Record<PinItem['kind'], string> = {
  venture: 'bg-brand-green',
  partnership: 'bg-ochre-gold',
  programme: 'bg-foundation-green',
};

const DRILL_DELAY = 450;
const EASE = [0.22, 1, 0.36, 1] as const;

// Pin positions on the world image, as percentages so they track the image at
// any rendered size. Computed once at module load — nothing projects at runtime.
const toPct = (coords: [number, number]) => {
  const [x, y] = projectToImage(coords);
  return { left: (x / WORLD_IMAGE.width) * 100, top: (y / WORLD_IMAGE.height) * 100 };
};
const WORLD_PINS = worldRegions.map((r, i) => ({ id: r.id, name: r.name, delay: -i * 0.4, ...toPct(r.coordinates) }));
const INDIA_PIN = toPct(indiaSummary.coordinates);

function PinDot({ color, size, delay = 0 }: { color: string; size: number; delay?: number }) {
  return (
    <span className="relative block" style={{ width: size, height: size }}>
      <span className="map-pulse absolute inset-0 rounded-full" style={{ background: color, animationDelay: `${delay}s` }} />
      <span
        className="relative block h-full w-full rounded-full border-[1.5px] border-warm-ivory shadow-[0_1px_4px_rgba(19,51,36,0.35)]"
        style={{ background: color }}
      />
    </span>
  );
}

function SvgPulse({ color, size = 6 }: { color: string; size?: number }) {
  return (
    <g>
      <circle className="map-pulse-svg" r={size} fill={color} fillOpacity={0.35} />
      <circle r={size * 0.55} fill={color} stroke="#FDFBF7" strokeWidth={1.5} />
    </g>
  );
}

function TooltipCard({ region }: { region: RegionPin }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.18, ease: EASE }}
      className="w-[26rem] max-w-[88vw] overflow-hidden rounded-xl border border-subtle-border bg-warm-ivory p-4 shadow-xl"
    >
      <p className="text-sm font-serif font-bold text-foundation-dark">{region.name}</p>
      <div className="mt-2.5 space-y-3">
        {region.items.map((item, i) => (
          <div key={i} className="border-t border-subtle-border pt-3 first:border-t-0 first:pt-0">
            <div className="flex items-center gap-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-foundation-green">
              <span className={`h-1.5 w-1.5 rounded-full ${KIND_DOT[item.kind]}`} />
              {KIND_LABEL[item.kind]}
              {item.year && <span className="text-stone-slate">· {item.year}</span>}
            </div>

            {item.story ? (
              <div className="mt-1.5 flex gap-2">
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-[14px] text-ochre-gold">format_quote</span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-foundation-green">{item.title}</p>
                  <p className="mt-0.5 font-serif text-[13.5px] font-semibold italic leading-snug text-foundation-dark">
                    {item.headline}
                  </p>
                  {/* With several stories in one card, only the first is shown in full so the card always fits (it isn't scrollable on hover). */}
                  <p className={`mt-1 text-[11.5px] leading-relaxed text-stone-slate ${i > 0 && region.items.length > 1 ? 'line-clamp-3' : ''}`}>
                    {item.story}
                  </p>
                  {item.place && (
                    <p className="mt-1.5 flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider text-stone-slate/70">
                      <span className="material-symbols-outlined text-[11px]">location_on</span>
                      {item.place}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <>
                <p className="mt-1 text-xs font-semibold text-foundation-dark">
                  {item.title}
                  {item.place && <span className="font-normal text-stone-slate"> — {item.place}</span>}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-stone-slate">{item.note}</p>
              </>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// The world view is the provided glass-green map image with an aligned India
// hit area and HTML pins layered on top. Memoized so pointer tracking on the
// parent never re-renders it.
const WorldMapView = memo(function WorldMapView({
  onEnter,
  onLeave,
}: {
  onEnter: EnterHandler;
  onLeave: () => void;
}) {
  const { width, height } = WORLD_IMAGE;
  return (
    // Size container: the inner box is the largest image-shaped rectangle that
    // fits, so pins (in %) and the SVG overlay stay locked to the image.
    <div className="flex h-full w-full items-center justify-center px-3 py-4 sm:px-6" style={{ containerType: 'size' }}>
      <motion.div
        className="relative"
        style={{
          width: `min(100cqw, calc(100cqh * ${width / height}))`,
          aspectRatio: `${width} / ${height}`,
          transformOrigin: `${INDIA_PIN.left}% ${INDIA_PIN.top}%`,
        }}
        initial={{ opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.6 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <img
          src="/map/world-glass-1600.webp"
          srcSet="/map/world-glass-960.webp 960w, /map/world-glass-1600.webp 1551w"
          sizes="(min-width: 1280px) 1100px, 100vw"
          width={width}
          height={height}
          alt="World map"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none"
        />

        <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id="india-glow">
              <stop offset="0%" stopColor="#C59B27" stopOpacity="0.4" />
              <stop offset="55%" stopColor="#C59B27" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#C59B27" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Invisible hit area following the artwork's India (the image is stylised, so no outline is drawn) */}
          <path
            d={INDIA_HIT}
            fill="transparent"
            onMouseEnter={(e) => onEnter('india', true, e)}
            onMouseLeave={onLeave}
            onClick={(e) => onEnter('india', true, e)}
            className="peer cursor-pointer"
          />
          <circle
            cx={(INDIA_PIN.left / 100) * width}
            cy={(INDIA_PIN.top / 100) * height}
            r={78}
            fill="url(#india-glow)"
            className="pointer-events-none opacity-0 transition-opacity duration-500 peer-hover:opacity-100"
          />
        </svg>

        {WORLD_PINS.map((pin) => (
          <button
            key={pin.id}
            type="button"
            aria-label={pin.name}
            onMouseEnter={(e) => onEnter(pin.id, false, e)}
            onMouseLeave={onLeave}
            onClick={(e) => onEnter(pin.id, false, e)}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2 transition-transform duration-300 ease-out hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
            style={{ left: `${pin.left}%`, top: `${pin.top}%` }}
          >
            <PinDot color="#6ab43e" size={11} delay={pin.delay} />
          </button>
        ))}

        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${INDIA_PIN.left}%`, top: `${INDIA_PIN.top}%` }}
        >
          <PinDot color="#C59B27" size={15} />
        </span>
      </motion.div>
    </div>
  );
});

// India drill-down, styled to match the glass-green world image. Split into
// stacked layers so a hover only touches what changes: the shadow and gloss
// are static, the state paths are generated once, and the hovered state is
// highlighted with a one-line CSS rule instead of re-rendering every path.
const INDIA_PROJECTION = { center: [82.8, 22.6] as [number, number], scale: 950 };
const IndiaLayer = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <ComposableMap
    projection="geoMercator"
    projectionConfig={INDIA_PROJECTION}
    width={760}
    height={700}
    className={`absolute inset-0 h-full w-full ${className}`}
  >
    {children}
  </ComposableMap>
);

const IndiaStaticBackdrop = memo(function IndiaStaticBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 translate-y-[6px] opacity-40 blur-[6px] will-change-transform">
      <IndiaLayer>
        <Geographies geography={indiaOutline}>
          {({ geographies, path }) => geographies.map((geo) => <path key={geo.rsmKey} d={path(geo) ?? undefined} fill="#4f7d3c" />)}
        </Geographies>
      </IndiaLayer>
    </div>
  );
});

const IndiaStates = memo(function IndiaStates({
  stateIdByName,
  onEnter,
  onLeave,
}: {
  stateIdByName: Record<string, string>;
  onEnter: EnterHandler;
  onLeave: () => void;
}) {
  return (
    <IndiaLayer>
      <Geographies geography={indiaTopology}>
        {({ geographies, path }) =>
          geographies.map((geo) => {
            const pinId = stateIdByName[(geo.properties?.NAME_1 as string) ?? ''];
            return (
              <path
                key={geo.rsmKey}
                d={path(geo) ?? undefined}
                data-pin={pinId}
                onMouseEnter={pinId ? (e) => onEnter(pinId, false, e) : undefined}
                onMouseLeave={pinId ? onLeave : undefined}
                className={
                  pinId
                    ? 'cursor-pointer fill-[#b3d69b] stroke-[#f4faf0] transition-[fill] duration-300 hover:fill-[#8cc26a]'
                    : 'fill-[#d9ebce] stroke-[#f4faf0]'
                }
                strokeWidth={0.9}
                strokeLinejoin="round"
              />
            );
          })
        }
      </Geographies>
    </IndiaLayer>
  );
});

const IndiaGloss = memo(function IndiaGloss() {
  return (
    <IndiaLayer className="pointer-events-none">
      <defs>
        <linearGradient id="india-gloss" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Geographies geography={indiaOutline}>
        {({ geographies, path }) =>
          geographies.map((geo) => (
            <path key={geo.rsmKey} d={path(geo) ?? undefined} fill="url(#india-gloss)" stroke="#6f9f57" strokeWidth={1.3} strokeLinejoin="round" />
          ))
        }
      </Geographies>
    </IndiaLayer>
  );
});

const IndiaPins = memo(function IndiaPins({
  hoveredId,
  onEnter,
  onLeave,
}: {
  hoveredId: string | null;
  onEnter: EnterHandler;
  onLeave: () => void;
}) {
  return (
    <IndiaLayer className="pointer-events-none">
      {indiaStatePins.map((pin) => (
        <Marker
          key={pin.id}
          coordinates={pin.coordinates}
          onMouseEnter={(e) => onEnter(pin.id, false, e)}
          onMouseLeave={onLeave}
          className="pointer-events-auto cursor-pointer"
        >
          <SvgPulse color={hoveredId === pin.id ? '#C59B27' : '#3f8a2a'} size={5.5} />
        </Marker>
      ))}
    </IndiaLayer>
  );
});

const IndiaMapView = memo(function IndiaMapView({
  hoveredId,
  stateIdByName,
  onEnter,
  onLeave,
}: {
  hoveredId: string | null;
  stateIdByName: Record<string, string>;
  onEnter: EnterHandler;
  onLeave: () => void;
}) {
  return (
    <div className="relative h-full w-full">
      {hoveredId && <style>{`[data-pin="${hoveredId}"]{fill:#8cc26a}`}</style>}
      <IndiaStaticBackdrop />
      <IndiaStates stateIdByName={stateIdByName} onEnter={onEnter} onLeave={onLeave} />
      <IndiaGloss />
      <IndiaPins hoveredId={hoveredId} onEnter={onEnter} onLeave={onLeave} />
    </div>
  );
});

/** A decorative layer painted behind both the world and India views. */
export type MapBackdrop = ComponentType<{ view: View }>;

const WorldMapExplorer = ({ Backdrop }: { Backdrop?: MapBackdrop } = {}) => {
  const [view, setView] = useState<View>('world');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const drillTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allRegions = useMemo<Record<string, RegionPin>>(() => {
    const map: Record<string, RegionPin> = { india: indiaSummary };
    worldRegions.forEach((r) => (map[r.id] = r));
    indiaStatePins.forEach((r) => (map[r.id] = r));
    return map;
  }, []);

  const stateIdByName = useMemo(() => {
    const map: Record<string, string> = {};
    indiaStatePins.forEach((p) => (map[p.stateId] = p.id));
    return map;
  }, []);

  // Tooltip follows the pointer by writing a transform straight to the DOM —
  // no React state per mouse pixel, so hovering never re-renders the map.
  const placeTooltip = useCallback(() => {
    frame.current = 0;
    const el = tooltipRef.current;
    const box = viewportRef.current;
    if (!el || !box) return;
    const bw = box.clientWidth;
    const bh = box.clientHeight;
    const tw = el.offsetWidth || 320;
    const th = el.offsetHeight || 160;
    const { x, y } = pointer.current;
    const M = 12;
    const rawLeft = x > bw - tw - 24 ? x - tw - 18 : x + 18;
    const rawTop = y > bh - th - 24 ? y - th - 14 : y - 30;
    const left = Math.min(Math.max(rawLeft, M), Math.max(bw - tw - M, M));
    const top = Math.min(Math.max(rawTop, M), Math.max(bh - th - M, M));
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }, []);

  const trackPointer = useCallback(
    (e: ReactMouseEvent) => {
      const bounds = viewportRef.current?.getBoundingClientRect();
      if (!bounds) return;
      pointer.current = { x: e.clientX - bounds.left, y: e.clientY - bounds.top };
      if (!frame.current) frame.current = requestAnimationFrame(placeTooltip);
    },
    [placeTooltip]
  );

  const clearDrillTimer = useCallback(() => {
    if (drillTimer.current) {
      clearTimeout(drillTimer.current);
      drillTimer.current = null;
    }
  }, []);

  const scheduleDrillIntoIndia = useCallback(() => {
    clearDrillTimer();
    drillTimer.current = setTimeout(() => {
      setView('india');
      setHoveredId(null);
    }, DRILL_DELAY);
  }, [clearDrillTimer]);

  const handleEnter = useCallback<EnterHandler>(
    (id, isIndia, e) => {
      trackPointer(e);
      setHoveredId(id);
      if (isIndia) scheduleDrillIntoIndia();
    },
    [trackPointer, scheduleDrillIntoIndia]
  );

  const handleLeave = useCallback(() => {
    clearDrillTimer();
    setHoveredId(null);
  }, [clearDrillTimer]);

  const backToWorld = useCallback(() => {
    clearDrillTimer();
    setView('world');
    setHoveredId(null);
  }, [clearDrillTimer]);

  const hovered = hoveredId ? allRegions[hoveredId] : null;

  // Re-place once the new tooltip content is mounted and measurable.
  useLayoutEffect(() => {
    if (hovered) placeTooltip();
  }, [hovered, placeTooltip]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-subtle-border bg-gradient-to-br from-warm-alabaster to-parchment">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle-border bg-warm-ivory/70 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-brand-green">public</span>
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-foundation-green">
            {view === 'world' ? 'Global Presence' : 'India — Ventures & Partnerships'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-3 sm:flex">
            {(Object.keys(KIND_LABEL) as PinItem['kind'][]).map((k) => (
              <span key={k} className="flex items-center gap-1.5 font-mono text-[10px] text-stone-slate">
                <span className={`h-1.5 w-1.5 rounded-full ${KIND_DOT[k]}`} />
                {KIND_LABEL[k]}
              </span>
            ))}
          </div>
          <AnimatePresence>
            {view === 'india' && (
              <motion.button
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                onClick={backToWorld}
                className="inline-flex items-center gap-1 rounded-md border border-subtle-border bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-foundation-green transition-colors hover:border-brand-green"
              >
                <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                World Map
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="px-5 pt-3 text-center text-[11px] text-stone-slate sm:hidden">
        Tap a pin to see local ventures & partnerships.
      </p>

      {/* Map viewport */}
      <div
        ref={viewportRef}
        className="relative h-[250px] sm:h-[460px] lg:h-[560px]"
        onMouseMove={trackPointer}
        onMouseLeave={view === 'india' ? handleLeave : undefined}
      >
        {Backdrop && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <Backdrop view={view} />
          </div>
        )}
        <AnimatePresence mode="wait">
          {view === 'world' ? (
            <motion.div key="world" className="absolute inset-0" exit={{ opacity: 1 }}>
              <WorldMapView onEnter={handleEnter} onLeave={handleLeave} />
            </motion.div>
          ) : (
            <motion.div
              key="india"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="absolute inset-0"
            >
              <IndiaMapView hoveredId={hoveredId} stateIdByName={stateIdByName} onEnter={handleEnter} onLeave={handleLeave} />
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={tooltipRef} className="pointer-events-none absolute left-0 top-0 z-20 will-change-transform">
          <AnimatePresence>{hovered && <TooltipCard region={hovered} />}</AnimatePresence>
        </div>

        {view === 'world' && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-subtle-border bg-warm-ivory/90 px-3.5 py-1.5 font-mono text-[10px] text-stone-slate shadow-sm sm:block">
            Hover a pin — hover <span className="font-bold text-foundation-green">India</span> to explore it region by region
          </div>
        )}
      </div>
    </div>
  );
};

export default WorldMapExplorer;
