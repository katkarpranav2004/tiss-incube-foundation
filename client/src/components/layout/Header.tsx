import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import clsx from 'clsx';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import logoImage from '../../assets/image.png';
import EyeFollowButton from '../EyeFollowButton';
import ContactButton from '../contact/ContactButton';
import ContactDialog from '../contact/ContactDialog';
import { INCUBATION_CALL, isCallOpen } from '../../data/incubationCall';

const APPLY_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSdh6Y12LkpMjNVRetQnPYi8HPBeGmgis8siEsYx5dMCSUPyPA/viewform';

type MenuLink = { name: string; to?: string; href?: string };
type Promo = {
  badge: string;
  title: string;
  desc: string;
  cta: string;
  to?: string;
  href?: string;
  /** Optional second button (an internal page). */
  secondary?: { cta: string; to: string };
};

// While the Call for Incubation is open the menu card promotes it; afterwards it
// falls back to the general application form.
const APPLY_PROMO: Promo = isCallOpen(INCUBATION_CALL)
  ? {
      badge: 'Applications open',
      title: INCUBATION_CALL.title,
      desc: `Next cohort. Apply by ${INCUBATION_CALL.deadline.label}.`,
      cta: 'Apply now',
      href: INCUBATION_CALL.applyUrl,
      secondary: { cta: 'Programme details', to: INCUBATION_CALL.path },
    }
  : {
      badge: 'Admissions Open',
      title: 'Apply for Incubation',
      desc: 'Submit your enterprise petition to the current cohort.',
      cta: 'Apply now',
      href: APPLY_URL,
    };
type NavItem = { name: string; to?: string; mega?: { columns: { heading: string; links: MenuLink[] }[]; promo: Promo } };

const NAV: NavItem[] = [
  { name: 'About', to: '/about' },
  { name: 'Company Details', to: '/company-details' },
  { name: 'Incubatees', to: '/incubatees' },
  { name: 'Courses', to: '/courses' },
  { name: 'Partnerships', to: '/partnerships' },
  { name: 'Knowledge Center', to: '/knowledge-center' },
  {
    name: 'Incube in Action',
    mega: {
      columns: [
        {
          heading: 'Highlights',
          links: [
            { name: 'Incube in Action', to: '/incube-in-action' },
            { name: 'National Startup Day', to: '/national-startup-day' },
            { name: 'Events', to: '/events' },
            { name: 'Gallery', to: '/gallery' },
          ],
        },
        {
          heading: 'More',
          links: [
            { name: 'Annual Reports', to: '/annual-reports' },
            { name: 'Verify a Certificate', to: '/certificates' },
            { name: 'Contact', to: '/contact' },
            { name: 'About Us', to: '/about' },
          ],
        },
      ],
      promo: APPLY_PROMO,
    },
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;
// The nav row only fits from the "xl" breakpoint (1280px) up — measured, it
// needs ~1236px of natural, non-wrapping width; below that the hamburger menu
// takes over. Tailwind's compiler statically scans for literal class names,
// so this breakpoint is written out in full at each of its 4 call sites below
// (nav, hamburger, mega panel, mobile menu) rather than built from a
// variable — keep all four in sync if it ever changes.

const navText =
  'relative flex items-center gap-1 whitespace-nowrap py-2 text-[14.5px] font-medium outline-none transition-colors duration-300 hover:text-foundation-green focus-visible:text-foundation-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foundation-green rounded-md';

/**
 * Green → gold silk thread with a small gold bead. Rendered under one nav item
 * at a time with a shared layoutId, so framer glides it between items
 * (transform-only layout animation).
 */
const Thread = () => (
  <motion.span
    layoutId="nav-thread"
    aria-hidden="true"
    transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.7 }}
    className="pointer-events-none absolute -bottom-0.5 left-0 right-0 flex items-center justify-center"
  >
    <span className="h-[2px] w-full rounded-full bg-gradient-to-r from-brand-green/0 via-ochre-gold to-brand-green/0" />
    <span className="absolute h-1.5 w-1.5 rounded-full bg-ochre-gold shadow-[0_0_8px_rgba(197,155,39,0.9)]" />
  </motion.span>
);

// How long "opening the other panel" or "closing on leave" waits before it
// actually happens, so a diagonal mouse path across the gap between a trigger
// and its own panel can't be read as entering a different, nearer trigger.
// The *first* open (nothing open yet) is always instant.
const HOVER_INTENT_MS = 130;

