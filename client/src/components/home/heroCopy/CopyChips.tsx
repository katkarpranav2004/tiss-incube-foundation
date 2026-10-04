import { useEffect, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface CopyChipsProps {
  textRef: RefObject<HTMLDivElement | null>;
  /** Optional partner label shown under the headline. */
  partnerSlot?: ReactNode;
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

// The three power lines. Shown one at a time: each fades out, then the next fades in.
const POWER_LINES = ['Grass roots to global', 'Tech for societies', 'Incubate, Innovate, Impact'];
const HOLD_MS = 3600;

function PowerLines() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % POWER_LINES.length), HOLD_MS);
    return () => window.clearInterval(id);
  }, [reduce]);

  // All three lines share one grid cell, so the block keeps the height of the tallest line
  // and nothing around it shifts while the lines change.
  return (
    <h1 className="relative grid max-w-4xl text-4xl sm:text-5xl lg:text-[4.1rem] font-serif font-bold text-foundation-green tracking-[-0.02em] leading-[1.05] [text-wrap:balance]">
      <span className="sr-only">{POWER_LINES.join('. ')}.</span>
      {POWER_LINES.map((line) => (
        <span key={line} aria-hidden="true" className="invisible col-start-1 row-start-1">
          {line}
        </span>
      ))}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={POWER_LINES[index]}
          aria-hidden="true"
          className="col-start-1 row-start-1 flex items-center justify-center text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="silk-accent">{POWER_LINES[index]}</span>
        </motion.span>
      </AnimatePresence>
    </h1>
  );
}

const CopyChips = ({ textRef, partnerSlot }: CopyChipsProps) => (
  <div ref={textRef} className="relative flex flex-col items-center">
    <motion.p
      {...fadeUp(0)}
      className="mb-5 inline-flex items-center gap-3 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#85650F]"
    >
      <span aria-hidden="true" className="h-px w-5 sm:w-7 bg-gradient-to-r from-ochre-gold/0 to-ochre-gold/80" />
      <span>TISS Incube Foundation</span>
      <span aria-hidden="true" className="h-px w-5 sm:w-7 bg-gradient-to-l from-ochre-gold/0 to-ochre-gold/80" />
    </motion.p>

    <motion.div {...fadeUp(0.1)} className="flex justify-center">
      <PowerLines />
    </motion.div>

    {partnerSlot && (
      <motion.div {...fadeUp(0.16)} className="relative mt-6 flex w-full justify-center">
        {partnerSlot}
      </motion.div>
    )}

    <motion.p
      {...fadeUp(0.22)}
      className="mt-6 max-w-2xl font-sans text-base sm:text-lg leading-relaxed text-heritage-sage [text-wrap:pretty]"
    >
      A non-profit company by <strong className="font-bold text-foundation-green">Tata Institute of Social Sciences</strong> and{' '}
      <strong className="font-bold text-foundation-green">Bombay Mothers and Children Welfare Society</strong>, supporting rural and social
      entrepreneurs with incubation, mentorship and access to resources.
    </motion.p>
  </div>
);

export default CopyChips;
