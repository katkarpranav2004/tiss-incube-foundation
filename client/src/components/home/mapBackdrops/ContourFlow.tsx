import { memo } from 'react';
import type { CSSProperties } from 'react';

// "Contour Flow": two currents of hairline engraving, like wind or tide
// streaming in from opposite corners of the card. Each current is a sheaf of
// truly parallel curves (offset along the normal of one bezier spine), dense
// at its corner and fanning apart as it dissolves before the centre, with a
// twisted gold zari cord riding its outer edge. A faint second sheaf crosses
// each current at a shallow angle and drifts very slowly, so the two families
// shift against each other like banknote guilloche.
//
// Everything is generated once at module load into ~40 static SVG paths. The
// only motion is a transform on two small composited layers (plus a one-off
// transform/opacity transition when the map switches view), so it costs the
// main thread nothing.

type View = 'world' | 'india';
type Pt = readonly [number, number];
type Bezier = readonly [Pt, Pt, Pt, Pt];
type Tone = 'sage' | 'gold' | 'leaf' | 'light';
type Line = { d: string; tone: Tone; opacity: number; width: number };

// Design space is the card's native 900×560. Each corner layer maps its own
// sub-rectangle of it onto a box sized in % with preserveAspectRatio="none",
// so the currents hug their corners — and leave the middle calm — at any card
// aspect. non-scaling-stroke keeps every hairline a hairline.
const W = 900;
const H = 560;
const BOX_W = 0.62;
const BOX_H = 0.8;
const TL_VIEWBOX = `0 0 ${W * BOX_W} ${H * BOX_H}`;
const BR_VIEWBOX = `${W * (1 - BOX_W)} ${H * (1 - BOX_H)} ${W * BOX_W} ${H * BOX_H}`;

const COLOR: Record<Tone, string> = {
  sage: '#2D5A43',
  gold: '#C59B27',
  leaf: '#6ab43e',
  light: '#E9D28B',
};

// ---------------------------------------------------------------- geometry

const bez = (b: Bezier, t: number): Pt => {
  const u = 1 - t;
  const k0 = u * u * u;
  const k1 = 3 * u * u * t;
  const k2 = 3 * u * t * t;
  const k3 = t * t * t;
  return [
    k0 * b[0][0] + k1 * b[1][0] + k2 * b[2][0] + k3 * b[3][0],
    k0 * b[0][1] + k1 * b[1][1] + k2 * b[2][1] + k3 * b[3][1],
  ];
};

const bezTangent = (b: Bezier, t: number): Pt => {
  const u = 1 - t;
  const a = 3 * u * u;
  const c = 6 * u * t;
  const e = 3 * t * t;
  return [
    a * (b[1][0] - b[0][0]) + c * (b[2][0] - b[1][0]) + e * (b[3][0] - b[2][0]),
    a * (b[1][1] - b[0][1]) + c * (b[2][1] - b[1][1]) + e * (b[3][1] - b[2][1]),
  ];
};

/** Point on the spine at t, pushed `offset` units along its normal. */
const along = (b: Bezier, t: number, offset: number): Pt => {
  const [x, y] = bez(b, t);
  const [tx, ty] = bezTangent(b, t);
  const len = Math.hypot(tx, ty) || 1;
  return [x - (ty / len) * offset, y + (tx / len) * offset];
};

/** Point-reflect through the card centre: turns a top-left current into a bottom-right one. */
const flip = (b: Bezier): Bezier => b.map(([x, y]) => [W - x, H - y] as const) as unknown as Bezier;

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const fract = (n: number) => n - Math.floor(n);
const fmt = (n: number) => String(Math.round(n * 10) / 10);

