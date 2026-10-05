import { useCallback, useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { PartnerBadgeProps } from './types';

/**
 * "Satin ribbon" partner label.
 *
 * A ceremonial forest-green satin banner with gold edge lines and folded swallow-tail
 * ends. On arrival the band unrolls from its centre, the tails flip out and settle, a
 * gold-foil light sweeps across and a few gold flecks drift up. At rest the ribbon
 * breathes; the foil sweep returns every few seconds (single partner) or with each
 * page-turn name change (several partners).
 */

const NAME_MS = 4500;
const FLOURISH_MS = 6500;
const ENTRANCE_FLOURISH_MS = 1150;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Tail geometry in viewBox units. The tail shares the band's height and sits a little
// lower, tucked behind it; band bottom lands at y=36 in tail space.
const TAIL_W = 50;
const TAIL_H = 46;
const OVERLAP = 16;
const BAND_BOTTOM = 36;
const TAIL_BODY = `0,0 ${TAIL_W},0 ${TAIL_W},${TAIL_H} 0,${TAIL_H} 12,${TAIL_H / 2}`;
const TAIL_FOLD = `${TAIL_W - OVERLAP},${BAND_BOTTOM} ${TAIL_W},${BAND_BOTTOM} ${TAIL_W},${TAIL_H}`;

// Gold flecks that float up off the band: x along the band (%), drift, rise, spin, delay.
interface Fleck {
  x: number;
  dx: number;
  rise: number;
  spin: number;
  delay: number;
  size: number;
  star?: boolean;
  light?: boolean;
}
const FLECKS: Fleck[] = [
  { x: 9, dx: -10, rise: 30, spin: -140, delay: 0, size: 4, light: true },
  { x: 21, dx: -4, rise: 40, spin: 160, delay: 0.12, size: 7, star: true },
  { x: 33, dx: 6, rise: 26, spin: 200, delay: 0.05, size: 3 },
  { x: 46, dx: -6, rise: 44, spin: -180, delay: 0.2, size: 4, light: true },
  { x: 58, dx: 5, rise: 34, spin: 120, delay: 0.08, size: 3 },
  { x: 69, dx: 9, rise: 42, spin: -160, delay: 0.16, size: 8, star: true },
  { x: 81, dx: 4, rise: 28, spin: 190, delay: 0.03, size: 4 },
  { x: 92, dx: 11, rise: 36, spin: -120, delay: 0.22, size: 3, light: true },
];

const STAR_D = 'M6 0C6.6 3.6 8.4 5.4 12 6C8.4 6.6 6.6 8.4 6 12C5.4 8.4 3.6 6.6 0 6C3.6 5.4 5.4 3.6 6 0Z';

const SATIN_BG =
  'linear-gradient(180deg, #24573D 0%, #19402C 18%, #133324 42%, #0F2B1E 64%, #14382A 84%, #1B4632 100%)';
const END_SHADE =
  'linear-gradient(90deg, rgba(6,20,13,0.45) 0%, rgba(6,20,13,0) 9%, rgba(6,20,13,0) 91%, rgba(6,20,13,0.45) 100%)';
const SHEEN =
  'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.10) 22%, rgba(255,255,255,0) 40%)';
const EDGE_LINE = 'linear-gradient(90deg, rgba(197,155,39,0.25), #E9D28B 20%, #C59B27 50%, #E9D28B 80%, rgba(197,155,39,0.25))';

const STYLES = `
@keyframes bribbon-sweep {
  0% { transform: translateX(-110%) skewX(-20deg); opacity: 0; }
  10% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translateX(330%) skewX(-20deg); opacity: 0; }
}
@keyframes bribbon-breathe {
  0%, 100% { transform: skewX(-0.6deg) translateY(0); }
  50% { transform: skewX(0.6deg) translateY(-0.5px); }
}
@keyframes bribbon-sway-l {
  0%, 100% { transform: rotate(-2deg); }
  50% { transform: rotate(2deg); }
}
@keyframes bribbon-sway-r {
  0%, 100% { transform: rotate(2deg); }
  50% { transform: rotate(-2deg); }
}
@keyframes bribbon-twinkle {
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.9; }
  50% { transform: scale(0.72) rotate(45deg); opacity: 0.65; }
}
.bribbon-sweep {
  position: absolute;
  top: -30%;
  bottom: -30%;
  left: 0;
  width: 30%;
  pointer-events: none;
  background: linear-gradient(90deg,
    rgba(233,210,139,0) 0%,
    rgba(233,210,139,0.18) 30%,
    rgba(255,246,214,0.62) 50%,
    rgba(233,210,139,0.18) 70%,
    rgba(233,210,139,0) 100%);
  mix-blend-mode: screen;
  transform: translateX(-110%) skewX(-20deg);
  opacity: 0;
  animation: bribbon-sweep 1.25s cubic-bezier(0.45, 0, 0.2, 1) forwards;
  will-change: transform, opacity;
}
.bribbon-breathe { animation: bribbon-breathe 7.2s ease-in-out 1.4s infinite; transform-origin: 50% 50%; }
.bribbon-sway-l { animation: bribbon-sway-l 6.4s ease-in-out 1.4s infinite; transform-origin: 100% 30%; }
.bribbon-sway-r { animation: bribbon-sway-r 6.4s ease-in-out 1.4s infinite; transform-origin: 0% 30%; }
.bribbon-twinkle { animation: bribbon-twinkle 3.4s ease-in-out infinite; }
.bribbon-paused .bribbon-breathe,
.bribbon-paused .bribbon-sway-l,
.bribbon-paused .bribbon-sway-r,
.bribbon-paused .bribbon-twinkle,
.bribbon-paused .bribbon-sweep { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .bribbon-breathe, .bribbon-sway-l, .bribbon-sway-r, .bribbon-twinkle { animation: none; }
  .bribbon-sweep { display: none; }
}
`;

/** Splits "Azisly.ai" into "Azisly" + ".ai" so the suffix can take the accent colour. */
const splitName = (name: string): [string, string] => {
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return [name, ''];
  return [name.slice(0, dot), name.slice(dot)];
};

const PartnerName = ({ name, logo }: { name: string; logo?: string }) => {
  const [base, suffix] = splitName(name);
  // Partners with a logo show it full-colour on a small white tile so the original artwork stays readable on the green band.
  if (logo) {
    return (
      <span className="inline-flex items-center rounded-md bg-white px-2.5 py-1 align-middle shadow-[0_2px_8px_-2px_rgba(0,0,0,0.45)] ring-1 ring-ochre-gold/60 sm:px-3">
        <img src={logo} alt={name} className="block h-[19px] w-auto sm:h-[27px]" draggable={false} />
      </span>
    );
  }
  return (
    <>
      {base}
      {suffix && <span className="italic text-ochre-light">{suffix}</span>}
    </>
  );
};

const nameClass =
  'col-start-1 row-start-1 whitespace-nowrap font-serif text-[13.5px] font-semibold leading-none tracking-[0.005em] text-warm-ivory sm:text-[20px]';

interface TailProps {
  side: 'left' | 'right';
  bodyGrad: string;
  reduce: boolean;
}

const Tail = ({ side, bodyGrad, reduce }: TailProps) => {
  const left = side === 'left';
  return (
    <motion.div
      aria-hidden="true"
      className={
        left
          ? 'pointer-events-none absolute -left-[28px] top-[8px] z-0 sm:-left-[34px] sm:top-[10px]'
          : 'pointer-events-none absolute -right-[28px] top-[8px] z-0 sm:-right-[34px] sm:top-[10px]'
      }
      style={{ transformPerspective: 420, transformOrigin: left ? '100% 40%' : '0% 40%' }}
      initial={reduce ? false : { rotateY: left ? -96 : 96, rotate: left ? 10 : -10, opacity: 0 }}
      animate={{ rotateY: 0, rotate: 0, opacity: 1 }}
      transition={{
        rotateY: { type: 'spring', stiffness: 170, damping: 11, delay: 0.72 },
        rotate: { type: 'spring', stiffness: 140, damping: 9, delay: 0.72 },
        opacity: { duration: 0.18, delay: 0.72 },
      }}
    >
      <div className={left ? 'bribbon-sway-l' : 'bribbon-sway-r'}>
        <svg
          viewBox={`0 0 ${TAIL_W} ${TAIL_H}`}
          preserveAspectRatio="none"
          focusable="false"
          className={
            left
              ? 'block h-[38px] w-[42px] drop-shadow-[0_6px_8px_rgba(12,35,24,0.28)] sm:h-[46px] sm:w-[50px]'
              : 'block h-[38px] w-[42px] -scale-x-100 drop-shadow-[0_6px_8px_rgba(12,35,24,0.28)] sm:h-[46px] sm:w-[50px]'
          }
        >
          <polygon points={TAIL_BODY} fill={`url(#${bodyGrad})`} />
          {/* gold hem lines, echoing the band */}
          <polyline
            points={`${TAIL_W},3 3.2,3`}
            fill="none"
            stroke="#C59B27"
            strokeOpacity="0.55"
            strokeWidth="0.8"
          />
          <polyline
            points={`${TAIL_W},${TAIL_H - 3} 3.2,${TAIL_H - 3}`}
            fill="none"
            stroke="#C59B27"
            strokeOpacity="0.55"
            strokeWidth="0.8"
          />
          {/* fold where the band turns back behind itself */}
          <polygon points={TAIL_FOLD} fill="#06140D" />
        </svg>
      </div>
    </motion.div>
  );
};

export default function BadgeRibbon({ partners }: PartnerBadgeProps) {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.visibilityState === 'hidden');
  // Re-keying these remounts the sweep / flecks, which replays their one-shot animation.
  const [sweepKey, setSweepKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const tailGrad = `bribbon-tail-${uid}`;

  const count = partners.length;
  const multi = count > 1;

  const sweep = useCallback(() => {
    if (!reduce) setSweepKey((k) => k + 1);
  }, [reduce]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Entrance flourish, once the band has unrolled.
  useEffect(() => {
    if (reduce) return;
    const id = window.setTimeout(() => {
      setSweepKey((k) => k + 1);
      setBurstKey((k) => k + 1);
    }, ENTRANCE_FLOURISH_MS);
    return () => window.clearTimeout(id);
  }, [reduce]);

  // Several partners: page-turn to the next name, with a glint across the band.
  useEffect(() => {
    if (!multi || hidden || hovering) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
      if (!reduce) setSweepKey((k) => k + 1);
    }, NAME_MS);
    return () => window.clearInterval(id);
  }, [multi, count, hidden, hovering, reduce]);

  // One partner: the name stays and the flourish loops.
  useEffect(() => {
    if (multi || reduce || hidden) return;
    const id = window.setInterval(() => {
      setSweepKey((k) => k + 1);
      setBurstKey((k) => k + 1);
    }, FLOURISH_MS);
    return () => window.clearInterval(id);
  }, [multi, reduce, hidden]);

  if (count === 0) return null;
  const partner = partners[index % count];

  return (
    <Link
      to={partner.href}
      aria-label={`Partnership: ${partner.name}`}
      onMouseEnter={() => {
        setHovering(true);
        sweep();
      }}
      onMouseLeave={() => setHovering(false)}
      onFocus={sweep}
      className={`group relative mx-auto inline-flex max-w-[620px] items-start justify-center rounded-md px-[28px] pb-[10px] pt-[4px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ochre-gold focus-visible:ring-offset-4 focus-visible:ring-offset-warm-ivory sm:px-[34px] sm:pb-[12px]${
        hidden ? ' bribbon-paused' : ''
      }`}
    >
      <style>{STYLES}</style>
      <span className="sr-only">Partnership: {partner.name}</span>

      <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={tailGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#174029" />
            <stop offset="0.45" stopColor="#0E281B" />
            <stop offset="1" stopColor="#0A1F15" />
          </linearGradient>
        </defs>
      </svg>

      <div aria-hidden="true" className="relative">
        <Tail side="left" bodyGrad={tailGrad} reduce={reduce} />
        <Tail side="right" bodyGrad={tailGrad} reduce={reduce} />

        {/* Band: lifts on hover, breathes at rest */}
        <div className="relative z-10 transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-focus-visible:-translate-y-[2px] motion-reduce:transition-none">
          <div className="bribbon-breathe">
            <div className="relative flex h-[38px] items-center sm:h-[46px]">
              {/* Satin body, unrolling from the centre */}
              <motion.div
                className="absolute inset-0 shadow-[0_10px_20px_-12px_rgba(12,35,24,0.6)] transition-shadow duration-300 group-hover:shadow-[0_14px_24px_-12px_rgba(12,35,24,0.7)]"
                style={{ backgroundImage: SATIN_BG, transformOrigin: '50% 50%' }}
                initial={reduce ? false : { scaleX: 0, opacity: 0.6 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.32, ease: EASE }}
              >
                <div className="absolute inset-0" style={{ backgroundImage: SHEEN }} />
                <div className="absolute inset-0" style={{ backgroundImage: END_SHADE }} />
                <div className="absolute inset-x-[6px] top-[3px] h-px" style={{ backgroundImage: EDGE_LINE }} />
                <div className="absolute inset-x-[6px] bottom-[3px] h-px" style={{ backgroundImage: EDGE_LINE }} />
                <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
              </motion.div>

              {/* Lettering */}
              <motion.div
                className="relative flex items-center gap-2 px-4 sm:gap-2.5 sm:px-7"
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.82, ease: EASE }}
              >
                <svg
                  viewBox="0 0 12 12"
                  focusable="false"
                  className="bribbon-twinkle hidden h-[11px] w-[11px] shrink-0 sm:block"
                >
                  <path d={STAR_D} fill="#E9D28B" />
                </svg>
                <span className="whitespace-nowrap font-mono text-[8px] font-semibold uppercase leading-none tracking-[0.2em] text-ochre-light sm:text-[10px] sm:tracking-[0.24em]">
                  Partnerships
                </span>
                <span className="h-[3px] w-[3px] shrink-0 rounded-full bg-ochre-gold sm:h-[4px] sm:w-[4px]" />
                <span className="grid" style={{ perspective: 420 }}>
                  {/* Sizers keep the band a fixed width across names */}
                  {partners.map((p) => (
                    <span key={`size-${p.name}`} className={`invisible ${nameClass}`}>
                      <PartnerName name={p.name} logo={p.logo} />
                    </span>
                  ))}
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={partner.name}
                      className={`${nameClass} text-center`}
                      style={{ transformOrigin: '50% 50%', backfaceVisibility: 'hidden' }}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -90, y: 3 }}
                      animate={reduce ? { opacity: 1 } : { opacity: 1, rotateX: 0, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, rotateX: 90, y: -3 }}
                      transition={{ duration: reduce ? 0.4 : 0.38, ease: EASE }}
                    >
                      <PartnerName name={partner.name} logo={partner.logo} />
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.div>

              {/* Gold foil light sweep */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {sweepKey > 0 && <span key={sweepKey} className="bribbon-sweep" />}
              </div>
            </div>
          </div>
        </div>

        {/* Gold flecks drifting up off the band */}
        {!reduce && burstKey > 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-[4px] z-20 h-0">
            {FLECKS.map((f, i) => (
              <motion.span
                key={`${burstKey}-${i}`}
                className="absolute block"
                style={{ left: `${f.x}%`, width: f.size, height: f.size, marginLeft: -f.size / 2 }}
                initial={{ opacity: 0, x: 0, y: 6, rotate: 0, scale: 0.4 }}
                animate={{ opacity: [0, 1, 1, 0], x: f.dx, y: -f.rise, rotate: f.spin, scale: 1 }}
                transition={{
                  duration: 1.7,
                  delay: f.delay,
                  ease: [0.16, 0.84, 0.3, 1],
                  opacity: { duration: 1.7, delay: f.delay, times: [0, 0.12, 0.6, 1] },
                }}
              >
                {f.star ? (
                  <svg viewBox="0 0 12 12" focusable="false" className="block h-full w-full">
                    <path d={STAR_D} fill="#E9D28B" />
                  </svg>
                ) : (
                  <span
                    className={
                      f.light
                        ? 'block h-full w-full rotate-45 rounded-[1px] bg-ochre-light'
                        : 'block h-full w-full rotate-45 rounded-[1px] bg-ochre-gold'
                    }
                  />
                )}
              </motion.span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
