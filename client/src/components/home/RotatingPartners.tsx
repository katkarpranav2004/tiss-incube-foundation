import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import BlurWords from './BlurWords';

const partners = [
  { src: '/partners/british-council.png', name: 'British Council' },
  { src: '/partners/british-high-commission.png', name: 'British High Commission' },
  { src: '/partners/unctad.png', name: 'UN UNCTAD' },
  { src: '/partners/unesco.png', name: 'UNESCO' },
  { src: '/partners/birac.png', name: 'BIRAC' },
  { src: '/partners/dst.png', name: 'Department of Science & Technology' },
  { src: '/partners/dbt.png', name: 'Department of Biotechnology' },
  { src: '/partners/msde.png', name: 'Ministry of Skill Development & Entrepreneurship' },
];

type Partner = (typeof partners)[number];

// Each side is a large wheel whose hub sits off-screen. Cards ride its rim:
// they enter at the bottom edge, bulge toward the centre copy at mid-height
// and leave outward at the top edge.
// Wide slot spacing keeps only 3-4 cards on screen per side.
const CARDS_PER_RING = 14; // even, so the odd-slot stagger alternates cleanly
const RADIUS = 480;
const STAGGER = 26; // odd slots sit this much closer to the centre copy
const CARD_W = 136;
const CARD_H = 172;
const DEG_PER_SEC = 6; // idle rotation speed
const DEG_PER_SCROLL_PX = 0.06; // extra rotation from page scroll

// Both wheels share positions so each side always shows the same number of
// cards; the right wheel uses a shifted logo order so the logos differ.
type Slot = { partner: Partner; side: 'left' | 'right'; index: number };
const slots: Slot[] = (['left', 'right'] as const).flatMap((side, s) =>
  Array.from({ length: CARDS_PER_RING }, (_, index) => ({
    partner: partners[(index + s * 4) % partners.length],
    side,
    index,
  })),
);

const PartnerCard = ({ partner }: { partner: Partner }) => (
  <div
    className="relative overflow-hidden rounded-[16px] border-[3px] border-white bg-white shadow-[0_18px_34px_-14px_rgba(28,25,23,0.28),0_3px_10px_-6px_rgba(28,25,23,0.12)]"
    style={{ width: CARD_W, height: CARD_H }}
  >
    <div className="absolute inset-0 bg-gradient-to-b from-stone-50 via-white to-stone-100" />
    <div className="absolute inset-x-0 top-0 flex h-[78%] items-center justify-center p-4">
      <img src={partner.src} alt={partner.name} draggable={false} className="max-h-full max-w-full object-contain" />
    </div>
    {/* Frosted white fade across the bottom of the card */}
    <div
      className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-white via-white/80 to-transparent"
      style={{
        maskImage: 'linear-gradient(to top, black 45%, transparent)',
        WebkitMaskImage: 'linear-gradient(to top, black 45%, transparent)',
      }}
    />
  </div>
);

const PartnerWheels = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = 360 / CARDS_PER_RING;
    let angle = 0;
    let lastTime = performance.now();
    let lastScroll = window.scrollY;
    let frame = 0;

    const place = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      // Card centre at the rim's innermost point, clear of the centre copy.
      const innerX = Math.min(w * 0.23, w / 2 - 300 - CARD_W / 2);
      const hubX = innerX - RADIUS;
      const hubY = h / 2;

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const { side, index } = slots[i];
        // Subtracting the angle sweeps cards upward along the visible rim.
        const theta = ((((index * step - angle) % 360) + 540) % 360) - 180;
        const rad = (theta * Math.PI) / 180;
        const x = hubX + RADIUS * Math.cos(rad) + (index % 2) * STAGGER;
        const y = hubY + RADIUS * Math.sin(rad);
        const onScreen = Math.abs(theta) < 90 && Math.abs(y - hubY) < h / 2 + CARD_H;
        el.style.opacity = onScreen ? '1' : '0';
        if (!onScreen) return;
        const left = side === 'left' ? x - CARD_W / 2 : w - x - CARD_W / 2;
        el.style.transform = `translate3d(${left}px, ${y - CARD_H / 2}px, 0)`;
        el.style.zIndex = String(Math.round(90 - Math.abs(theta)));
      });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const scrollDelta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (!reduceMotion) angle += DEG_PER_SEC * dt + scrollDelta * DEG_PER_SCROLL_PX;
      place();
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={stageRef} className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
      {slots.map((slot, i) => (
        <div
          key={i}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          className="absolute left-0 top-0 opacity-0 will-change-transform"
        >
          <PartnerCard partner={slot.partner} />
        </div>
      ))}
    </div>
  );
};

const RotatingPartners = () => {
  return (
    <section className="relative w-full overflow-hidden border-b border-subtle-border bg-warm-alabaster py-20 lg:flex lg:h-[36rem] lg:items-center lg:py-0">
      <PartnerWheels />

      {/* Centre copy */}
      <div className="relative z-[200] mx-auto flex max-w-xl flex-col items-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-[0_10px_25px_-10px_rgba(28,25,23,0.3)] ring-1 ring-stone-200/70"
        >
          <span className="material-symbols-outlined text-[32px] text-foundation-green">handshake</span>
        </motion.div>

        <p className="text-xs font-mono font-bold uppercase tracking-widest text-foundation-green">Partners &amp; Funders</p>
        <h2 className="mt-3 font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">
          <BlurWords text="A National & Global Network" />
        </h2>
        <motion.p
          initial={{ opacity: 0, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, filter: 'blur(0px)' }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-3 max-w-md font-serif text-lg italic text-stone-slate"
        >
          of institutional partners and funders
        </motion.p>
      </div>

      {/* Mobile / tablet: same cards in a grid below the copy */}
      <div className="relative z-10 mx-auto mt-12 grid max-w-2xl grid-cols-2 justify-items-center gap-5 px-6 sm:grid-cols-4 lg:hidden">
        {partners.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <PartnerCard partner={p} />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default RotatingPartners;