/** Catmull-Rom through the samples, emitted as one smooth cubic path. */
const toPath = (pts: Pt[]) => {
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    d +=
      `C${fmt(p1[0] + (p2[0] - p0[0]) / 6)} ${fmt(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${fmt(p2[0] - (p3[0] - p1[0]) / 6)} ${fmt(p2[1] - (p3[1] - p1[1]) / 6)} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return d;
};

// ---------------------------------------------------------------- currents

type Sheaf = {
  spine: Bezier;
  count: number;
  /** Line spacing where the current enters → where it dissolves. */
  gap: readonly [number, number];
  /** Shortest and longest line, as t along the spine. */
  reach: readonly [number, number];
  tones?: Partial<Record<number, Tone>>;
  tone?: Tone;
  opacity?: number;
  width?: number;
  seed?: number;
};

const gapAt = (s: Sheaf, t: number) => s.gap[0] + (s.gap[1] - s.gap[0]) * smoothstep(Math.min(t, 1));

function sheaf(s: Sheaf): Line[] {
  const mid = (s.count - 1) / 2;
  const seed = s.seed ?? 0;
  return Array.from({ length: s.count }, (_, i) => {
    const u = s.count > 1 ? i / (s.count - 1) : 0.5;
    // The middle of the current runs furthest and the edges dissolve first,
    // like the tail of a brush stroke; a golden-ratio jitter keeps it organic.
    const body = Math.max(0, 1 - Math.abs(u - 0.42) * 1.5);
    const tip = s.reach[0] + (s.reach[1] - s.reach[0]) * (0.72 * body + 0.28 * fract((i + seed) * 0.618034));
    const lane = i - mid + (fract((i + seed) * 0.754878) - 0.5) * 0.3;
    const pts: Pt[] = [];
    const n = 22;
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * tip;
      pts.push(along(s.spine, t, lane * gapAt(s, t)));
    }
    const tone = s.tones?.[i] ?? s.tone ?? 'sage';
    const accent = tone === 'gold' || tone === 'light';
    return {
      d: toPath(pts),
      tone,
      // Outer lanes are engraved a touch lighter than the core of the current.
      opacity: (s.opacity ?? 1) * (accent ? 0.95 : 0.62 + 0.38 * body),
      width: s.width ?? (accent ? 0.9 : 0.75),
    };
  });
}

/** A three-strand twisted cord (the zari thread) riding just outside a sheaf. */
function cord(s: Sheaf, side: 1 | -1, reach: number, cycles: number, amp: number): Line[] {
  const mid = (s.count - 1) / 2;
  const n = Math.round(cycles * 12);
  return [0, 1, 2].map((j) => {
    const pts: Pt[] = [];
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * reach;
      const edge = side * (mid * gapAt(s, t) + amp + 5);
      const twist = amp * (1 - 0.55 * t) * Math.sin(2 * Math.PI * cycles * t + (j * 2 * Math.PI) / 3);
      pts.push(along(s.spine, t, edge + twist));
    }
    return { d: toPath(pts), tone: j === 1 ? 'light' : 'gold', opacity: j === 1 ? 0.9 : 0.75, width: 0.7 };
  });
}

// Top-left current: enters across the corner heading east-south-east, bows
// down the left edge, then levels out toward the middle and dissolves.
const TL_MAIN: Sheaf = {
  spine: [[-130, -100], [230, 50], [40, 300], [380, 430]],
  count: 19,
  gap: [6.5, 17],
  reach: [0.52, 0.9],
  tones: { 5: 'gold', 12: 'gold' },
};
const TL_ECHO: Sheaf = {
  spine: [[-80, 95], [120, 10], [235, 175], [440, 120]],
  count: 5,
  gap: [15, 24],
  reach: [0.68, 0.95],
  tone: 'leaf',
  opacity: 0.8,
  width: 0.6,
  seed: 3,
};

// Bottom-right current: the point-reflection of a sibling spine (not an exact
// copy), so the pair reads as one continuous flow around the card.
const BR_MAIN: Sheaf = {
  spine: flip([[-140, -90], [240, 30], [30, 320], [370, 420]]),
  count: 17,
  gap: [7, 17],
  reach: [0.5, 0.88],
  tones: { 4: 'gold', 11: 'gold' },
  seed: 5,
};
const BR_ECHO: Sheaf = {
  spine: flip([[-90, 80], [140, 0], [220, 190], [430, 140]]),
  count: 5,
  gap: [15, 24],
  reach: [0.66, 0.94],
  tone: 'leaf',
  opacity: 0.8,
  width: 0.6,
  seed: 1,
};

const TL_LINES = [...sheaf(TL_MAIN), ...cord(TL_MAIN, -1, 0.78, 8, 4.5)];
const TL_ECHO_LINES = sheaf(TL_ECHO);
const BR_LINES = [...sheaf(BR_MAIN), ...cord(BR_MAIN, -1, 0.74, 7, 4.5)];
const BR_ECHO_LINES = sheaf(BR_ECHO);

// ---------------------------------------------------------------- render

// Each line fades along its own length (objectBoundingBox gradient), so every
// hairline dissolves at its own staggered tip. Top-left lines travel +x,
// bottom-right lines travel −x.
const FadeDefs = ({ dir }: { dir: 'tl' | 'br' }) => (
  <defs>
    {(Object.keys(COLOR) as Tone[]).map((tone) => (
      <linearGradient key={tone} id={`cf-${dir}-${tone}`} x1={dir === 'tl' ? 0 : 1} x2={dir === 'tl' ? 1 : 0} y1={0} y2={0}>
        <stop offset="0" stopColor={COLOR[tone]} stopOpacity={1} />
        <stop offset="0.42" stopColor={COLOR[tone]} stopOpacity={0.9} />
        <stop offset="0.78" stopColor={COLOR[tone]} stopOpacity={0.35} />
        <stop offset="1" stopColor={COLOR[tone]} stopOpacity={0} />
      </linearGradient>
    ))}
  </defs>
);

const BASE_OPACITY: Record<Tone, number> = { sage: 0.5, gold: 0.6, leaf: 0.35, light: 0.8 };

function Engraving({ dir, lines }: { dir: 'tl' | 'br'; lines: Line[] }) {
  return (
    <svg
      viewBox={dir === 'tl' ? TL_VIEWBOX : BR_VIEWBOX}
      preserveAspectRatio="none"
      overflow="visible"
      className="absolute inset-0 block h-full w-full"
      focusable="false"
    >
      <FadeDefs dir={dir} />
      <g fill="none" strokeLinecap="round">
        {lines.map((l, i) => (
          <path
            key={i}
            d={l.d}
            stroke={`url(#cf-${dir}-${l.tone})`}
            strokeOpacity={BASE_OPACITY[l.tone] * l.opacity}
            strokeWidth={l.width}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  );
}

