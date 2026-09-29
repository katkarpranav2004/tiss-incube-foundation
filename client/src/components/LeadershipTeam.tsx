import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { motion } from 'framer-motion';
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
  /** CSS object-position for the photo crop (defaults to centre-top). */
  photoPos?: string;
  logos: Logo[];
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
    ...LEADERSHIP[0],
    role: 'Board of Directors',
    detail: 'Managing Director, TIF · Ex-Professor & Dean, School of Management and Labour Studies, Tata Institute of Social Sciences, Mumbai.',
  },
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
    photoPos: '45% 28%',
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

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Cards rise in one after another as the section scrolls into view.
const rise = (i: number) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.8, delay: 0.12 * i, ease: EASE },
});

const canTilt = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Card with a gentle 3D tilt and a soft spotlight that follow the cursor.
 * Pointer moves only write CSS variables on this one element (batched per
 * frame), so hovering never re-renders React or touches layout.
 */
function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const target = useRef({ x: 0.5, y: 0.5 });
  const [enabled] = useState(canTilt);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const apply = useCallback(() => {
    frame.current = 0;
    const el = ref.current;
    if (!el) return;
    const { x, y } = target.current;
    el.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  }, []);

  const onMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!enabled) return;
      const r = e.currentTarget.getBoundingClientRect();
      target.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      if (!frame.current) frame.current = requestAnimationFrame(apply);
    },
    [enabled, apply]
  );

  const onLeave = useCallback(() => {
    target.current = { x: 0.5, y: 0.5 };
    if (!frame.current) frame.current = requestAnimationFrame(apply);
  }, [apply]);

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group relative h-full overflow-hidden rounded-[22px] border border-stone-200/80 bg-white shadow-[0_10px_30px_-18px_rgba(12,35,24,0.35)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:[transform:perspective(900px)_translateY(-4px)_rotateX(var(--rx))_rotateY(var(--ry))] hover:border-brand-green/30 hover:shadow-[0_28px_50px_-24px_rgba(12,35,24,0.45)] ${className}`}
      style={{ '--rx': '0deg', '--ry': '0deg', '--mx': '50%', '--my': '50%' } as CSSProperties}
    >
      {/* Cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx) var(--my), rgba(106,180,62,0.12), transparent 45%)' }}
      />
      {/* Accent line that draws in along the top edge on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-brand-green via-ochre-gold to-brand-green transition-transform duration-700 ease-out group-hover:scale-x-100"
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

function Photo({ person, className }: { person: Person; className: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden bg-warm-alabaster ring-4 ring-white shadow-[0_12px_24px_-12px_rgba(12,35,24,0.5)] ${className}`}>
      <img
        src={person.photo}
        alt={person.name}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
        style={{ objectPosition: person.photoPos ?? '50% 20%' }}
      />
      {/* Warm brand tint that lifts away on hover */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foundation-green/25 to-transparent transition-opacity duration-500 group-hover:opacity-0" />
    </div>
  );
}

