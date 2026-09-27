import { useEffect, useState } from 'react';
import { motion, type Transition } from 'framer-motion';
import BlurWords from './home/BlurWords';

interface Logo {
  src: string;
  name: string;
}

interface Person {
  name: string;
  role: string;
  detail: string;
  photo: string;
  logos: Logo[];
  group?: string;
}

const LEADERSHIP: Person[] = [
  {
    name: 'Prof. Satyajit Majumdar',
    role: 'Managing Director, TIF',
    detail: 'Ex-Professor & Dean, School of Management and Labour Studies, Tata Institute of Social Sciences, Mumbai.',
    photo: '/team/majumdar.jpg',
    logos: [
      { src: '/leadership/tiss.png', name: 'Tata Institute of Social Sciences' },
      { src: '/leadership/coal-india.png', name: 'Coal India' },
      { src: '/leadership/isi.png', name: 'Indian Statistical Institute' },
      { src: '/leadership/tapmi.png', name: 'TAPMI' },
      { src: '/leadership/sgsits.png', name: 'SGSITS Indore' },
      { src: '/leadership/bits-pilani.png', name: 'BITS Pilani' },
    ],
  },
  {
    name: 'Sujay Dixit',
    role: 'CEO, TIF',
    detail: 'Ex-Unilever, Glenmark Pharma, Hindustan Coca-Cola Beverages Pvt Ltd., Celio.',
    photo: '/team/dixit.jpg',
    logos: [
      { src: '/leadership/tiss.png', name: 'Tata Institute of Social Sciences' },
      { src: '/leadership/unilever.png', name: 'Unilever' },
      { src: '/leadership/glenmark.png', name: 'Glenmark Pharmaceuticals' },
      { src: '/leadership/hindustan-coca-cola.png', name: 'Hindustan Coca-Cola Beverages' },
      { src: '/leadership/celio.png', name: 'Celio' },
      { src: '/leadership/acc.png', name: 'ACC' },
      { src: '/leadership/xlri.png', name: 'XLRI Xavier School of Management' },
      { src: '/leadership/nmims.png', name: 'NMIMS' },
    ],
  },
];

const BOARD: Person[] = [
  {
    name: 'Dr. Vipin Kumar',
    role: 'Board of Directors',
    detail: 'Chief Scientist, National Innovation Foundation – India.',
    photo: '/team/vipin.jpg',
    logos: [
      { src: '/leadership/nif.png', name: 'National Innovation Foundation' },
      { src: '/leadership/dst.png', name: 'Department of Science & Technology' },
      { src: '/leadership/iit-delhi.png', name: 'IIT Delhi' },
    ],
  },
  {
    name: 'Dr. Madhav Sathe',
    role: 'Board of Directors',
    detail: 'Anaesthesiologist — Bombay Hospital & Breach Candy Hospital · Secretary, BMCWS · Visiting Faculty, TISS Mumbai & University of Mumbai.',
    photo: '/team/sathe.jpg',
    logos: [
      { src: '/leadership/bombay-hospital.png', name: 'Bombay Hospital' },
      { src: '/leadership/breach-candy.png', name: 'Breach Candy Hospital Trust' },
      { src: '/leadership/bmcws.png', name: 'Bombay Mothers and Children Welfare Society' },
      { src: '/leadership/tiss.png', name: 'Tata Institute of Social Sciences' },
      { src: '/leadership/mumbai-university.png', name: 'University of Mumbai' },
    ],
  },
  {
    name: 'Dr. Archana Singh',
    role: 'Board of Directors',
    detail: 'Assistant Professor, Tata Institute of Social Sciences, Mumbai.',
    photo: '/team/singh.jpg',
    logos: [{ src: '/leadership/tiss.png', name: 'Tata Institute of Social Sciences' }],
  },
];


const PEOPLE: Person[] = [
  ...LEADERSHIP.map((p) => ({ ...p, group: 'Leadership Team' })),
  ...BOARD.map((p) => ({ ...p, group: 'Board of Directors' })),
];

const CARD_W = 300;