const Header = () => {
  const [active, setActive] = useState<string | null>(null); // open mega menu
  const [hovered, setHovered] = useState<string | null>(null); // where the thread sits
  const [mobileOpen, setMobileOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const intentRef = useRef<ReturnType<typeof window.setTimeout> | undefined>(undefined);
  // Which input last pressed a mega button: a mouse click that only just
  // *opened* the panel via hover should not immediately close it again.
  const lastPointerRef = useRef<'mouse' | 'touch' | 'pen'>('mouse');

  useEffect(() => {
    setActive(null);
    setMobileOpen(false);
  }, [location.pathname]);

  // setState with an unchanged boolean bails out, so this only re-renders
  // when the threshold is actually crossed.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cancel any pending hover-intent timer on unmount.
  useEffect(() => () => window.clearTimeout(intentRef.current), []);

  const cancelIntent = () => window.clearTimeout(intentRef.current);

  // Opening the very first panel (nothing open yet) is instant. Switching
  // from one open panel to another — or from a plain link back to none —
  // waits a beat, so travelling diagonally across the gap toward a panel
  // can't be read as hovering whatever nav item happens to sit on that path.
  const scheduleMega = (name: string | null, threadName: string | null) => {
    cancelIntent();
    if (active === null || active === name) {
      setActive(name);
      setHovered(threadName);
    } else {
      intentRef.current = window.setTimeout(() => {
        setActive(name);
        setHovered(threadName);
      }, HOVER_INTENT_MS);
    }
  };

  const closeAll = () => {
    cancelIntent();
    setActive(null);
    setHovered(null);
  };

  const onHeaderKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && active) {
      closeAll();
      (document.activeElement as HTMLElement | null)?.blur();
    }
  };

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const activeItem = NAV.find((n) => n.name === active && n.mega);
  const current = NAV.find((n) => n.to && n.to === location.pathname)?.name ?? null;
  const threadOn = hovered ?? active ?? current;

  const promoCta =
    'group/c inline-flex items-center gap-1.5 rounded-lg bg-foundation-green px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-warm-ivory transition-all hover:-translate-y-px hover:bg-forest-leaf hover:shadow-[0_10px_24px_-12px_rgba(19,51,36,0.6)]';

  return (
    <header
      ref={headerRef}
      onKeyDown={onHeaderKeyDown}
      className={clsx(
        'sticky top-0 z-40 transition-[background-color,box-shadow] duration-500',
        // Near-solid ivory, deliberately no backdrop blur: blurring the live silk
        // canvas as it scrolls underneath would cost a full re-blur every frame.
        scrolled ? 'bg-warm-ivory/[0.97] shadow-[0_10px_30px_-18px_rgba(19,51,36,0.35)]' : 'bg-warm-ivory/90'
      )}
    >
      {/* Zari thread along the bottom edge, with a slow travelling glint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden bg-gradient-to-r from-ochre-gold/0 via-ochre-gold/45 to-ochre-gold/0"
      >
        <span className="zari-glint absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white to-transparent" />
      </div>

      <div className="relative" onMouseLeave={closeAll}>
        <div className="flex h-20 w-full items-center justify-between gap-3 px-6 lg:px-12 xl:px-6 min-[1400px]:px-12">
          {/* Logo left */}
          <Link aria-label="TISS Incube Foundation Home" className="group shrink-0" to="/" onClick={scrollTop}>
            <img
              alt="TISS Incube Foundation Logo"
              className={clsx(
                'h-16 w-auto origin-left object-contain transition-transform duration-500 ease-out',
                scrolled ? 'scale-[0.84] group-hover:scale-[0.88]' : 'scale-100 group-hover:scale-105'
              )}
              src={logoImage}
            />
          </Link>

          {/* Center nav */}
          <LayoutGroup id="main-nav">
            <nav className="hidden items-center gap-3 font-sans xl:flex min-[1400px]:gap-6 2xl:gap-8 [&>*]:text-[14px] min-[1400px]:[&>*]:text-[14.5px]">
              {NAV.map((item) =>
                item.mega ? (
                  <button
                    key={item.name}
                    type="button"
                    aria-expanded={active === item.name}
                    onPointerEnter={(e) => {
                      lastPointerRef.current = e.pointerType as 'mouse' | 'touch' | 'pen';
                      if (e.pointerType === 'mouse') scheduleMega(item.name, item.name);
                    }}
                    onPointerLeave={cancelIntent}
                    onFocus={() => {
                      cancelIntent();
                      setHovered(item.name);
                    }}
                    onBlur={() => setHovered(null)}
                    onClick={(e) => {
                      cancelIntent();
                      // A mouse click never toggles the panel closed — hover
                      // already opened it, so a click right after would only
                      // fight the hover state. Keyboard (Enter/Space fire with
                      // detail 0) and touch/pen taps toggle as normal.
                      const mouseClick = e.detail !== 0 && lastPointerRef.current === 'mouse';
                      setActive((a) => (mouseClick ? item.name : a === item.name ? null : item.name));
                      setHovered(item.name);
                    }}
                    className={clsx(navText, active === item.name ? 'text-foundation-green' : 'text-foundation-green/75')}
                  >
                    {item.name}
                    <ChevronDown
                      className={clsx('h-4 w-4 transition-transform duration-300', active === item.name && 'rotate-180 text-ochre-gold')}
                    />
                    {threadOn === item.name && <Thread />}
                  </button>
                ) : (
                  <Link
                    key={item.name}
                    to={item.to!}
                    onMouseEnter={() => scheduleMega(null, item.name)}
                    onMouseLeave={cancelIntent}
                    onFocus={() => {
                      cancelIntent();
                      setHovered(item.name);
                    }}
                    onBlur={() => setHovered(null)}
                    aria-current={location.pathname === item.to ? 'page' : undefined}
                    className={clsx(
                      navText,
                      location.pathname === item.to ? 'font-semibold text-foundation-green' : 'text-foundation-green/75'
                    )}
                  >
                    {item.name}
                    {threadOn === item.name && <Thread />}
                  </Link>
                )
              )}
            </nav>
          </LayoutGroup>

          {/* Actions right */}
          <div className="flex items-center gap-3 font-mono text-xs">
            <ContactButton onClick={() => setContactOpen(true)} />
            <EyeFollowButton
              text="Verify Certificate"
              to="/certificates/verify"
              className="hidden whitespace-nowrap sm:inline-flex xl:gap-3 xl:px-4 min-[1400px]:gap-4 min-[1400px]:px-6"
            />
            <button
              className="rounded-lg p-2 text-foundation-green transition-colors hover:bg-brand-green/10 xl:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Floating mega panel */}
        <AnimatePresence>
          {activeItem?.mega && (
            <motion.div
              key={activeItem.name}
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.28, ease: EASE }}
              className="absolute inset-x-0 top-full mx-auto hidden w-full max-w-4xl origin-top px-4 pb-6 pt-3 xl:block"
              onMouseEnter={() => {
                cancelIntent();
                setActive(activeItem.name);
                setHovered(activeItem.name);
              }}
              onMouseLeave={cancelIntent}
            >
              <div className="flex gap-4">
                {/* Links card */}
                <div className="relative flex-[1.6] overflow-hidden rounded-2xl border border-subtle-border bg-warm-ivory p-7 shadow-[0_30px_60px_-30px_rgba(19,51,36,0.35)]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-green/0 via-ochre-gold/70 to-brand-green/0"
                  />
                  <div className="grid grid-cols-2 gap-8">
                    {activeItem.mega.columns.map((col, ci) => (
                      <div key={col.heading}>
                        <p className="mb-3 font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#85650F]">{col.heading}</p>
                        <ul className="flex flex-col gap-1">
                          {col.links.map((l, li) => {
                            const cls =
                              'group/l -mx-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-stone-slate transition-colors hover:bg-brand-green/[0.07] hover:text-foundation-green focus-visible:bg-brand-green/[0.07] focus-visible:text-foundation-green focus-visible:outline-none';
                            const inner = (
                              <>
                                <span className="h-1 w-1 rounded-full bg-ochre-gold/0 transition-all duration-300 group-hover/l:w-3 group-hover/l:bg-ochre-gold group-focus-visible/l:w-3 group-focus-visible/l:bg-ochre-gold" />
                                {l.name}
                              </>
                            );
                            return (
                              <motion.li
                                key={l.name}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: 0.04 + (ci * col.links.length + li) * 0.035, ease: EASE }}
                              >
                                {l.href ? (
                                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>
                                    {inner}
                                  </a>
                                ) : (
                                  <Link to={l.to!} className={cls}>
                                    {inner}
                                  </Link>
                                )}
                              </motion.li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Promo card — silk-tinted */}
                <div className="relative flex-1 overflow-hidden rounded-2xl border border-subtle-border bg-gradient-to-br from-warm-ivory via-warm-alabaster to-[#F0E5C4] p-7 shadow-[0_30px_60px_-30px_rgba(19,51,36,0.35)]">
                  <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-green/15 blur-2xl" />
                  <span aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-ochre-gold/15 blur-2xl" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-foundation-green px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-warm-ivory">
                      <span className="material-symbols-outlined text-[13px] text-ochre-light">verified</span>
                      {activeItem.mega.promo.badge}
                    </span>
                    <h3 className="mt-4 font-serif text-2xl font-bold text-foundation-dark">{activeItem.mega.promo.title}</h3>
                    <p className="mt-2 text-sm text-heritage-sage">{activeItem.mega.promo.desc}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      {activeItem.mega.promo.to ? (
                        <Link to={activeItem.mega.promo.to} className={promoCta}>
                          {activeItem.mega.promo.cta}
                          <span className="material-symbols-outlined text-[14px] transition-transform group-hover/c:translate-x-0.5">arrow_forward</span>
                        </Link>
                      ) : (
                        <a href={activeItem.mega.promo.href} target="_blank" rel="noopener noreferrer" className={promoCta}>
                          {activeItem.mega.promo.cta}
                          <span className="material-symbols-outlined text-[14px] transition-transform group-hover/c:translate-x-0.5">
                            {activeItem.mega.promo.secondary ? 'north_east' : 'arrow_forward'}
                          </span>
                        </a>
                      )}
                      {activeItem.mega.promo.secondary && (
                        <Link
                          to={activeItem.mega.promo.secondary.to}
                          className="group/s inline-flex items-center gap-1.5 rounded-lg border border-foundation-green/25 bg-white/60 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:border-foundation-green hover:bg-white"
                        >
                          {activeItem.mega.promo.secondary.cta}
                          <span className="material-symbols-outlined text-[14px] transition-transform group-hover/s:translate-x-0.5">arrow_forward</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile menu — height-capped and independently scrollable, since the
          sticky header otherwise keeps a too-tall menu from ever reaching its
          own bottom on shorter phone viewports. */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden border-t border-ochre-gold/25 bg-gradient-to-b from-warm-ivory to-warm-alabaster xl:hidden"
          >
            <nav className="flex max-h-[calc(100dvh-5rem)] flex-col gap-1 overflow-y-auto overscroll-contain px-6 py-4">
              <Link
                to="/"
                aria-current={location.pathname === '/' ? 'page' : undefined}
                className={clsx(
                  'flex items-center gap-2 border-b border-subtle-border py-2 font-serif text-base font-semibold',
                  location.pathname === '/' ? 'text-foundation-green' : 'text-foundation-dark/80'
                )}
              >
                {location.pathname === '/' && (
                  <span className="h-1.5 w-1.5 rounded-full bg-ochre-gold shadow-[0_0_8px_rgba(197,155,39,0.9)]" />
                )}
                Home
              </Link>
              {NAV.map((item) =>
                item.mega ? (
                  <div key={item.name} className="py-2">
                    <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#85650F]">{item.name}</p>
                    <div className="mt-2 flex flex-col gap-2 pl-1">
                      {item.mega.columns.flatMap((c) => c.links).map((l) =>
                        l.href ? (
                          <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="text-sm text-stone-slate">
                            {l.name}
                          </a>
                        ) : (
                          <Link key={l.name} to={l.to!} className="text-sm text-stone-slate">
                            {l.name}
                          </Link>
                        )
                      )}
                    </div>
                    {item.mega.promo.secondary && (
                      <div className="mt-4 rounded-xl border border-subtle-border bg-gradient-to-br from-warm-ivory to-[#F0E5C4] p-4">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-forest-leaf">{item.mega.promo.badge}</span>
                        <p className="mt-1 font-serif text-lg font-bold text-foundation-dark">{item.mega.promo.title}</p>
                        <p className="text-xs text-heritage-sage">{item.mega.promo.desc}</p>
                        <div className="mt-3 flex gap-2">
                          <a
                            href={item.mega.promo.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center rounded-lg bg-foundation-green px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-warm-ivory"
                          >
                            {item.mega.promo.cta}
                          </a>
                          <Link
                            to={item.mega.promo.secondary.to}
                            className="inline-flex flex-1 items-center justify-center rounded-lg border border-foundation-green/25 bg-white/70 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-foundation-green"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.name}
                    to={item.to!}
                    aria-current={location.pathname === item.to ? 'page' : undefined}
                    className={clsx(
                      'flex items-center gap-2 border-b border-subtle-border py-2 font-serif text-base font-semibold',
                      location.pathname === item.to ? 'text-foundation-green' : 'text-foundation-dark/80'
                    )}
                  >
                    {location.pathname === item.to && (
                      <span className="h-1.5 w-1.5 rounded-full bg-ochre-gold shadow-[0_0_8px_rgba(197,155,39,0.9)]" />
                    )}
                    {item.name}
                  </Link>
                )
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setContactOpen(true);
                }}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-ochre-gold/60 bg-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green"

              >
                Contact us

              </button>
              <Link
                to="/certificates/verify"
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-foundation-green px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory"
              >
                <span className="material-symbols-outlined text-[16px] text-ochre-light">verified</span>
                Verify Certificate
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </header>
  );
};

export default Header;