// A faint sage breath in the top-left corner and a warm ochre one bottom-right,
// over an ivory field that is brightest where the map sits.
const BASE: CSSProperties = {
  background: [
    'radial-gradient(60% 75% at 0% 0%, rgba(45,90,67,0.075), rgba(45,90,67,0) 70%)',
    'radial-gradient(60% 75% at 100% 100%, rgba(197,155,39,0.09), rgba(197,155,39,0) 70%)',
    'radial-gradient(75% 80% at 50% 50%, #FDFBF7 0%, #FAF8F2 58%, #F5F2EA 100%)',
  ].join(','),
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const CSS = `
.cf-corner{transition:transform 1.4s ${EASE},opacity 1.4s ${EASE}}
.cf-root[data-view="world"] .cf-tl{transform:translate3d(-3%,-4%,0);opacity:.85}
.cf-root[data-view="world"] .cf-br{transform:translate3d(3%,4%,0);opacity:.85}
.cf-drift{will-change:transform;animation:cf-drift-tl 36s ease-in-out infinite alternate}
.cf-drift-br{animation-name:cf-drift-br;animation-duration:42s}
@keyframes cf-drift-tl{from{transform:translate3d(-9px,-4px,0)}to{transform:translate3d(11px,6px,0)}}
@keyframes cf-drift-br{from{transform:translate3d(9px,4px,0)}to{transform:translate3d(-11px,-6px,0)}}
@media (prefers-reduced-motion:reduce){.cf-drift{animation:none}.cf-corner{transition:none}}
`;

const ContourFlow = memo(function ContourFlow({ view }: { view: View }) {
  return (
    <div className="cf-root absolute inset-0 h-full w-full overflow-hidden" data-view={view} style={BASE}>
      <style>{CSS}</style>
      <div className="cf-corner cf-tl absolute left-0 top-0 h-[80%] w-[62%]">
        <Engraving dir="tl" lines={TL_LINES} />
        <div className="cf-drift absolute inset-0">
          <Engraving dir="tl" lines={TL_ECHO_LINES} />
        </div>
      </div>
      <div className="cf-corner cf-br absolute bottom-0 right-0 h-[80%] w-[62%]">
        <Engraving dir="br" lines={BR_LINES} />
        <div className="cf-drift cf-drift-br absolute inset-0">
          <Engraving dir="br" lines={BR_ECHO_LINES} />
        </div>
      </div>
    </div>
  );
});

export default ContourFlow;