function PersonCard({ person }: { person: Person }) {
  return (
    <div
      className="flex min-h-[21rem] flex-col items-center rounded-2xl border border-stone-200/80 bg-white px-6 pb-6 pt-7 text-center shadow-[0_24px_50px_-24px_rgba(12,35,24,0.35)]"
      style={{ width: CARD_W }}
    >
      <div className="h-14 w-14 overflow-hidden rounded-xl bg-warm-alabaster shadow-[0_8px_18px_-8px_rgba(12,35,24,0.45)] ring-2 ring-white">
        <img src={person.photo} alt={person.name} className="h-full w-full object-cover" draggable={false} />
      </div>
      <h3 className="mt-3 font-serif text-lg font-bold text-foundation-dark">{person.name}</h3>
      <p className="mt-0.5 text-xs text-stone-slate">{person.role}</p>

      {/* Associated-with logos sit where the reference shows its star rating */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
        {person.logos.map((logo) => (
          <img key={logo.name} src={logo.src} alt={logo.name} title={logo.name} className="h-5 w-auto max-w-[3.25rem] object-contain" loading="lazy" />
        ))}
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-stone-slate">{person.detail}</p>
      <span className="mt-auto pt-4 font-mono text-[9px] font-bold uppercase tracking-widest text-brand-green">{person.group}</span>
    </div>
  );
}

// Open envelope the first card slides out of on scroll-in. Back and front
// are separate layers so the card can sit between them while it rises.
const POCKET = 'polygon(50% 14%, 100% 40%, 100% 100%, 0 100%, 0 40%)';
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_SLIDE: [number, number, number, number] = [0.32, 0.72, 0, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const EASE_RISE: [number, number, number, number] = [0.33, 1, 0.68, 1];
// Gentler tail than EASE_OUT so the entry doesn't crawl at the end.
const EASE_ENTER: [number, number, number, number] = [0.25, 1, 0.5, 1];

// Envelope size and where it sits in the stage.
const ENV_W = 'min(30rem, 94vw)';
const ENV_H = 340;
const ENVELOPE_TOP = 145;
// How far below its resting place the envelope (with the card inside) starts.
const ENTER_OFFSET = 280;
// Card position while tucked inside the envelope: only its top edge peeks out.
const CARD_TUCKED_Y = 130;

// Intro timeline, in seconds from the moment the stage scrolls into view.
// Envelope and card move as one group while entering, so the card can never
// drift outside the envelope.
const T = {
  enterDur: 1.4, // group slides up from below
  // The rise starts while the group is still easing to a stop, so the
  // entry flows straight into the pull-out with no visible pause.
  rise: 1.0, // card rises out of the pocket
  riseDur: 0.75,
  sink: 1.3, // envelope drops away and fades
  sinkDur: 1.2,
  sides: 1.6, // neighbouring cards fade in
  buttons: 1.9,
  settled: 2.6, // intro card hands over to the carousel
};

const envelopeBox = {
  top: ENVELOPE_TOP,
  width: ENV_W,
  height: ENV_H,
  left: `calc(50% - ${ENV_W} / 2)`,
} as const;

function EnvelopeLayer({ layer }: { layer: 'back' | 'front' }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 0, y: 200 }}
      transition={{ duration: T.sinkDur, delay: T.sink, ease: EASE_IN_OUT }}
      className={`pointer-events-none absolute ${layer === 'front' ? 'z-20' : 'z-0'}`}
      style={envelopeBox}
    >
      {layer === 'front' ? (
        <>
          <div className="absolute inset-0 rounded-b-xl bg-gradient-to-b from-white to-stone-100" style={{ clipPath: POCKET }} />
          <div
            className="absolute inset-0"
            style={{
              clipPath: POCKET,
              background:
                'linear-gradient(to top right, transparent 49.7%, rgba(12,35,24,0.08) 50%, transparent 50.3%), linear-gradient(to top left, transparent 49.7%, rgba(12,35,24,0.08) 50%, transparent 50.3%)',
            }}
          />
        </>
      ) : (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-brand-green to-foundation-green shadow-[0_40px_80px_-36px_rgba(12,35,24,0.55)]" />
      )}
    </motion.div>
  );
}

// One-off intro: envelope (back + front) with the first card tucked between
// them, sliding up together. The card then rises to exactly where the
// carousel shows its centre card, so the hand-over is invisible.
function EnvelopeIntro({ person }: { person: Person }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      initial={{ y: ENTER_OFFSET, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ y: { duration: T.enterDur, ease: EASE_ENTER }, opacity: { duration: 0.5, ease: 'easeOut' } }}
    >
      <EnvelopeLayer layer="back" />
      <motion.div
        className="absolute left-1/2 top-0 z-10"
        style={{ width: CARD_W, marginLeft: -CARD_W / 2 }}
        initial={{ y: CARD_TUCKED_Y, rotate: 3, scale: 0.96 }}
        animate={{ y: 0, rotate: 0, scale: 1 }}
        transition={{ duration: T.riseDur, delay: T.rise, ease: EASE_RISE }}
      >
        <PersonCard person={person} />
      </motion.div>
      <EnvelopeLayer layer="front" />
    </motion.div>
  );
}

