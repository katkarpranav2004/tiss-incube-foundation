import { memo } from 'react';
import type { CSSProperties } from 'react';

/**
 * "Dawn Rays" — first light behind the world.
 *
 * A pale sun rises from just below the bottom-centre of the map viewport, with
 * a sundial ring of fine ticks and a string of zari-like pearls around it, and
 * a fan of ultra-soft gold rays (broad shafts alternating with fine tapering
 * needles) opening into the sky. The top corners keep a cool sage wash and a
 * few last stars of the night. The centre is veiled so the map stays the hero.
 *
 * Geometry is expressed in container-query units of the viewport height, so the
 * sun peeks the same fraction of the card at every size: the fan lives in one
 * SVG whose 3000×1500 viewBox maps to 300cqh × 150cqh (1 unit = 1/1000 of the
 * viewport height), with the ray origin at its bottom-centre, 22cqh below the
 * viewport's bottom edge.
 *
 * Performance: everything is static SVG/CSS painted once. The only motion is a
 * 68s ±1.1° sway of the whole fan layer, a 26s glow breath and two slow star
 * twinkles — all transform/opacity on their own compositor layers, all stopped
 * under prefers-reduced-motion. In the India view the sun rises a touch.
 */

type View = 'world' | 'india';

// Palette
const FOREST = '#133324';
const SAGE = '#2D5A43';
const GOLD = '#C59B27';
const GOLD_LIGHT = '#E9D28B';
const IVORY = '#FDFBF7';
const ALABASTER = '#F5F2EA';
const PARCHMENT = '#FAF8F2';

// --- Ray fan geometry (module scope: computed once, never at render) ---------

const OX = 1500;
const OY = 1500;
const STEP = 7.5; // degrees between needles; a shaft sits in every gap

const polar = (r: number, deg: number) => {
  const t = (deg * Math.PI) / 180;
  return `${(OX + r * Math.sin(t)).toFixed(1)},${(OY - r * Math.cos(t)).toFixed(1)}`;
};

// A ray is a long kite: a sliver where it leaves the sun, widest a little way
// out, then tapering to a point in the sky. `half` is the half-angle (degrees)
// at the widest point, `peak` how far along (0–1) that widest point sits.
const blade = (deg: number, r0: number, tip: number, half: number, peak: number) => {
  const rm = r0 + (tip - r0) * peak;
  const h0 = half * 0.18;
  return (
    `M${polar(r0, deg - h0)}L${polar(rm, deg - half)}L${polar(tip, deg)}` +
    `L${polar(rm, deg + half)}L${polar(r0, deg + h0)}Z`
  );
};

// Shafts sit in the gaps between needles and alternate broad / slender, mirrored
// about the vertical. Each broad shaft is drawn twice — full width plus a narrow
// core — so its edges read feathered rather than cut, with no blur filter.
const BROAD: string[] = [];
const BROAD_CORE: string[] = [];
const SLENDER: string[] = [];
const SHAFT_TIPS = [1560, 1320, 1480, 1240, 1520, 1300, 1440, 1220, 1500, 1280, 1400, 1200];
for (let k = -12; k <= 11; k++) {
  const deg = (k + 0.5) * STEP;
  const ring = Math.floor(Math.abs(deg) / STEP);
  const tip = SHAFT_TIPS[ring];
  if (ring % 2 === 0) {
    BROAD.push(blade(deg, 486, tip, 1.25, 0.42));
    BROAD_CORE.push(blade(deg, 486, tip * 0.94, 0.5, 0.42));
  } else {
    SLENDER.push(blade(deg, 486, tip, 0.55, 0.38));
  }
}

// Needles: hair-thin spindles (≈6 units at their widest) whose lengths follow a
// gentle long / short rhythm; the central one is kept short so the middle of
// the map stays quiet.
const NEEDLE_TIPS = [940, 1380, 1060, 1300, 980, 1340, 1040, 1240, 960, 1280, 1000, 1180];
const NEEDLES: string[] = [];
for (let k = -11; k <= 11; k++) {
  const tip = NEEDLE_TIPS[Math.abs(k)];
  const rm = 468 + (tip - 468) * 0.3;
  NEEDLES.push(blade(k * STEP, 468, tip, ((3 / rm) * 180) / Math.PI, 0.3));
}

const BROAD_D = BROAD.join('');
const BROAD_CORE_D = BROAD_CORE.join('');
const SLENDER_D = SLENDER.join('');
const NEEDLE_D = NEEDLES.join('');

// --- Last stars of the night (corner clusters, same 1/1000-height units) -----

const sparkle = (x: number, y: number, r: number) => {
  const k = r * 0.16;
  return (
    `M${x},${y - r}` +
    `Q${x + k},${y - k} ${x + r},${y}` +
    `Q${x + k},${y + k} ${x},${y + r}` +
    `Q${x - k},${y + k} ${x - r},${y}` +
    `Q${x - k},${y - k} ${x},${y - r}Z`
  );
};