function Logos({ logos, center = false }: { logos: Logo[]; center?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${center ? 'justify-center' : ''}`}>
      {logos.map((logo, i) => (
        <img
          key={logo.name}
          src={logo.src}
          alt={logo.name}
          title={logo.name}
          loading="lazy"
          decoding="async"
          className="h-6 w-auto max-w-[3.75rem] object-contain opacity-60 grayscale transition-[filter,opacity,transform] duration-500 ease-out hover:!scale-125 group-hover:opacity-100 group-hover:grayscale-0"
          style={{ transitionDelay: `${i * 40}ms, ${i * 40}ms, 0ms` }}
        />
      ))}
    </div>
  );
}

function LeaderCard({ person, index }: { person: Person; index: number }) {
  return (
    <motion.div {...rise(index)} className="h-full">
      <TiltCard>
        <div className="flex h-full flex-col gap-5 p-6 sm:flex-row sm:p-7">
          <Photo person={person} className="h-40 w-32 rounded-2xl sm:h-44 sm:w-36" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-forest-leaf">Leadership Team</span>
            <h3 className="mt-1.5 font-serif text-2xl font-bold leading-tight text-foundation-dark">{person.name}</h3>
            <p className="mt-1 text-sm font-semibold text-foundation-green">{person.role}</p>
            <p className="mt-3 text-[13.5px] leading-relaxed text-stone-slate">{person.detail}</p>
            <div className="mt-auto pt-5">
              <p className="mb-2 font-mono text-[9.5px] font-bold uppercase tracking-widest text-stone-slate">Associated with</p>
              <Logos logos={person.logos} />
            </div>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}

function BoardCardBody({ person }: { person: Person }) {
  return (
    <TiltCard>
      <div className="flex h-full flex-col items-center p-6 text-center">
        <Photo person={person} className="h-24 w-24 rounded-2xl" />
        <h4 className="mt-4 font-serif text-xl font-bold leading-tight text-foundation-dark">{person.name}</h4>
        <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-widest text-forest-leaf">{person.role}</p>
        <p className="mt-3 text-[13px] leading-relaxed text-stone-slate">{person.detail}</p>
        <div className="mt-auto w-full border-t border-stone-200/70 pt-4">
          <Logos logos={person.logos} center />
        </div>
      </div>
    </TiltCard>
  );
}

// ---- Board of Directors envelope intro -------------------------------------
// The board cards start tucked, fanned, inside an open green envelope. As the
// grid scrolls into view the envelope slides up with them, the cards rise out
// of the pocket and fly to their grid slots, and the envelope sinks away.
// Transform/opacity only; the envelope unmounts once the intro is done.
const POCKET = 'polygon(50% 14%, 100% 40%, 100% 100%, 0 100%, 0 40%)';
const EASE_ENTER: [number, number, number, number] = [0.25, 1, 0.5, 1];
const EASE_RISE: [number, number, number, number] = [0.33, 1, 0.68, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const ENV_W = 480;
const ENV_TOP_MAX = 145; // preferred envelope top, relative to the grid's top edge
// The section clips 64px (py-16) below the grid, so the envelope must end
// above that; its size and the tucked position are derived from the real
// card heights (see measure()).
const ENTER_OFFSET = 280; // how far below its resting place the group starts
const T = { enterDur: 1.4, rise: 1.0, riseDur: 1.35, stagger: 0.1, sink: 1.55, sinkDur: 1.1, settled: 3.4 };

function EnvelopeLayer({
  layer,
  width,
  top,
  height,
  opened,
}: {
  layer: 'back' | 'front';
  width: number;
  top: number;
  height: number;
  opened: boolean;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1, y: 0 }}
      animate={opened ? { opacity: 0, y: 220 } : { opacity: 1, y: 0 }}
      transition={{ duration: T.sinkDur, delay: T.sink, ease: EASE_IN_OUT }}
      className={`pointer-events-none absolute ${layer === 'front' ? 'z-20' : 'z-0'}`}
      style={{ top, left: `calc(50% - ${width / 2}px)`, width, height }}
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

type Slot = { dx: number; dy: number };
type Geometry = { slots: Slot[]; envTop: number; envH: number; tuckedY: number };

function BoardEnvelope({ people }: { people: Person[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  // The envelope only makes sense when cards sit side by side; a single
  // column (phones) or reduced motion gets a simple staggered rise instead.
  const [mode, setMode] = useState<'envelope' | 'rise'>(() =>
    typeof window !== 'undefined' &&
    window.innerWidth >= 640 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'envelope'
      : 'rise'
  );
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [opened, setOpened] = useState(false);
  const [settled, setSettled] = useState(false);

  // Offset from each card's grid slot to the envelope mouth. offsetLeft/Top
  // ignore transforms, so this is stable while the cards are displaced.
  useLayoutEffect(() => {
    if (mode !== 'envelope' || opened) return;
    const grid = gridRef.current;
    if (!grid) return;
    const measure = () => {
      const cells = cellRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      const G = grid.offsetHeight;
      const H = Math.max(0, ...cells.map((el) => el.offsetHeight));
      // Pocket deep enough to hold a tucked (0.9x) card, ending above the clip.
      const envH = Math.round(H * 0.9) + 40;
      const envTop = Math.min(ENV_TOP_MAX, G + 40 - envH);
      const tuckedY = envTop - 15; // only the cards' top edges peek out
      const cx = grid.clientWidth / 2;
      setGeo({
        envTop,
        envH,
        tuckedY,
        slots: cellRefs.current.map((el) =>
          el ? { dx: cx - (el.offsetLeft + el.offsetWidth / 2), dy: tuckedY - el.offsetTop } : { dx: 0, dy: 0 }
        ),
      });
    };
    measure();
    // Re-measure when lazy logos/fonts change card heights or the width changes.
    // Transforms don't affect the grid's box, so this cannot loop.
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    return () => ro.disconnect();
  }, [mode, opened]);

  // Rotating a tablet/phone to a narrow width before the intro: fall back to
  // the simple rise (never back again, so the intro can't replay).
  useEffect(() => {
    if (mode !== 'envelope' || opened) return;
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = () => {
      if (!mq.matches) setMode('rise');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mode, opened]);

  useEffect(() => {
    if (!opened) return;
    const id = setTimeout(() => setSettled(true), T.settled * 1000);
    return () => clearTimeout(id);
  }, [opened]);

  const grid = (
    <div ref={gridRef} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {people.map((p, i) => {
        if (mode === 'rise') {
          return (
            <motion.div key={p.name} {...rise(i)} className="h-full">
              <BoardCardBody person={p} />
            </motion.div>
          );
        }
        if (!geo) {
          // Measuring pass (before first paint): plain cells in their grid slots.
          return (
            <div key={`${p.name}-measure`} ref={(el) => { cellRefs.current[i] = el; }} className="h-full opacity-0">
              <BoardCardBody person={p} />
            </div>
          );
        }
        const n = people.length;
        const spread = i - (n - 1) / 2; // -1.5 … 1.5 for four cards
        const { dx, dy } = geo.slots[i] ?? { dx: 0, dy: 0 };
        const tucked = { x: dx + spread * 14, y: dy, rotate: spread * 4, scale: 0.9 };
        const lifted = { x: dx + spread * 40, y: dy - geo.tuckedY - 60 };
        return (
          <motion.div
            key={`${p.name}-envelope`}
            ref={(el) => { cellRefs.current[i] = el; }}
            className="relative z-10 h-full"
            initial={tucked}
            animate={
              opened
                ? { x: [tucked.x, lifted.x, 0], y: [tucked.y, lifted.y, 0], rotate: [tucked.rotate, spread * 2, 0], scale: [0.9, 0.96, 1] }
                : tucked
            }
            transition={{
              duration: T.riseDur,
              delay: T.rise + i * T.stagger,
              times: [0, 0.42, 1],
              ease: [EASE_RISE, EASE_IN_OUT],
            }}
          >
            <BoardCardBody person={p} />
          </motion.div>
        );
      })}
    </div>
  );

  if (mode === 'rise') return grid;

  return (
    <motion.div
      className="relative"
      initial={{ y: ENTER_OFFSET, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      onViewportEnter={() => setOpened(true)}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ y: { duration: T.enterDur, ease: EASE_ENTER }, opacity: { duration: 0.5, ease: 'easeOut' } }}
    >
      {!settled && geo && <EnvelopeLayer layer="back" width={ENV_W} top={geo.envTop} height={geo.envH} opened={opened} />}
      {grid}
      {!settled && geo && <EnvelopeLayer layer="front" width={ENV_W} top={geo.envTop} height={geo.envH} opened={opened} />}
    </motion.div>
  );
}

const LeadershipTeam = () => (
  <section className="relative isolate w-full overflow-hidden border-b border-subtle-border bg-warm-ivory py-14 sm:py-16">
    {/* Ambient background: slow-drifting glows + faint dot grid */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="ventures-glow-a absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-green/10 blur-3xl" />
      <div className="ventures-glow-b absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-ochre-gold/10 blur-3xl" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(19,51,36,0.06)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
    </div>

    <div className="mx-auto w-full max-w-6xl px-6 lg:px-12">
      <div className="mb-9 text-center">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-white/80 px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-brand-green" />
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green">Democratic Governance</span>
        </div>
        <h2 className="font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">
          <BlurWords text="Leadership Team & Board of Directors" />
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-stone-slate">
          The people steering TIF's mission — drawn from TISS, industry, innovation and public health.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {LEADERSHIP.map((p, i) => (
          <LeaderCard key={p.name} person={p} index={i} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="my-8 flex items-center gap-4"
      >
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-stone-300" />
        <h3 className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-foundation-green">Board of Directors</h3>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-stone-300" />
      </motion.div>

      <BoardEnvelope people={BOARD} />
    </div>
  </section>
);

export default LeadershipTeam;
