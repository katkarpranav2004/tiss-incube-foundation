import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { AI_ENTREPRENEURSHIP } from '../../data/courses';
import RegisterDialog from '../../components/courses/RegisterDialog';
import type { CourseHeroProps } from '../../components/courses/heroes/types';
import HeroSplit from '../../components/courses/heroes/HeroSplit';
import HeroSilk from '../../components/courses/heroes/HeroSilk';
import HeroMentorWall from '../../components/courses/heroes/HeroMentorWall';
import HeroJourney from '../../components/courses/heroes/HeroJourney';
import HeroDashboard from '../../components/courses/heroes/HeroDashboard';

const VARIANTS: { key: string; name: string; note: string; Hero: ComponentType<CourseHeroProps> }[] = [
  { key: 'split', name: 'Split + floating badges', note: 'Current live design', Hero: HeroSplit },
  { key: 'silk', name: 'Silk', note: 'Same animated silk as the homepage', Hero: HeroSilk },
  { key: 'mentors', name: 'Mentor wall', note: 'Drifting wall of all 6 mentors', Hero: HeroMentorWall },
  { key: 'journey', name: 'Journey', note: 'Learn → Prove → Certified path', Hero: HeroJourney },
  { key: 'dashboard', name: 'AI dashboard', note: 'Live AI workspace mockup', Hero: HeroDashboard },
];

/**
 * Dev-only comparison page for the course hero variants (/hero-lab).
 * Pick a variant with the switcher (or ←/→ keys); ?v=<key> links to one.
 */
const HeroLab = () => {
  const [params, setParams] = useSearchParams();
  const index = Math.max(0, VARIANTS.findIndex((v) => v.key === params.get('v')));
  const [open, setOpen] = useState(false);
  const current = VARIANTS[index];

  const go = (i: number) => setParams({ v: VARIANTS[(i + VARIANTS.length) % VARIANTS.length].key }, { replace: true });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (open || (e.target as HTMLElement)?.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const Hero = current.Hero;
  return (
    <div className="bg-warm-alabaster">
      {/* Switcher */}
      <div className="sticky top-20 z-30 border-b border-subtle-border bg-warm-ivory/95">
        <div className="mx-auto flex max-w-6xl items-center gap-3 overflow-x-auto px-5 py-2.5">
          <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-widest text-[#85650F]">Hero lab</span>
          {VARIANTS.map((v, i) => (
            <button
              key={v.key}
              type="button"
              onClick={() => go(i)}
              aria-pressed={i === index}
              className={clsx(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                i === index
                  ? 'border-foundation-green bg-foundation-green text-warm-ivory'
                  : 'border-subtle-border bg-white text-foundation-dark hover:border-brand-green/50'
              )}
            >
              {i + 1}. {v.name}
            </button>
          ))}
          <span className="ml-auto hidden shrink-0 text-xs text-stone-slate md:inline">{current.note} · use ← → keys</span>
        </div>
      </div>

      <Hero key={current.key} course={AI_ENTREPRENEURSHIP} onRegister={() => setOpen(true)} />

      <div className="mx-auto max-w-6xl px-5 py-16 text-center text-sm text-stone-slate">
        The rest of the course page continues below the hero. Pick the variant you like — it’s a one-line switch in TifCourseDetail.tsx.
      </div>

      <RegisterDialog course={AI_ENTREPRENEURSHIP} open={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default HeroLab;