type Star = [x: number, y: number, r: number];
// [x, y, r] — r ≥ 5 draws a four-point sparkle, smaller values a pin-prick dot.
const LEFT_STARS: Star[] = [
  [78, 74, 15],
  [196, 42, 6],
  [132, 168, 8],
  [298, 108, 3],
  [44, 232, 5],
  [236, 214, 2.4],
  [372, 46, 2.2],
  [96, 318, 2],
];
const RIGHT_STARS: Star[] = [
  [446, 92, 12],
  [322, 50, 5],
  [392, 196, 7],
  [226, 120, 2.6],
  [484, 262, 4],
  [290, 232, 2.2],
  [164, 44, 2],
  [430, 344, 2],
];

const starPaths = (stars: Star[]) => ({
  sparkles: stars.filter((s) => s[2] >= 4).map(([x, y, r]) => sparkle(x, y, r)).join(''),
  dots: stars.filter((s) => s[2] < 4),
});
const LEFT = starPaths(LEFT_STARS);
const RIGHT = starPaths(RIGHT_STARS);

// --- Styles --------------------------------------------------------------------

const CSS = `
@keyframes dawnrays-sway{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}
@keyframes dawnrays-breathe{from{opacity:.74}to{opacity:1}}
@keyframes dawnrays-twinkle{from{opacity:.45}to{opacity:1}}
.dawnrays-view{transition:transform 1.6s cubic-bezier(.22,1,.36,1),opacity 1.2s ease}
.dawnrays-sway{transform-origin:50% 100%;animation:dawnrays-sway 68s ease-in-out infinite alternate;will-change:transform}
.dawnrays-breathe{animation:dawnrays-breathe 26s ease-in-out infinite alternate;will-change:opacity}
.dawnrays-twinkle-a{animation:dawnrays-twinkle 24s ease-in-out infinite alternate;will-change:opacity}
.dawnrays-twinkle-b{animation:dawnrays-twinkle 31s ease-in-out -13s infinite alternate;will-change:opacity}
@media (prefers-reduced-motion:reduce){
.dawnrays-sway,.dawnrays-breathe,.dawnrays-twinkle-a,.dawnrays-twinkle-b{animation:none}
.dawnrays-view{transition:none}
}`;

// Sky: alabaster overhead warming to ivory at the horizon, a cool sage wash in
// the top corners, and a low band of warm light along the bottom edge.
const SKY: CSSProperties = {
  containerType: 'size',
  backgroundColor: PARCHMENT,
  backgroundImage: [
    'radial-gradient(ellipse 58% 78% at 0% 0%, rgba(45,90,67,0.15) 0%, rgba(45,90,67,0.06) 42%, rgba(45,90,67,0) 74%)',
    'radial-gradient(ellipse 58% 78% at 100% 0%, rgba(45,90,67,0.15) 0%, rgba(45,90,67,0.06) 42%, rgba(45,90,67,0) 74%)',
    'linear-gradient(0deg, rgba(233,210,139,0.24) 0%, rgba(233,210,139,0.08) 22%, rgba(233,210,139,0) 44%)',
    `linear-gradient(180deg, ${ALABASTER} 0%, ${PARCHMENT} 48%, ${IVORY} 100%)`,
  ].join(','),
};

// How far below the viewport's bottom edge the sun's centre sits (cqh).
const SUN_DEPTH = 19;

// Dawn glow, centred on the sun. It extends below the viewport so the
// India-view lift never uncovers the bottom edge.
const GLOW: CSSProperties = {
  left: '-10%',
  right: '-10%',
  top: 0,
  bottom: '-30cqh',
  backgroundImage: `radial-gradient(ellipse 150cqh 88cqh at 50% calc(100% - ${30 - SUN_DEPTH}cqh), rgba(233,210,139,0.62) 0%, rgba(233,210,139,0.36) 30%, rgba(233,210,139,0.14) 58%, rgba(233,210,139,0) 100%)`,
};

// The fan layer: 300cqh × 150cqh, bottom-centre on the sun.
const FAN: CSSProperties = {
  width: '300cqh',
  height: '150cqh',
  left: 'calc(50% - 150cqh)',
  bottom: `-${SUN_DEPTH}cqh`,
};

// Calm veil over the centre so rays read at the edges, not behind the pins.
const VEIL: CSSProperties = {
  backgroundImage:
    'radial-gradient(ellipse 36% 40% at 50% 45%, rgba(253,251,247,0.62) 0%, rgba(253,251,247,0.34) 52%, rgba(253,251,247,0) 100%)',
};

const CORNER: CSSProperties = { top: 0, height: '42cqh', aspectRatio: '520 / 420' };

// --- Static art (built once) ----------------------------------------------------

