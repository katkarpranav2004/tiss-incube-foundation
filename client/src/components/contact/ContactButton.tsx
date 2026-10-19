import { Mail, Send } from 'lucide-react';
import clsx from 'clsx';

/**
 * "Contact us" header button. An ivory pill whose hairline border is a slowly
 * rotating gold -> green conic sweep (a big square spins behind the pill and
 * is clipped by it, so only `transform` animates), a paper plane that glides
 * forward on hover and a tiny pulsing availability dot. Deliberately the
 * opposite of the solid forest-green "Verify Certificate" pill next to it.
 */
const STYLES = `
@keyframes cbtn-sweep {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
}
@keyframes cbtn-ping {
  0% { transform: scale(1); opacity: 0.55; }
  75%, 100% { transform: scale(2.6); opacity: 0; }
}
.cbtn-sweep {
  background: conic-gradient(from 0deg, #C59B27, #6ab43e 28%, rgba(106,180,62,0.15) 50%, #C59B27 72%, #E9D28B 86%, #C59B27);
  animation: cbtn-sweep 4.5s linear infinite;
}
.cbtn-ping { animation: cbtn-ping 2.2s cubic-bezier(0, 0, 0.2, 1) infinite; }
@media (prefers-reduced-motion: reduce) {
  .cbtn-sweep, .cbtn-ping { animation: none; }
  .cbtn-ping { opacity: 0; }
}
`;

const ContactButton = ({ onClick, className }: { onClick: () => void; className?: string }) => (
  <button
    type="button"
    onClick={onClick}
    aria-haspopup="dialog"
    aria-label="Contact us"
    className={clsx(
      'group relative inline-flex h-11 shrink-0 items-center justify-center overflow-hidden rounded-full p-[1.5px] font-mono text-xs font-bold uppercase tracking-wider text-foundation-green shadow-sm transition-transform duration-300 hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foundation-green',
      className
    )}
  >
    <style>{STYLES}</style>

    {/* Rotating sweep, clipped to the pill by overflow-hidden + rounded-full */}
    <span
      aria-hidden="true"
      className="cbtn-sweep pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px]"
    />

    {/* Ivory face */}
    <span className="relative z-10 flex h-full items-center gap-2 rounded-full bg-warm-ivory px-3.5 transition-colors duration-300 group-hover:bg-white sm:pl-4 sm:pr-4">
      <span className="relative flex h-2 w-2 shrink-0 items-center justify-center" aria-hidden="true">
        <span className="cbtn-ping absolute inset-0 rounded-full bg-brand-green" />
        <span className="relative h-2 w-2 rounded-full bg-brand-green" />
      </span>

      <Mail className="h-[18px] w-[18px] shrink-0 sm:hidden" aria-hidden="true" />

      <span className="hidden sm:inline">Contact us</span>

      <span className="relative hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true">
        <Send className="h-4 w-4 text-ochre-gold transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:scale-110 group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1 motion-reduce:transition-none" />
      </span>
    </span>
  </button>
);

export default ContactButton;
