import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { initHeroBackground } from './silk/silkEngine';

// "Silk of First Light": translucent handloom silk in leaf-green and gold
// drifting through an ivory dawn, with a golden zari thread of light running
// along it. The WebGL engine lives in ./silk/silkEngine; this component only
// mounts its canvas + static poster and tears it down on unmount.
//
// The poster SVG paints instantly (and is the fallback when WebGL is
// unavailable or lost); the engine fades the canvas in over it once the
// shader has compiled during idle time, so first paint is never blocked.
const SilkHeroBackground = ({ textRef }: { textRef: RefObject<HTMLElement | null> }) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!heroRef.current || !canvasRef.current) return;
    const bg = initHeroBackground(canvasRef.current, {
      hero: heroRef.current,
      textEl: textRef.current,
      poster: posterRef.current,
    });
    return () => bg.destroy();
  }, [textRef]);

  return (
    <div
      ref={heroRef}
      aria-hidden="true"
      className="silk-hero pointer-events-none absolute inset-x-0 top-0 z-0 h-[calc(100svh-5rem)] max-h-[900px] min-h-[620px] overflow-hidden"
    >
      <svg
        ref={posterRef}
        className="absolute inset-0 block h-full w-full"
        viewBox="0 0 1440 860"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="silk-pg-sage" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2D5A43" stopOpacity=".10" />
            <stop offset=".6" stopColor="#2D5A43" stopOpacity=".16" />
            <stop offset="1" stopColor="#6ab43e" stopOpacity=".10" />
          </linearGradient>
          <linearGradient id="silk-pg-leaf" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#6ab43e" stopOpacity=".16" />
            <stop offset=".55" stopColor="#A9D18E" stopOpacity=".30" />
            <stop offset="1" stopColor="#E9D28B" stopOpacity=".18" />
          </linearGradient>
          <linearGradient id="silk-pg-gold" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#E9D28B" stopOpacity=".22" />
            <stop offset=".6" stopColor="#E9D28B" stopOpacity=".38" />
            <stop offset="1" stopColor="#C59B27" stopOpacity=".22" />
          </linearGradient>
          <filter id="silk-pg-soft" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <g className="silk-poster-ribbons" fill="none" strokeLinecap="round">
          <path filter="url(#silk-pg-soft)" stroke="url(#silk-pg-sage)" strokeWidth="140" d="M-80 800 C 300 760, 760 700, 1060 520 S 1400 120, 1520 -60" />
          <path stroke="url(#silk-pg-leaf)" strokeWidth="96" d="M-80 700 C 320 680, 740 620, 1010 430 S 1330 60, 1480 -80" />
          <path stroke="url(#silk-pg-gold)" strokeWidth="84" d="M-80 760 C 330 740, 760 660, 1040 470 S 1370 90, 1500 -70" />
          <path stroke="#245037" strokeOpacity=".20" strokeWidth="10" strokeDasharray="9 5" d="M-80 730 C 330 710, 752 632, 1026 446 S 1352 64, 1482 -92" />
          <path stroke="#C59B27" strokeOpacity=".45" strokeWidth="2" d="M-80 727 C 330 707, 752 629, 1026 443 S 1352 61, 1482 -95" />
        </g>
      </svg>
      <canvas ref={canvasRef} className="silk-hero-canvas" />
      {/* Melts the canvas's bottom edge into the section background */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-warm-alabaster/0 to-warm-alabaster sm:h-40" />
    </div>
  );
};

export default SilkHeroBackground;
