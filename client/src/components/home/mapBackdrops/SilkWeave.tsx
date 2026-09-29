import { memo } from 'react';

// "Silk Weave" map backdrop — the card becomes a length of handloom silk the
// glass map is laid upon. A plain (tabby) weave in shot-silk colours — sage
// warp, gold weft, like dhoop-chhaon cloth — gathers in the corners and melts
// away toward the centre. A single gold zari thread sweeps down through the
// lower-left corner and settles into the top line of a Kanjeevaram-style temple
// border along the hem, and every so often a glint of light runs along it.
//
// Performance: everything is static SVG (two tiny <pattern> tiles, three
// masked rects, a patterned hem) painted once. The only motion is the glint,
// an 80×20 px layer moved purely by composited transform/opacity: a rotation
// about the thread's own circle centre while it is on the arc, then a
// translation once it has joined the straight border line.

type View = 'world' | 'india';

const FOREST = '#133324';
// Shot-silk palette: deep-teal warp, copper weft (zari stays gold), on a warm
// champagne ground — the complementary warmth makes the green glass map pop.
const SAGE = '#1F6058';
const GOLD = '#B5742A';
const GOLD_LIGHT = '#E9D28B';

// ── Plain weave: 8 warp × 8 weft threads on a 6 px pitch, one 48 px tile ──
// Each thread shows as a short float over every other crossing (dash pattern),
// the warp floats filling exactly the gaps the weft leaves, so the corners read
// as real woven cloth. Threads wander off the grid and vary in weight and dye
// so the repeat never looks machine-made.
const TILE = 48;
const PITCH = 6;
const FLOAT = 4.8;
const DASH = `${FLOAT} ${PITCH * 2 - FLOAT}`;
const ON_EVEN = -(PITCH - FLOAT) / 2; // float centred on crossings 0, 2, 4…
const ON_ODD = ON_EVEN - PITCH; // float centred on crossings 1, 3, 5…

// [offset across the tile, stroke width, opacity]
const WARP: ReadonlyArray<readonly [number, number, number]> = [
  [3.3, 1.2, 0.26], [8.8, 1.4, 0.31], [15.2, 1.1, 0.23], [20.7, 1.35, 0.3],
  [27.1, 1.5, 0.33], [33.4, 1.15, 0.25], [38.8, 1.35, 0.29], [45.1, 1.05, 0.22],
];
const WEFT: ReadonlyArray<readonly [number, number, number]> = [
  [3.2, 1.35, 0.58], [8.7, 1.2, 0.48], [15.1, 1.55, 0.64], [21.3, 1.25, 0.52],
  [26.8, 1.45, 0.6], [33.2, 1.15, 0.46], [38.9, 1.5, 0.62], [45, 1.3, 0.54],
];

// Slubs — thicker runs of hand-spun yarn — on a larger, off-beat tile
// (39 × 28 pitches) so they never line up with the weave repeat.
const SLUB_W = 234;
const SLUB_H = 168;
const WEFT_SLUBS = ['M12 27H31', 'M139 99H152', 'M189 141H214', 'M58 153H71', 'M200 33H209'];
const WARP_SLUBS = ['M99 40V57', 'M171 9V22', 'M33 110V124'];

// ── Zari thread geometry (px, inside a 600 × 560 box pinned bottom-left) ──
// A circular arc, so the glint can follow it exactly with a rotation about
// the circle centre. It is tangent to the hem's top zari line at (420, 537).
const CX = 420;
const CY = -4;
const R = 541;
const arcFrom = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `M${(CX - r * Math.sin(a)).toFixed(2)} ${(CY + r * Math.cos(a)).toFixed(2)}`;
};
const ZARI = `${arcFrom(R, 60)}A${R} ${R} 0 0 0 ${CX} ${CY + R}H600`;
// A single loose filament riding just inside the cord, fading before the hem.
const ZARI_FINE = `${arcFrom(R - 5, 60)}A${R - 5} ${R - 5} 0 0 0 ${(CX - (R - 5) * Math.sin(0.35)).toFixed(2)} ${(CY + (R - 5) * Math.cos(0.35)).toFixed(2)}`;
// The glint: a short arc centred on the tangent point, ±4° of the circle.
const G = 4;
const gx = R * Math.sin((G * Math.PI) / 180);
const gy = CY + R * Math.cos((G * Math.PI) / 180);
const GLINT = `M${(CX - gx).toFixed(2)} ${gy.toFixed(2)}A${R} ${R} 0 0 0 ${(CX + gx).toFixed(2)} ${gy.toFixed(2)}`;

