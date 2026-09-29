import type { RefObject } from 'react';
import { motion } from 'framer-motion';

interface CopyChipsProps {
  textRef: RefObject<HTMLDivElement | null>;
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

const KEYWORDS = ['Incubation', 'Mentorship', 'Access to resources'];

const CopyChips = ({ textRef }: CopyChipsProps) => (
  <div ref={textRef} className="flex flex-col items-center">
    <motion.p
      {...fadeUp(0)}
      className="mb-5 inline-flex items-center gap-3 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#85650F]"
    >
      <span aria-hidden="true" className="h-px w-5 sm:w-7 bg-gradient-to-r from-ochre-gold/0 to-ochre-gold/80" />
      <span>TISS Incube Foundation<span className="hidden sm:inline">&nbsp;· Mumbai &amp; Pune</span></span>
      <span aria-hidden="true" className="h-px w-5 sm:w-7 bg-gradient-to-l from-ochre-gold/0 to-ochre-gold/80" />
    </motion.p>

    <motion.h1
      {...fadeUp(0.1)}
      className="text-4xl sm:text-5xl lg:text-[4.1rem] font-serif font-bold text-foundation-green tracking-[-0.02em] leading-[1.05] max-w-4xl [text-wrap:balance]"
    >
      Empowering startups for the <em className="silk-accent font-medium italic">next wave of innovations</em>.
    </motion.h1>

    <motion.p
      {...fadeUp(0.22)}
      className="mt-6 max-w-2xl font-sans text-base sm:text-lg leading-relaxed text-heritage-sage [text-wrap:pretty]"
    >
      A non-profit company by{' '}
      <span className="my-1.5 flex w-fit max-w-full mx-auto items-center gap-2 rounded-full border border-subtle-border bg-white py-1 pl-2 pr-3.5 text-left text-sm font-semibold leading-snug text-foundation-green shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:mx-0.5 sm:inline-flex sm:align-middle">
        <img src="/leadership/tiss.png" alt="" width={20} height={20} className="h-5 w-5 shrink-0 object-contain" />
        <span>Tata Institute of Social Sciences</span>
      </span>{' '}
      and{' '}
      <span className="my-1.5 flex w-fit max-w-full mx-auto items-center gap-2 rounded-full border border-subtle-border bg-white py-1 pl-2 pr-3.5 text-left text-sm font-semibold leading-snug text-foundation-green shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:mx-0.5 sm:inline-flex sm:align-middle">
        <img src="/leadership/bmcws.png" alt="" width={47} height={20} className="h-5 w-auto shrink-0 object-contain" />
        <span>Bombay Mothers and Children Welfare Society</span>
      </span>
      , supporting rural and social entrepreneurs with incubation, mentorship and access to resources.
    </motion.p>

    <motion.ul
      {...fadeUp(0.34)}
      aria-label="Support offered"
      className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-slate"
    >
      {KEYWORDS.map((word, i) => (
        <li key={word} className="inline-flex items-center gap-2.5">
          {i > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ochre-gold" />}
          <span className="rounded-md border border-subtle-border bg-warm-ivory px-2.5 py-1">{word}</span>
        </li>
      ))}
    </motion.ul>
  </div>
);

export default CopyChips;
