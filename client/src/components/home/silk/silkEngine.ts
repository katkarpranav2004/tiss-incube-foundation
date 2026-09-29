// @ts-nocheck — ported verbatim from the approved "Silk of First Light"
// prototype (vanilla WebGL1). Kept as plain JS semantics on purpose: it is a
// self-contained render engine with its own lifecycle, driven from React by
// <SilkHeroBackground/>.
//
// Silk of First Light — hero background for TISS Incube Foundation.
// One full-screen triangle, one mediump fragment shader, no textures, one
// draw call per frame, uniforms only. Renders at <=0.6x CSS size (DPR capped
// at 1.5), pauses offscreen / in hidden tabs, drops to a lighter tier or a
// single static frame on slow devices, honours prefers-reduced-motion, and
// falls back to the static SVG poster if WebGL is unavailable or lost.
//
// initHeroBackground(canvas, { hero, textEl, poster, reducedMotion }) -> { destroy() }
//   hero   – element whose box the canvas fills (observed for size/visibility;
//            gets 'bg-live' / 'bg-fallback' classes)
//   textEl – element whose text is kept clear of bright silk
//   poster – static SVG poster, hidden once the canvas has painted

var VERT_SRC = 'attribute vec2 a_pos;\nvoid main() { gl_Position = vec4(a_pos, 0.0, 1.0); }\n';