// Glint timing: 28 s cycle, ~17 s of travel at a constant ~52 px/s — 58° of
// arc (≈548 px) then 360 px along the hem — then it rests.
const CSS = `
@keyframes silkweave-glint-arc {
  0% { transform: rotate(58deg); }
  37.4%, 100% { transform: rotate(0deg); }
}
@keyframes silkweave-glint-run {
  0% { transform: translateX(0); opacity: 0; }
  5% { opacity: 1; }
  37.4% { transform: translateX(0); }
  50% { opacity: 1; }
  62%, 100% { transform: translateX(360px); opacity: 0; }
}
.silkweave-glint-arc {
  transform-origin: 40px -531px;
  animation: silkweave-glint-arc 28s linear 3s infinite both;
  will-change: transform;
}
.silkweave-glint-run {
  opacity: 0;
  animation: silkweave-glint-run 28s linear 3s infinite both;
  will-change: transform, opacity;
}
@media (prefers-reduced-motion: reduce) {
  .silkweave-glint-arc, .silkweave-glint-run { animation: none !important; }
  .silkweave-glint-run { opacity: 0 !important; }
}
`;

// Ivory ground with a warm-gold breath in the top-right and a sage one in the
// bottom-left; the centre stays the palest so the map sits in light.
const GROUND = [
  'radial-gradient(ellipse 60% 75% at 100% 0%, rgba(240,190,120,0.30), rgba(240,190,120,0) 72%)',
  'radial-gradient(ellipse 55% 70% at 0% 100%, rgba(31,96,88,0.10), rgba(31,96,88,0) 72%)',
  'radial-gradient(ellipse 78% 72% at 50% 46%, #FFF8EE 0%, #FBEFDC 58%, #F5E4C8 100%)',
].join(',');

// Silk sheen: two soft diagonal bands of light across the cloth — one ivory
// (lifting the weave), one faintly gold (the shot-silk colour change).
const SHEEN =
  'linear-gradient(112deg, rgba(253,251,247,0) 14%, rgba(253,251,247,0.7) 27%, rgba(253,251,247,0) 40%, ' +
  'rgba(240,190,120,0) 60%, rgba(240,190,120,0.18) 71%, rgba(240,190,120,0) 82%)';

// India view: a soft warm pool of light behind the subcontinent.
const INDIA_LIGHT = 'radial-gradient(ellipse 34% 50% at 50% 50%, rgba(240,190,120,0.28), rgba(240,190,120,0) 70%)';