const LeadershipTeam = () => {
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  // The first card rises between the envelope layers while the envelope
  // sinks away, so the pocket never pops over it. `settled` marks the end
  // of that intro so later moves use the slide timing.
  const [settled, setSettled] = useState(false);
  // Until the first click the centre card swaps in instantly, so the intro
  // card and the carousel card never cross-fade.
  const [navigated, setNavigated] = useState(false);
  const [sideX, setSideX] = useState(420);
  const n = PEOPLE.length;

  useEffect(() => {
    const onResize = () => setSideX(window.innerWidth < 640 ? 300 : window.innerWidth < 1024 ? 360 : 420);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!opened) return;
    const id = setTimeout(() => setSettled(true), T.settled * 1000);
    return () => clearTimeout(id);
  }, [opened]);

  const go = (d: number) => {
    setNavigated(true);
    setIndex((i) => (i + d + n) % n);
  };

  return (
    <section className="w-full overflow-hidden border-b border-subtle-border bg-warm-ivory py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-12">
        <div className="mb-10 text-center">
          <div className="mb-1.5 inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-foundation-green">Democratic Governance</span>
          </div>
          <h2 className="font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">
            <BlurWords text="Leadership Team & Board of Directors" />
          </h2>
        </div>

        <motion.div
          className="relative mx-auto h-[26rem]"
          onViewportEnter={() => setOpened(true)}
          viewport={{ once: true, amount: 0.3 }}
        >
          {opened && !settled && <EnvelopeIntro person={PEOPLE[0]} />}

          {PEOPLE.map((person, i) => {
            let k = (((i - index) % n) + n) % n;
            if (k > n / 2) k -= n;
            const center = k === 0;
            const side = Math.abs(k) === 1;

            // The carousel stays hidden until the intro hands over; the centre
            // card then appears exactly where the intro card came to rest.
            const target = !settled
              ? center
                ? { x: 0, y: 0, rotate: 0, scale: 1, opacity: 0, filter: 'blur(0px)' }
                : side && opened
                  ? { x: k * sideX, y: 26, rotate: k * 8, scale: 0.92, opacity: 0.55, filter: 'blur(5px)' }
                  : { x: k * sideX * 1.3, y: 0, rotate: k * 10, scale: 0.9, opacity: 0, filter: 'blur(8px)' }
              : center
                ? { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }
                : side
                  ? { x: k * sideX, y: 26, rotate: k * 8, scale: 0.92, opacity: 0.55, filter: 'blur(5px)' }
                  : { x: Math.sign(k) * sideX * 1.8, y: 60, rotate: k * 8, scale: 0.86, opacity: 0, filter: 'blur(10px)' };

            const transition: Transition = !opened || (center && !settled) || (center && !navigated)
              ? { duration: 0 }
              : side && !settled
                ? { ease: EASE_SLIDE, duration: 0.7, delay: T.sides }
                : { ease: EASE_SLIDE, duration: 0.9 };

            return (
              <motion.div
                key={person.name}
                className={`absolute left-1/2 top-0 ${center ? 'z-10' : 'z-[5]'} ${side ? 'cursor-pointer' : ''}`}
                style={{ width: CARD_W, marginLeft: -CARD_W / 2, transformOrigin: '50% 50%' }}
                initial={false}
                animate={target}
                transition={transition}
                onClick={side ? () => go(k) : undefined}
                aria-hidden={!center}
              >
                <PersonCard person={person} />
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          initial={false}
          animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 10 }}
          transition={{ duration: 0.7, delay: opened ? T.buttons : 0, ease: EASE_OUT }}
          className="mt-6 flex items-center justify-center gap-3"
        >
          {[
            { d: -1, icon: 'chevron_left', label: 'Previous' },
            { d: 1, icon: 'chevron_right', label: 'Next' },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              aria-label={b.label}
              onClick={() => go(b.d)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-foundation-dark shadow-[0_6px_14px_-8px_rgba(12,35,24,0.35)] transition-colors hover:border-foundation-green hover:text-foundation-green"
            >
              <span className="material-symbols-outlined text-[20px]">{b.icon}</span>
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default LeadershipTeam;