var FRAG_SRC = `
precision mediump float;
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define HP highp
#else
#define HP mediump
#endif

uniform vec4 u_view;     // buffer w, buffer h, buffer px per ribbon unit, detail flag
uniform vec4 u_frame;    // cos a, sin a, origin x, origin y (aspect-corrected units)
uniform vec4 u_curve;    // drape: linear, quadratic, cubic, frame scale
uniform vec4 u_textBox;  // text block centre x, y, half size x, y
uniform vec4 u_sun;      // sun x, y, shaft sway phases (wrapped)
uniform vec4 u_ph0;      // ribbon phases a, b, c, d (wrapped 0..2pi in JS)
uniform vec4 u_ph1;
uniform vec4 u_ph2;
uniform vec3 u_front;    // intro unfurl front per ribbon
uniform vec4 u_pulse;    // head x, amplitude, start x, sun boost
uniform vec4 u_node[3];  // six circuit nodes as (x, glint) pairs
uniform vec3 u_ptr;      // breeze: x, y, strength (ribbon frame)
uniform vec2 u_misc;     // haze radius, text-mask gain (per layout)

const vec3 IVORY  = vec3(0.992, 0.984, 0.969);
const vec3 PARCH  = vec3(0.980, 0.973, 0.949);
const vec3 ALAB   = vec3(0.961, 0.949, 0.918);
const vec3 SAGE   = vec3(0.176, 0.353, 0.263);
const vec3 SAGEV  = vec3(0.236, 0.441, 0.258);   // heritage-sage voile, 25% toward brand-green
const vec3 FOREST = vec3(0.141, 0.314, 0.216);
const vec3 BRAND  = vec3(0.416, 0.706, 0.243);
const vec3 LEAF   = vec3(0.663, 0.820, 0.557);
const vec3 GOLDL  = vec3(0.914, 0.824, 0.545);
const vec3 OCHRE  = vec3(0.773, 0.608, 0.153);
const vec3 SATIN  = vec3(1.000, 0.973, 0.902);
const vec3 SUNC   = vec3(1.000, 0.965, 0.863);
const vec3 SHAFTC = vec3(1.000, 0.984, 0.935);
const vec3 ZCORE  = vec3(1.000, 0.953, 0.769);
const vec3 FDARK  = vec3(0.075, 0.200, 0.141);

float gs(float x) { return exp(-min(x * x, 40.0)); }
float hash11(HP float n) { return fract(sin(n * 12.9898) * 437.5453); }
float hash12(HP vec2 p) {
HP vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}

// Ribbon centreline, slope, half-width and twist angle at x (ribbon frame).
vec4 ribGeo(float x, float off, float a1, float f1, float a2, float f2, float w0, float tw, vec4 ph, float front) {
float s1 = f1 * x + ph.x;
float s2 = f2 * x - ph.y;
float und  = a1 * sin(s1) + a2 * sin(s2);
float dund = a1 * f1 * cos(s1) - a2 * f2 * cos(s2);
float yb  = x * (u_curve.x + x * (u_curve.y + x * u_curve.z)) + off;
float dyb = u_curve.x + x * (2.0 * u_curve.y + 3.0 * x * u_curve.z);
float bz  = u_ptr.z * 0.025 * gs((x - u_ptr.x) / 0.18) * gs((u_ptr.y - yb) / 0.30);
float tip = smoothstep(front - 0.5, front, x);           // unfurling leading end
float yc  = yb + und + bz + tip * 0.07;
float w   = w0 * (0.8 + 0.2 * sin(1.7 * x + ph.z)) * (1.0 - 0.5 * tip);
float tau = x * tw + ph.w + 1.1 * dund + bz * 14.0 + tip * 3.0;
return vec4(yc, dyb + dund, w, tau);
}

vec3 nodeC(float x, float dTpx, float qpx, vec2 nd) {
float r = length(vec2((x - nd.x) * qpx, dTpx));
float ring = 1.0 - smoothstep(0.55, 1.45, abs(r - 3.3));
float fill = 1.0 - smoothstep(1.3, 2.5, r);
return vec3(ring * (0.45 + 0.55 * nd.y), fill * nd.y, gs(r / 13.0) * nd.y);
}

// kind 0: plain voile, 1: ikat leaf silk, 2: gold dupatta with temple border + zari pulse
void ribbon(inout vec3 col, vec2 q, float kind,
          float off, float a1, float f1, float a2, float f2, float w0, float tw,
          float soft, float alpha, vec4 ph, float front,
          vec3 tFace, vec3 tFold, float sheenK, float tm, float fade, float shaft, float sunF) {
vec4 g = ribGeo(q.x, off, a1, f1, a2, f2, w0, tw, ph, front);
float qpx = u_view.z;
float c  = cos(g.w);
float sn = sin(g.w);
float ac = abs(c);
float sec = sqrt(1.0 + g.y * g.y);
float weQ = max(g.z * max(0.16, ac), 3.0 / qpx);         // foreshortened, >= 3 buffer px
float wePx = weQ * qpx;
float dy = q.y - g.x;
float v = dy / (weQ * sec);
float av = abs(v);
float rv = (1.0 - smoothstep(front - 0.32, front, q.x)) * fade;

// faint transmitted shadow on the air below (depth cue, tinted by the silk)
float sv = (dy + 0.028) / (weQ * sec + 0.03);
float shd = (1.0 - smoothstep(0.3, 1.25, abs(sv))) * alpha * 0.16 * rv * (1.0 - 0.7 * tm);
col = mix(col, col * (0.8 + 0.2 * tFold), shd);

if (av < 1.02) {
  float fe = max(soft, 2.2 / wePx);
  float body = (1.0 - smoothstep(1.0 - fe, 1.0, av)) * rv;
  float u = c >= 0.0 ? v : -v;                            // fabric coordinate (flips through a twist)
  float fold = 1.0 - ac;
  vec3 tint = mix(tFace, tFold, fold * (0.25 + 0.75 * fold));
  tint = mix(tint, OCHRE, 0.35 * smoothstep(0.3, 1.0, sn)); // dhoop-chhaon shot silk
  tint = mix(tint, SATIN, 0.25 * shaft);                    // light living inside the fabric
  float selv = smoothstep(0.84, 0.98, av);
  float a = alpha * (1.0 + 0.85 * fold) * (1.0 + 0.6 * shaft) * (1.0 + 0.3 * selv) * (1.0 - 0.55 * tm);
  col = mix(col, tint, clamp(a * body, 0.0, 1.0));

  // satin sheen: facet angle = twist + billow across the width
  float cs = cos(g.w + 0.6 * u - 1.0);
  float csp = max(cs, 0.0001);
  float sh = 0.55 * pow(csp, 6.0) + 0.9 * pow(csp, 40.0) + 0.3 * pow(max(-cs, 0.0001), 12.0);
  sh *= sunF * smoothstep(3.0, 9.0, g.z * ac * qpx);        // fades as the width nears its floor

  float pv = smoothstep(0.2, 0.55, ac) * body * max(0.0, 1.0 - 0.7 * tm);   // weave recedes behind copy
  vec3 zariCol = mix(OCHRE, SATIN, clamp(sh * 1.3, 0.0, 0.8));

  if (kind > 0.5 && kind < 1.5) {
    // Pochampally-style ikat diamonds; feathered edges from per-thread warp shift
    float per = 0.105;
    float thr = floor(u * 12.0);
    float jit = (hash11(thr + 17.0) - 0.5) * 0.18 * smoothstep(3.0, 5.0, wePx / 12.0);
    float ga = q.x / per + jit;
    float cell = floor(ga);
    float fa = fract(ga) - 0.5;
    float fu = fract(u * 1.6 + 0.5 + 0.5 * mod(cell, 2.0)) - 0.5;
    float dmd = abs(fa) + abs(fu);
    float cellPx = min(per * qpx, wePx / 1.6);
    float ea = 1.3 / cellPx;
    float ring = smoothstep(0.24 - ea, 0.24 + ea, dmd) * (1.0 - smoothstep(0.38 - ea, 0.38 + ea, dmd));
    float dotc = 1.0 - smoothstep(0.08 - ea, 0.08 + ea, dmd);
    float lodI = smoothstep(8.0, 16.0, cellPx);
    ring = mix(0.3, ring, lodI);
    dotc = mix(0.05, dotc, lodI);
    float field = 1.0 - smoothstep(0.76, 0.83, av);
    col = mix(col, FOREST, ring * 0.17 * pv * field);
    col = mix(col, OCHRE, dotc * 0.42 * pv * field);
    float sel = 1.0 - smoothstep(0.8, 1.7, abs(av - 0.9) * wePx);
    col = mix(col, zariCol, sel * 0.5 * pv);
  } else if (kind > 1.5) {
    // Kanjeevaram-style temple border on the +u hem, zari lines, buti in the field
    float uPx = wePx;
    float PT = 0.066;
    float aPx = PT * qpx;
    float ca = fract(q.x / PT) - 0.5;
    float e1 = 1.3 / uPx;
    float ground = smoothstep(0.745 - e1, 0.745 + e1, u) * (1.0 - smoothstep(0.968 - e1, 0.968 + e1, u));
    float b = (0.745 - u) / 0.25;
    float kk = clamp(4.0 / (0.25 * uPx), 0.03, 0.5);
    float bb = clamp(b, 0.0, 0.999) * 3.0;
    float lev = floor(bb) + smoothstep(1.0 - kk, 1.0, fract(bb));
    float hw = 0.45 - 0.13 * lev;
    float ea = 1.3 / aPx;
    float band = step(0.0, b) * (1.0 - smoothstep(1.0 - kk * 0.34, 1.0, b));
    float tooth = (1.0 - smoothstep(hw - ea, hw + ea, abs(ca))) * band;
    float lodT = smoothstep(7.0, 13.0, 0.25 * uPx);
    tooth = mix(0.42 * band, tooth, lodT);
    float border = max(ground, tooth);
    col = mix(col, mix(FOREST, SAGE, 0.35), border * 0.36 * pv);
    // gold apex beads, zari stripe in the border, selvedge line
    float apex = (1.0 - smoothstep(1.1, 2.1, length(vec2(ca * aPx, (b - 1.14) * 0.25 * uPx)))) * lodT;
    float zari = 1.0 - smoothstep(0.9, 1.9, abs(u - 0.845) * uPx);
    float selvG = 1.0 - smoothstep(0.9, 1.8, abs(u - 0.986) * uPx);
    col = mix(col, zariCol, clamp(zari * 0.78 + selvG * 0.55 + apex * 0.6, 0.0, 1.0) * pv);
    // plain hem on the other edge
    float hemG = 1.0 - smoothstep(1.2, 2.2, abs(u + 0.95) * uPx);
    float hemZ = 1.0 - smoothstep(0.8, 1.7, abs(u + 0.885) * uPx);
    col = mix(col, FOREST, hemG * 0.3 * pv);
    col = mix(col, zariCol, hemZ * 0.55 * pv);
    // buti: tiny gold diamonds in two staggered rows
    float bp = 0.12;
    float r1 = abs((fract(q.x / bp) - 0.5) * bp * qpx) + abs((u + 0.42) * uPx);
    float r2 = abs((fract(q.x / bp + 0.5) - 0.5) * bp * qpx) + abs((u - 0.16) * uPx);
    float bt = max(1.0 - smoothstep(2.0, 3.2, r1), 1.0 - smoothstep(2.0, 3.2, r2)) * smoothstep(8.0, 14.0, 0.3 * uPx);
    col = mix(col, zariCol, bt * 0.5 * pv);
    // the travelling thread lights the silk around it
    if (u_pulse.y > 0.001) {
      float wash = gs((q.x - u_pulse.x) / 0.11) * u_pulse.y;
      col = mix(col, mix(GOLDL, SATIN, 0.45), clamp(wash * 0.3 * body * (1.0 - 0.5 * tm), 0.0, 1.0));
    }
  }

  if (u_view.w > 0.5) {
    // handloom warp threads (fast tier only), fixed count so they never swim
    float perPx = wePx / 9.0;
    float ta = smoothstep(3.5, 6.0, perPx) * body * (1.0 - 0.5 * tm);
    float th = sin(u * 3.14159 * 18.0);
    col = mix(col, IVORY, 0.06 * ta * max(th, 0.0));
    col = mix(col, FDARK, 0.03 * ta * max(-th, 0.0));
  }

  col = mix(col, mix(SATIN, tint, 0.12), clamp(sh * sheenK * body * (1.0 - 0.6 * tm), 0.0, 0.9));
}

if (kind > 1.5) {
  // the zari thread: continuous through twists (it spirals across the width)
  float yT = g.x + 0.845 * g.z * c * sec;
  float dT = (q.y - yT) / sec;
  float dTpx = dT * qpx;
  if (abs(dT) < 0.2) {
    float vis = rv * (1.0 - 0.45 * tm);
    if (u_pulse.y > 0.001) {
      // on a high-key page light reads through contrast: a saturated gold aura
      // around a white-hot filament, and a gold tail that cools as it fades
      // sizes in ribbon units (resolution independent) with buffer-px floors
      float dx = q.x - u_pulse.x;
      float amp = u_pulse.y * rv * (1.0 - 0.3 * tm);
      float rq = length(vec2(dx, dT * 1.25));
      float bloom = 0.3 * gs(rq / 0.088) + 0.42 * gs(rq / 0.029);  // soft warm air around the spark
      float behind = u_pulse.x - q.x;
      float tl = exp(-max(behind, 0.0) * 6.5) * smoothstep(-0.012, 0.012, behind)
               * smoothstep(u_pulse.z, u_pulse.z + 0.1, q.x);
      float tailLine = tl * gs(dT / max(0.0033, 1.4 / qpx));
      float tailGlow = tl * gs(dT / 0.0105) * 0.36;
      float rim  = gs(dx / 0.025) * gs(dT / max(0.0096, 3.0 / qpx));
      float core = gs(dx / max(0.015, 5.0 / qpx)) * gs(dT / max(0.0046, 1.8 / qpx));
      col = mix(col, mix(OCHRE, GOLDL, 0.35), clamp((bloom + tailGlow) * amp, 0.0, 1.0));
      col = mix(col, OCHRE, clamp(rim * 0.8 * amp, 0.0, 1.0));
      col = mix(col, mix(OCHRE, ZCORE, 0.3 + 0.7 * gs(behind / 0.14)), clamp(tailLine * amp, 0.0, 1.0));
      col = mix(col, vec3(1.0, 0.996, 0.96), clamp(core * 1.3 * amp, 0.0, 1.0));
    }
    if (abs(dTpx) < 16.0) {
      vec3 n = nodeC(q.x, dTpx, qpx, u_node[0].xy) + nodeC(q.x, dTpx, qpx, u_node[0].zw)
             + nodeC(q.x, dTpx, qpx, u_node[1].xy) + nodeC(q.x, dTpx, qpx, u_node[1].zw)
             + nodeC(q.x, dTpx, qpx, u_node[2].xy) + nodeC(q.x, dTpx, qpx, u_node[2].zw);
      float nv = vis * mix(0.35, 1.0, smoothstep(0.2, 0.55, ac));
      col = mix(col, OCHRE, clamp(n.z * 0.5 * vis, 0.0, 1.0));
      col = mix(col, OCHRE, clamp(n.x * 0.8 * nv, 0.0, 1.0));
      col = mix(col, ZCORE, clamp(n.y * vis, 0.0, 1.0));
    }
  }
}
}

void main() {
vec2 fc = gl_FragCoord.xy;
vec2 res = u_view.xy;
vec2 uv = fc / res;
vec2 p = (fc - 0.5 * res) / res.y;

// morning paper: ivory -> parchment -> alabaster, clearest at top-left
float down = 1.0 - uv.y;
vec3 col = mix(IVORY, PARCH, smoothstep(0.08, 0.62, down));
col = mix(col, ALAB, smoothstep(0.55, 1.0, down));
col = mix(col, IVORY, 0.5 * (1.0 - smoothstep(0.0, 0.65, uv.x)) * (1.0 - smoothstep(0.0, 0.55, down)));
vec3 paper = col;

// text block mask: rounded-rectangle superellipse, full over the copy, fading just outside it
vec2 td = abs(p - u_textBox.xy) / u_textBox.zw;
td *= td;
float tq = 1.0 - smoothstep(0.95, 1.35, sqrt(sqrt(td.x * td.x + td.y * td.y)));
float tm = u_misc.y * tq;

// light shafts fanning down-left from the sun
vec2 sd = p - u_sun.xy;
float sdist = length(sd);
float ang = atan(sd.x, -sd.y);
float rays = 0.5 + 0.25 * sin(ang * 13.0 + u_sun.z) + 0.15 * sin(ang * 21.0 - u_sun.w + 1.7)
                 + 0.10 * sin(ang * 34.0 + u_sun.z + 4.1);
float fan = smoothstep(0.06, 0.4, sdist) * exp(-sdist * 1.05)
          * smoothstep(-1.85, -1.2, ang) * (1.0 - smoothstep(-0.2, 0.25, ang));
float shaft = smoothstep(0.55, 0.85, rays) * fan;
col *= 1.0 - fan * (1.0 - smoothstep(0.4, 0.7, rays)) * vec3(0.012, 0.016, 0.028);
col = mix(col, SHAFTC, shaft * 0.55);

// wide ochre haze lobe
float boost = u_pulse.w;
float h1 = 1.0 - smoothstep(0.0, u_misc.x, sdist);
col = mix(col, GOLDL, clamp(h1 * h1 * 0.45 * boost, 0.0, 1.0));
col = mix(col, paper, 0.6 * tq);                     // copy sits on clean ivory, not haze

// edge fades, sun-facing term
float fade = smoothstep(0.0, 0.14, uv.y) * (1.0 - smoothstep(0.9, 1.0, uv.y));
float sunF = 0.4 + 0.6 * smoothstep(0.3, 1.3, uv.x + 0.5 * uv.y);

vec2 d = (p - u_frame.zw) / u_curve.w;
vec2 q = vec2(u_frame.x * d.x + u_frame.y * d.y, -u_frame.y * d.x + u_frame.x * d.y);

//            kind  off    A1     f1   A2     f2   w0     tw   soft   alpha
ribbon(col, q, 0.0, -0.14, 0.075, 2.0, 0.033, 4.1, 0.19,  1.5, 0.22,  0.13, u_ph0, u_front.x, SAGEV, SAGE,   0.45, tm, fade, shaft, sunF);
ribbon(col, q, 1.0,  0.11, 0.069, 2.5, 0.030, 4.9, 0.15,  2.2, 0.035, 0.30, u_ph1, u_front.y, LEAF,  BRAND,  0.80, tm, fade, shaft, sunF);
ribbon(col, q, 2.0,  0.00, 0.060, 2.9, 0.027, 5.6, 0.135, 2.7, 0.035, 0.36, u_ph2, u_front.z, GOLDL, OCHRE,  1.00, tm, fade, shaft, sunF);

// sun core glare over everything: the silk melts into the light
float h2 = gs(sdist / 0.2) * boost;
col = mix(col, SUNC, clamp(h2 * 0.9, 0.0, 1.0));

// parchment tooth (static) doubling as dither
col += (hash12(fc) - 0.5) * 0.022 * (1.0 - 0.5 * tq);
gl_FragColor = vec4(col, 1.0);
}
`;