const Weave = memo(function Weave() {
  return (
    <svg className="absolute inset-0 block h-full w-full" focusable="false" aria-hidden="true">
      <defs>
        <pattern id="silkweave-warp" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={SAGE} strokeLinecap="round" strokeDasharray={DASH}>
            {WARP.map(([x, w, o], i) => (
              <path key={i} d={`M${x} 0V${TILE}`} strokeWidth={w} strokeOpacity={o} strokeDashoffset={i % 2 ? ON_ODD : ON_EVEN} />
            ))}
          </g>
        </pattern>
        <pattern id="silkweave-weft" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={GOLD} strokeLinecap="round" strokeDasharray={DASH}>
            {WEFT.map(([y, w, o], j) => (
              <path key={j} d={`M0 ${y}H${TILE}`} strokeWidth={w} strokeOpacity={o} strokeDashoffset={j % 2 ? ON_EVEN : ON_ODD} />
            ))}
          </g>
        </pattern>
        <pattern id="silkweave-slub" width={SLUB_W} height={SLUB_H} patternUnits="userSpaceOnUse">
          <g fill="none" strokeLinecap="round" strokeWidth="2">
            {WEFT_SLUBS.map((d) => (
              <path key={d} d={d} stroke={GOLD} strokeOpacity=".5" />
            ))}
            {WARP_SLUBS.map((d) => (
              <path key={d} d={d} stroke={SAGE} strokeOpacity=".42" />
            ))}
          </g>
        </pattern>

        {/* Calm centre, cloth in the corners */}
        <radialGradient id="silkweave-fade" cx=".5" cy=".5" r=".72">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".4" stopColor="#fff" stopOpacity="0" />
          <stop offset=".74" stopColor="#fff" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </radialGradient>
        {/* Shot silk: the sage warp leads on the left, the gold weft on the right */}
        <linearGradient id="silkweave-shot-warp" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".4" />
        </linearGradient>
        <linearGradient id="silkweave-shot-weft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".3" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <mask id="silkweave-mask-warp">
          <rect width="100%" height="100%" fill="url(#silkweave-fade)" />
          <rect width="100%" height="100%" fill="url(#silkweave-shot-warp)" />
        </mask>
        <mask id="silkweave-mask-weft">
          <rect width="100%" height="100%" fill="url(#silkweave-fade)" />
          <rect width="100%" height="100%" fill="url(#silkweave-shot-weft)" />
        </mask>
      </defs>

      <rect width="100%" height="100%" fill="url(#silkweave-weft)" mask="url(#silkweave-mask-weft)" />
      <rect width="100%" height="100%" fill="url(#silkweave-warp)" mask="url(#silkweave-mask-warp)" />
      <rect width="100%" height="100%" fill="url(#silkweave-slub)" mask="url(#silkweave-mask-weft)" />
    </svg>
  );
});