const FAN_ART = (
  <svg
    viewBox="0 0 3000 1500"
    preserveAspectRatio="xMidYMax slice"
    className="block h-full w-full"
    focusable="false"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="dawnrays-fade" gradientUnits="userSpaceOnUse" cx={OX} cy={OY} r={1750}>
        <stop offset="0" stopColor={GOLD} stopOpacity="0" />
        <stop offset="0.268" stopColor={GOLD} stopOpacity="0" />
        <stop offset="0.33" stopColor={GOLD} stopOpacity="0.7" />
        <stop offset="0.46" stopColor={GOLD} stopOpacity="0.42" />
        <stop offset="0.6" stopColor={GOLD_LIGHT} stopOpacity="0.4" />
        <stop offset="0.74" stopColor={GOLD_LIGHT} stopOpacity="0.14" />
        <stop offset="0.86" stopColor={GOLD_LIGHT} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="dawnrays-sun" gradientUnits="userSpaceOnUse" cx={OX} cy={OY} r={290}>
        <stop offset="0" stopColor={IVORY} />
        <stop offset="0.84" stopColor={IVORY} />
        <stop offset="1" stopColor={GOLD_LIGHT} stopOpacity="0.85" />
      </radialGradient>
    </defs>

    {/* Rays */}
    <path d={BROAD_D} fill="url(#dawnrays-fade)" opacity={0.2} />
    <path d={BROAD_CORE_D} fill="url(#dawnrays-fade)" opacity={0.2} />
    <path d={SLENDER_D} fill="url(#dawnrays-fade)" opacity={0.26} />
    <path d={NEEDLE_D} fill="url(#dawnrays-fade)" opacity={0.5} />

    {/* Outer halo */}
    <circle cx={OX} cy={OY} r={600} fill="none" stroke={GOLD} strokeOpacity={0.14} strokeWidth={1.4} />
    <circle cx={OX} cy={OY} r={760} fill="none" stroke={GOLD} strokeOpacity={0.1} strokeWidth={1} strokeDasharray="2 14" />

    {/* Zari pearls */}
    <circle
      cx={OX}
      cy={OY}
      r={440}
      fill="none"
      stroke={GOLD}
      strokeOpacity={0.38}
      strokeWidth={5}
      strokeLinecap="round"
      pathLength={360}
      strokeDasharray="0 2.5"
    />

    {/* Sundial ticks: fine every 3°, longer every 15° */}
    <circle
      cx={OX}
      cy={OY}
      r={352}
      fill="none"
      stroke={GOLD}
      strokeOpacity={0.3}
      strokeWidth={16}
      pathLength={360}
      strokeDasharray="0.3 2.7"
    />
    <circle
      cx={OX}
      cy={OY}
      r={352}
      fill="none"
      stroke={GOLD}
      strokeOpacity={0.4}
      strokeWidth={34}
      pathLength={360}
      strokeDasharray="0.36 14.64"
    />
    <circle cx={OX} cy={OY} r={318} fill="none" stroke={GOLD} strokeOpacity={0.16} strokeWidth={1.2} />

    {/* The sun */}
    <circle cx={OX} cy={OY} r={290} fill="url(#dawnrays-sun)" stroke={GOLD} strokeOpacity={0.5} strokeWidth={2.2} />
  </svg>
);

const Stars = ({ side }: { side: 'left' | 'right' }) => {
  const set = side === 'left' ? LEFT : RIGHT;
  return (
    <svg viewBox="0 0 520 420" className="block h-full w-full" focusable="false" aria-hidden="true">
      <path d={set.sparkles} fill={GOLD} fillOpacity={0.42} />
      {set.dots.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={r > 2.3 ? GOLD : SAGE} fillOpacity={0.5} />
      ))}
    </svg>
  );
};

const LEFT_CORNER = (
  <div className="dawnrays-twinkle-a absolute" style={{ ...CORNER, left: 0 }}>
    <Stars side="left" />
  </div>
);
const RIGHT_CORNER = (
  <div className="dawnrays-twinkle-b absolute" style={{ ...CORNER, right: 0 }}>
    <Stars side="right" />
  </div>
);

// A faint forest hairline where the sky meets the card's edge, for finish.
const RIM: CSSProperties = {
  boxShadow: `inset 0 1px 0 rgba(253,251,247,0.9), inset 0 0 0 1px ${FOREST}0A`,
};

// --- Component --------------------------------------------------------------------

function DawnRays({ view }: { view: View }) {
  const india = view === 'india';
  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden" style={SKY}>
      <style>{CSS}</style>

      <div
        className="dawnrays-view absolute inset-0"
        style={{
          transform: india ? 'translate3d(0,-5cqh,0)' : 'translate3d(0,0,0)',
          opacity: india ? 1 : 0.94,
        }}
      >
        <div className="dawnrays-breathe absolute" style={GLOW} />
        <div className="dawnrays-sway absolute" style={FAN}>
          {FAN_ART}
        </div>
      </div>

      <div className="absolute inset-0" style={VEIL} />
      {LEFT_CORNER}
      {RIGHT_CORNER}
      <div className="absolute inset-0" style={RIM} />
    </div>
  );
}

export default memo(DawnRays);