var TAU = Math.PI * 2;
var PERIODS = [8, 10, 12, 15, 20, 24];            // every period divides 1200 s: seamless loop
// per ribbon: phases a, b, c, d as [period index, integer multiplier, offset]
var PHASES = [
  [[5, 1, 0.0], [3, 1, 1.1], [4, 1, 2.3], [2, 1, 0.4]],   // back: sage voile
  [[3, 1, 1.7], [1, 1, 0.6], [5, 1, 2.1], [4, 1, 3.0]],   // middle: leaf ikat silk
  [[2, 1, 3.1], [0, 1, 0.9], [1, 1, 4.2], [5, 1, 1.3]]    // front: gold dupatta
];
var SHAFT_PH = [[5, 1, 0.0], [3, 1, 2.0]];
var STATIC_T = 21.3;                              // hand-picked composition
var INTRO_DUR = 2.4, UNFURL = 2.0, UNFURL_DELAY = [0.0, 0.2, 0.4];
var PULSE_FIRST = INTRO_DUR + 1.2, PULSE_PERIOD = 8, PULSE_DUR = 4.5, GLINT_LIFE = 1.5;
var NODE_FRAC = [0.36, 0.47, 0.58, 0.69, 0.80, 0.90];

var LAYOUTS = {
  desktop: { angle: 0.38, ox: 0.14, oy: -0.17, fs: 1.0, lin: 0.0, quad: 0.30, cub: 0.06, pulse: [-0.32, 0.98], sun: [0.84, 1.06], haze: 1.1, mask: 1.3 },
  mobile:  { angle: 0.66, ox: 0.02, oy: -0.31, fs: 0.6, lin: 0.0, quad: 0.20, cub: 0.05, pulse: [-0.45, 0.62], sun: [0.92, 1.07], haze: 0.62, mask: 1.35 }
};