// Hem + zari thread share one box pinned to the bottom-left, scaled per
// breakpoint (with its width compensated so the hem always spans the card),
// which keeps the thread landing exactly on the border's top line at every size.
const Hem = memo(function Hem() {
  return (
    <div className="absolute bottom-0 left-0 h-[560px] w-[166.67%] origin-bottom-left scale-[0.6] sm:w-[125%] sm:scale-[0.8] lg:w-full lg:scale-100">
      {/* Kanjeevaram-style temple border along the hem */}
      <svg className="absolute bottom-0 left-0 block h-[26px] w-full" focusable="false" aria-hidden="true">
        <defs>
          <linearGradient id="silkweave-temple-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={GOLD_LIGHT} stopOpacity=".75" />
            <stop offset="1" stopColor={GOLD} stopOpacity=".45" />
          </linearGradient>
          <pattern id="silkweave-temple" width="30" height="26" patternUnits="userSpaceOnUse">
            {/* stepped temple tower in zari, a bead at its finial */}
            <path
              d="M7.5 18V14.5H10V11H12.5V7.5H17.5V11H20V14.5H22.5V18Z"
              fill="url(#silkweave-temple-gold)"
              stroke={GOLD}
              strokeOpacity=".5"
              strokeWidth=".6"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="5.2" r="1.15" fill={GOLD} fillOpacity=".7" />
            {/* small sage lozenge between the towers */}
            <path d="M0 10.2L1.7 13L0 15.8L-1.7 13ZM30 10.2L31.7 13L30 15.8L28.3 13Z" fill={SAGE} fillOpacity=".32" />
          </pattern>
          <linearGradient id="silkweave-hem-fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset=".32" stopColor="#fff" stopOpacity=".6" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".42" />
            <stop offset=".68" stopColor="#fff" stopOpacity=".6" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="silkweave-hem-mask">
            <rect width="100%" height="100%" fill="url(#silkweave-hem-fade)" />
          </mask>
        </defs>
        <g mask="url(#silkweave-hem-mask)">
          <rect y="18" width="100%" height="4.5" fill={SAGE} fillOpacity=".14" />
          <rect width="100%" height="26" fill="url(#silkweave-temple)" />
          <g fill="none" strokeLinecap="round">
            <line x1="0" x2="100%" y1="3" y2="3" stroke={GOLD} strokeWidth="1.3" strokeOpacity=".58" />
            <line x1="0" x2="100%" y1="20.25" y2="20.25" stroke={GOLD} strokeWidth=".9" strokeOpacity=".5" />
            <line x1="0" x2="100%" y1="24.8" y2="24.8" stroke={SAGE} strokeWidth=".8" strokeOpacity=".35" />
          </g>
        </g>
      </svg>

      {/* The zari thread: a twisted gold cord (diagonal twist stripes) that
          settles into the hem's top line, with a hair of shadow beneath it */}
      <svg className="absolute left-0 top-0 block h-[560px] w-[600px] overflow-visible" viewBox="0 0 600 560" focusable="false" aria-hidden="true">
        <defs>
          <pattern id="silkweave-twist" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <rect width="3.4" height="3.4" fill={GOLD} />
            <rect width="1.35" height="3.4" fill={GOLD_LIGHT} />
          </pattern>
          <linearGradient id="silkweave-zari-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".85" />
            <stop offset=".7" stopColor="#fff" stopOpacity=".6" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="silkweave-zari-mask" maskUnits="userSpaceOnUse" x="-100" y="0" width="800" height="600">
            <rect x="-100" y="0" width="800" height="600" fill="url(#silkweave-zari-fade)" />
          </mask>
        </defs>
        <g fill="none" strokeLinecap="round" mask="url(#silkweave-zari-mask)">
          <path d={ZARI} transform="translate(.6 1.5)" stroke={FOREST} strokeOpacity=".1" strokeWidth="2.6" />
          <path d={ZARI_FINE} stroke={GOLD} strokeOpacity=".35" strokeWidth=".6" />
          <path d={ZARI} stroke="url(#silkweave-twist)" strokeWidth="2.2" />
        </g>
      </svg>

      {/* Travelling glint (composited transform/opacity only) */}
      <div className="silkweave-glint-run absolute left-[380px] top-[527px] h-[20px] w-[80px]">
        <div className="silkweave-glint-arc h-full w-full">
          <svg className="block h-full w-full overflow-visible" viewBox="380 527 80 20" focusable="false" aria-hidden="true">
            <defs>
              <linearGradient id="silkweave-glint-aura" gradientUnits="userSpaceOnUse" x1={CX - gx} y1="0" x2={CX + gx} y2="0">
                <stop offset="0" stopColor={GOLD} stopOpacity="0" />
                <stop offset=".5" stopColor={GOLD} stopOpacity=".38" />
                <stop offset="1" stopColor={GOLD} stopOpacity="0" />
              </linearGradient>
              <linearGradient id="silkweave-glint-core" gradientUnits="userSpaceOnUse" x1={CX - gx} y1="0" x2={CX + gx} y2="0">
                <stop offset="0" stopColor={GOLD_LIGHT} stopOpacity="0" />
                <stop offset=".5" stopColor="#FFF8E1" stopOpacity="1" />
                <stop offset="1" stopColor={GOLD_LIGHT} stopOpacity="0" />
              </linearGradient>
            </defs>
            <g fill="none" strokeLinecap="round">
              <path d={GLINT} stroke="url(#silkweave-glint-aura)" strokeWidth="5" />
              <path d={GLINT} stroke="url(#silkweave-glint-core)" strokeWidth="1.6" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
});

const SilkWeave = ({ view }: { view: View }) => (
  <div className="absolute inset-0 h-full w-full" style={{ background: GROUND }}>
    <style>{CSS}</style>
    <Weave />
    <div className="absolute inset-0" style={{ background: SHEEN }} />
    <div
      className={`absolute inset-0 transition-opacity duration-700 ease-out ${view === 'india' ? 'opacity-100' : 'opacity-0'}`}
      style={{ background: INDIA_LIGHT }}
    />
    <Hem />
  </div>
);

export default memo(SilkWeave);