function wrapPhase(t, rec) {
  var P = PERIODS[rec[0]];
  return ((t % P) / P * rec[1] * TAU + rec[2]) % TAU;
}
function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function easeInOutInv(y) { return y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2; }
function easeOutCubic(t) { var k = 1 - t; return 1 - k * k * k; }
function glintAt(dt) {
  if (dt < 0 || dt > GLINT_LIFE) return 0;
  if (dt < 0.08) return dt / 0.08;
  var k = 1 - (dt - 0.08) / (GLINT_LIFE - 0.08);
  return k * k;
}

/**
 * initHeroBackground(canvas, options) -> { destroy() }
 * options: hero (element observed for size/visibility), textEl (element whose box is kept clear),
 *          poster (static SVG poster, hidden after the first frame), reducedMotion (bool override).
 */
function initHeroBackground(canvas, options) {
  options = options || {};
  var win = window, doc = document;
  var hero = options.hero || canvas.parentElement;
  var textEl = options.textEl || null;
  var poster = options.poster || null;
  var noopMq = { matches: false, addEventListener: null, removeEventListener: null, addListener: function () {}, removeListener: function () {} };
  function mq(q) { return win.matchMedia ? win.matchMedia(q) : noopMq; }
  var mqReduce = mq('(prefers-reduced-motion: reduce)');
  var reduced = typeof options.reducedMotion === 'boolean' ? options.reducedMotion : !!mqReduce.matches;
  var coarse = mq('(pointer: coarse)').matches;
  var isPhone = coarse && Math.min(win.screen ? screen.width : 9999, win.screen ? screen.height : 9999) < 820;
  var finePointer = mq('(hover: hover) and (pointer: fine)').matches;

  var gl = null, prog = null, buf = null, U = {};
  var destroyed = false, ready = false, running = false, staticMode = false, lost = false;
  var heroVisible = true, shown = false;
  var rafId = 0, idleId = 0, idleIsTimeout = false, resizeTimer = 0, posterTimer = 0;
  var W = 1, H = 1, pageL = 0, pageT = 0;
  var tierScale = isPhone ? 0.5 : 0.6, detail = 0;
  var layout = LAYOUTS.desktop, qxMin = -1, qxMax = 1;
  var textBox = [0, 0.1, 0.5, 0.3];
  var clock = 0, lastNow = 0, introStart = 0;
  var buildGen = 0; // bumped by each beginBuild() call; lets a stale completion poll detect it's been superseded
  var samples = [], sampling = true, sampleSkip = 8;
  var ptr = { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0, has: false };
  var nodeBuf = new Float32Array(12);
  var fronts = [9, 9, 9];
  var pulse = { head: -9, amp: 0, boost: 1 };
  var api = { destroy: destroy };

  var attrs = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
  try { gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs); } catch { gl = null; }
  if (!gl) { fallback('WebGL unavailable'); return api; }

  hero.classList.add('bg-live');             // poster ribbons stay hidden: the intro unfurls them
  measure();

  canvas.addEventListener('webglcontextlost', onLost, false);
  canvas.addEventListener('webglcontextrestored', onRestored, false);

  var ro = null, io = null;
  if (win.ResizeObserver) {
    ro = new ResizeObserver(scheduleResize);
    ro.observe(hero);
    if (textEl) ro.observe(textEl);
  } else {
    win.addEventListener('resize', scheduleResize);
  }
  if (win.IntersectionObserver) {
    io = new IntersectionObserver(function (entries) {
      heroVisible = entries[entries.length - 1].isIntersecting;
      update();
    }, { rootMargin: '100px' });
    io.observe(hero);
  }
  doc.addEventListener('visibilitychange', update);
  if (finePointer) {
    win.addEventListener('pointermove', onPointerMove, { passive: true });
    doc.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduceChange);
  else if (mqReduce.addListener) mqReduce.addListener(onReduceChange);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (!destroyed) scheduleResize(); });

  // compile after first paint, when the main thread is idle
  if (win.requestIdleCallback) idleId = win.requestIdleCallback(start, { timeout: 700 });
  else { idleIsTimeout = true; idleId = setTimeout(start, 60); }

  return api;

  /* ---------------- setup ---------------- */
  function start() {
    idleId = 0;
    if (destroyed || lost) return;
    beginBuild(function (ok) {
      if (!ok) { fallback('shader build failed'); return; }
      ready = true;
      sizeBuffer();
      if (reduced) { renderStatic(); reveal(); }
      else { clock = 0; introStart = 0; update(); }
    });
  }

  // Compile+link is handed to the GPU process with gl.flush(), then polled
  // for completion instead of being queried synchronously right away. A
  // synchronous getProgramParameter(LINK_STATUS) call right after linkProgram
  // blocks the main thread until the driver finishes linking — 400-750ms was
  // measured on a mid-range integrated GPU on a shader this size, which would
  // freeze all header/pointer/framer-motion work during that window. With
  // KHR_parallel_shader_compile the completion poll costs under 1ms per call;
  // without it, deferring the query by one task still keeps any block off the
  // critical path that follows canvas mount.
  function compileShader(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  function finishBuild(p, vs, fs) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) console.warn('[hero-bg] program link failed:\n' + gl.getProgramInfoLog(p));
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(p);
      return false;
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    prog = p;
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(prog);
    ['u_view', 'u_frame', 'u_curve', 'u_textBox', 'u_sun', 'u_ph0', 'u_ph1', 'u_ph2',
     'u_front', 'u_pulse', 'u_node', 'u_ptr', 'u_misc'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    U.ph = [U.u_ph0, U.u_ph1, U.u_ph2];
    return true;
  }

  function beginBuild(done) {
    var gen = ++buildGen;
    var vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    var fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'a_pos');
    gl.linkProgram(p);
    gl.flush();
    var par = gl.getExtension('KHR_parallel_shader_compile');
    function poll() {
      idleId = 0;
      if (destroyed || lost || gen !== buildGen) return;    // superseded by a newer build (e.g. context restore)
      if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) {
        idleIsTimeout = true;
        idleId = setTimeout(poll, 32);
        return;
      }
      if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS) || !gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        if (!gl.isContextLost()) {
          if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) console.warn('[hero-bg] vertex shader compile failed:\n' + gl.getShaderInfoLog(vs));
          if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) console.warn('[hero-bg] fragment shader compile failed:\n' + gl.getShaderInfoLog(fs));
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(p);
        done(false);
        return;
      }
      done(finishBuild(p, vs, fs));
    }
    idleIsTimeout = true;
    idleId = setTimeout(poll, par ? 0 : 50);   // no extension: at least move the status query off this task
  }

  /* ---------------- layout (resize only, never per frame) ---------------- */
  function measure() {
    var r = hero.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    pageL = r.left + (win.pageXOffset || 0);
    pageT = r.top + (win.pageYOffset || 0);
    layout = (W < 760 || W / H < 0.8) ? LAYOUTS.mobile : LAYOUTS.desktop;
    if (textEl) {
      var t = textBounds(textEl);
      textBox[0] = (t.left + t.width / 2 - r.left - W / 2) / H;
      textBox[1] = (H / 2 - (t.top + t.height / 2 - r.top)) / H;
      textBox[2] = Math.max(0.05, t.width / 2 / H * 1.02 + 0.015);
      textBox[3] = Math.max(0.05, t.height / 2 / H * 1.04 + 0.015);
    }
    // ribbon-frame x range covered by the hero (for the intro sweep)
    var hx = W / H / 2, lo = 1e9, hi = -1e9;
    [[-hx, -0.5], [hx, -0.5], [-hx, 0.5], [hx, 0.5]].forEach(function (c) {
      var x = toQ(c[0], c[1])[0];
      if (x < lo) lo = x;
      if (x > hi) hi = x;
    });
    qxMin = lo; qxMax = hi;
  }

  // tight box around the rendered glyph lines (block boxes are wider than the text)
  function textBounds(el) {
    var l = 1e9, tp = 1e9, r = -1e9, b = -1e9;
    if (doc.createRange && doc.createTreeWalker) {
      var rng = doc.createRange(), walker = doc.createTreeWalker(el, 4 /* SHOW_TEXT */), n, rs, i, q;
      while ((n = walker.nextNode())) {
        if (!/\S/.test(n.nodeValue)) continue;
        rng.selectNodeContents(n);
        rs = rng.getClientRects();
        for (i = 0; i < rs.length; i++) {
          q = rs[i];
          if (q.width < 1 || q.height < 1) continue;
          if (q.left < l) l = q.left;
          if (q.top < tp) tp = q.top;
          if (q.right > r) r = q.right;
          if (q.bottom > b) b = q.bottom;
        }
      }
    }
    if (r <= l || b <= tp) return el.getBoundingClientRect();
    return { left: l, top: tp, width: r - l, height: b - tp };
  }

  function toQ(px, py) {
    var ca = Math.cos(layout.angle), sa = Math.sin(layout.angle);
    var dx = (px - layout.ox) / layout.fs, dy = (py - layout.oy) / layout.fs;
    return [ca * dx + sa * dy, -sa * dx + ca * dy];
  }

  function sizeBuffer() {
    var dpr = Math.min(win.devicePixelRatio || 1, 1.5);
    var bw = Math.max(2, Math.round(W * dpr * tierScale));
    var bh = Math.max(2, Math.round(H * dpr * tierScale));
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
  }

  function scheduleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(onResize, 150);
  }

  function onResize() {
    resizeTimer = 0;
    if (destroyed) return;
    measure();
    if (!ready) return;
    sizeBuffer();
    if (reduced || staticMode) renderStatic();
    else renderLive();                           // redraw at once (also while paused)
  }

  /* ---------------- loop ---------------- */
  function update() {
    var should = ready && !destroyed && !lost && !reduced && !staticMode && heroVisible && !doc.hidden;
    if (should && !running) {
      running = true;
      lastNow = 0;
      rafId = win.requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      if (rafId) win.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function frame(now) {
    rafId = 0;
    if (!running) return;
    rafId = win.requestAnimationFrame(frame);
    // ~30 fps cap on phones, by elapsed time rather than every-other-callback:
    // rAF fires at the display's panel rate (90/120 Hz on many Android
    // phones), so toggling a flag on each call would only reach ~30 fps at a
    // 60 Hz panel and draw twice as often at 120 Hz. lastNow is falsy on the
    // very first frame, so that one still draws immediately.
    if (isPhone && lastNow && now - lastNow < 29) return;
    var dt = lastNow ? now - lastNow : 16.7;
    lastNow = now;
    if (dt > 250) dt = 16.7; else if (dt > 0) sample(dt);
    clock += dt / 1000;
    stepPointer(dt);
    renderLive();
    if (!shown) reveal();
  }

  function sample(dt) {
    if (!sampling) return;
    if (sampleSkip > 0) { sampleSkip--; return; }
    samples.push(dt);
    if (samples.length < 90) return;
    sampling = false;
    var s = samples.slice().sort(function (a, b) { return a - b; });
    var med = s[s.length >> 1];
    var expected = isPhone ? 33.3 : 16.7;
    var ratio = med / expected;
    if (ratio > 1.9) {                           // > ~32 ms: one composed frame, then stop
      staticMode = true;
      update();
      renderStatic();
    } else if (ratio > 1.2) {                    // > ~20 ms: lighter buffer, no warp threads
      tierScale = 0.45;
      detail = 0;
      sizeBuffer();
    } else if (!isPhone && med < 18.5) {
      detail = 1;                                // fast tier: handloom warp threads on
    }
  }

  function reveal() {
    shown = true;
    canvas.classList.remove('is-lost');
    canvas.classList.add('is-on');
    clearTimeout(posterTimer);
    if (poster) posterTimer = setTimeout(function () { if (shown && !lost) poster.style.display = 'none'; }, 1100);
  }

  /* ---------------- pointer breeze ---------------- */
  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    var x = e.pageX - pageL, y = e.pageY - pageT;
    ptr.tx = x; ptr.ty = y;
    ptr.ts = (x >= 0 && y >= 0 && x <= W && y <= H) ? 1 : 0;
    if (!ptr.has) { ptr.x = x; ptr.y = y; ptr.has = true; }
  }
  function onPointerLeave() { ptr.ts = 0; }
  function stepPointer(dt) {
    var k = 1 - Math.pow(1 - 0.035, dt / 16.667);
    ptr.x += (ptr.tx - ptr.x) * k;
    ptr.y += (ptr.ty - ptr.y) * k;
    ptr.s += (ptr.ts - ptr.s) * k;
  }

  /* ---------------- rendering ---------------- */
  function computePulse(local, out) {
    // local: seconds since this pulse began (< 0 or > duration + glint life = idle)
    var x0 = layout.pulse[0], x1 = layout.pulse[1];
    out.head = -9; out.amp = 0; out.boost = 1;
    for (var k = 0; k < 6; k++) {
      nodeBuf[k * 2] = x0 + (x1 - x0) * NODE_FRAC[k];
      nodeBuf[k * 2 + 1] = local >= 0 ? glintAt(local - PULSE_DUR * easeInOutInv(NODE_FRAC[k])) : 0;
    }
    if (local < 0) return;
    var prog = local / PULSE_DUR;
    if (prog <= 1) {
      var e = easeInOut(prog);
      out.head = x0 + (x1 - x0) * e;
      out.amp = smooth(0, 0.05, prog) * (1 - smooth(0.8, 1, e));
      out.boost = 1 + 0.06 * smooth(0.72, 1, e);
    } else {
      out.boost = 1 + 0.06 * Math.exp(-(local - PULSE_DUR) / 1.6);
    }
  }

  function uploadCommon(tp) {
    // slow sway of the whole drape (periods divide the 1200 s loop)
    var sway = 0.035 * Math.sin(tp * TAU / 20) + 0.015 * Math.sin(tp * TAU / 12 + 1.3);
    var ca = Math.cos(layout.angle + sway), sa = Math.sin(layout.angle + sway);
    var bh = canvas.height;
    gl.viewport(0, 0, canvas.width, bh);
    gl.uniform4f(U.u_view, canvas.width, bh, layout.fs * bh, detail);
    gl.uniform4f(U.u_frame, ca, sa, layout.ox, layout.oy + 0.012 * Math.sin(tp * TAU / 15));
    gl.uniform4f(U.u_curve, layout.lin, layout.quad, layout.cub, layout.fs);
    gl.uniform4f(U.u_textBox, textBox[0], textBox[1], textBox[2], textBox[3]);
    gl.uniform2f(U.u_misc, layout.haze, layout.mask);
    gl.uniform4f(U.u_sun, (layout.sun[0] - 0.5) * W / H, layout.sun[1] - 0.5,
                 wrapPhase(tp, SHAFT_PH[0]), wrapPhase(tp, SHAFT_PH[1]));
    for (var i = 0; i < 3; i++) {
      var r = PHASES[i];
      gl.uniform4f(U.ph[i], wrapPhase(tp, r[0]), wrapPhase(tp, r[1]), wrapPhase(tp, r[2]), wrapPhase(tp, r[3]));
    }
  }

  function renderLive() {
    if (!ready || lost) return;
    var introT = clock - introStart;
    var tp = clock + (STATIC_T - INTRO_DUR);     // the intro settles into the composed pose
    uploadCommon(tp);
    for (var i = 0; i < 3; i++) {
      var k = clamp01((introT - UNFURL_DELAY[i]) / UNFURL);
      fronts[i] = k >= 1 ? 9 : (qxMin - 0.4) + (qxMax + 0.7 - (qxMin - 0.4)) * easeOutCubic(k);
    }
    gl.uniform3f(U.u_front, fronts[0], fronts[1], fronts[2]);
    var since = clock - PULSE_FIRST;
    computePulse(since < 0 ? -1 : since % PULSE_PERIOD, pulse);
    gl.uniform4f(U.u_pulse, pulse.head, pulse.amp, layout.pulse[0], pulse.boost);
    gl.uniform4fv(U.u_node, nodeBuf);
    var q = toQ((ptr.x - W / 2) / H, (H / 2 - ptr.y) / H);
    gl.uniform3f(U.u_ptr, q[0], q[1], ptr.has ? ptr.s : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function renderStatic() {
    if (!ready || lost) return;
    uploadCommon(STATIC_T);
    gl.uniform3f(U.u_front, 9, 9, 9);
    // pulse frozen at 62% of its path: tail reads as a static gold highlight, nearby nodes lit
    var local = PULSE_DUR * easeInOutInv(0.62);
    computePulse(local, pulse);
    var x0 = layout.pulse[0], x1 = layout.pulse[1];
    gl.uniform4f(U.u_pulse, x0 + (x1 - x0) * 0.62, 0.9, x0, 1.02);
    gl.uniform4fv(U.u_node, nodeBuf);
    gl.uniform3f(U.u_ptr, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------------- robustness ---------------- */
  function onReduceChange(e) {
    reduced = !!e.matches;
    if (!ready) return;
    if (reduced) { update(); renderStatic(); }
    else { introStart = clock - 99; update(); }
  }

  function showPoster() {
    clearTimeout(posterTimer);
    if (poster) poster.style.display = '';
    hero.classList.remove('bg-live');
  }

  function onLost(e) {
    e.preventDefault();
    lost = true;
    ready = false;
    if (idleId) { if (idleIsTimeout) clearTimeout(idleId); else if (win.cancelIdleCallback) win.cancelIdleCallback(idleId); idleId = 0; }
    update();
    shown = false;
    canvas.classList.remove('is-on');
    canvas.classList.add('is-lost');
    showPoster();
  }

  function onRestored() {
    lost = false;
    if (destroyed) return;
    if (idleId) { if (idleIsTimeout) clearTimeout(idleId); else if (win.cancelIdleCallback) win.cancelIdleCallback(idleId); idleId = 0; }
    beginBuild(function (ok) {
      if (!ok) { fallback('shader rebuild failed after context restore'); return; }
      ready = true;
      introStart = clock - 99;                   // no second unfurl
      sizeBuffer();
      if (reduced || staticMode) { renderStatic(); reveal(); }
      else update();
    });
  }

  function fallback(reason) {
    console.info('[hero-bg] static poster fallback: ' + reason);
    showPoster();
    hero.classList.add('bg-fallback');
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;
    if (rafId) win.cancelAnimationFrame(rafId);
    if (idleId) { if (idleIsTimeout) clearTimeout(idleId); else if (win.cancelIdleCallback) win.cancelIdleCallback(idleId); }
    clearTimeout(resizeTimer);
    clearTimeout(posterTimer);
    if (ro) ro.disconnect(); else win.removeEventListener('resize', scheduleResize);
    if (io) io.disconnect();
    doc.removeEventListener('visibilitychange', update);
    win.removeEventListener('pointermove', onPointerMove);
    doc.documentElement.removeEventListener('pointerleave', onPointerLeave);
    if (mqReduce.removeEventListener) mqReduce.removeEventListener('change', onReduceChange);
    else if (mqReduce.removeListener) mqReduce.removeListener(onReduceChange);
    canvas.removeEventListener('webglcontextlost', onLost, false);
    canvas.removeEventListener('webglcontextrestored', onRestored, false);
    if (gl && !gl.isContextLost()) {
      if (buf) gl.deleteBuffer(buf);
      if (prog) gl.deleteProgram(prog);
    }
    canvas.classList.remove('is-on', 'is-lost');
    hero.classList.remove('bg-live', 'bg-fallback');
    if (poster) poster.style.display = '';
  }
}


export { initHeroBackground };
