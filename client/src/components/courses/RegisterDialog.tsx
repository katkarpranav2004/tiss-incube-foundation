import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CreditCard, ExternalLink, FileText, Lock, Mail, Phone, ShieldCheck, Ticket, X } from 'lucide-react';
import clsx from 'clsx';
import type { TifCourse } from '../../data/courses';
import { formatINR } from '../../data/courses';
import {
  COURSE_CONTACT_EMAIL,
  COURSE_CONTACT_PHONE,
  COURSE_FULL_FEE_URL,
  COURSE_REGISTRATION_FEE_URL,
  COURSE_REGISTRATION_URL,
} from '../../lib/site';

const EASE = [0.22, 1, 0.36, 1] as const;

// Remember "I've paid" for this tab, so a learner who comes back from the
// payment page (or reopens the dialog) lands straight on step 2.
const storeKey = (slug: string) => `tif-course-paid:${slug}`;
const readPaid = (slug: string) => {
  try {
    return sessionStorage.getItem(storeKey(slug)) === '1';
  } catch {
    return false;
  }
};
const writePaid = (slug: string, v: boolean) => {
  try {
    if (v) sessionStorage.setItem(storeKey(slug), '1');
    else sessionStorage.removeItem(storeKey(slug));
  } catch {
    /* storage unavailable — progress just isn't remembered */
  }
};

const payBtn =
  'group/p flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foundation-green';

/**
 * Two-step registration: 1) pay (registration fee or full fee, both secure
 * Cashfree pages), 2) fill the registration form. Step 2 unlocks once the
 * learner confirms payment.
 */
const RegisterDialog = ({ course, open, onClose }: { course: TifCourse; open: boolean; onClose: () => void }) => {
  const [paid, setPaid] = useState(() => readPaid(course.slug));
  const [startedPayment, setStartedPayment] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Escape to close, lock page scroll, keep Tab inside, restore focus after.
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      returnFocus.current?.focus?.();
    };
  }, [open]);

  const confirmPaid = (v: boolean) => {
    setPaid(v);
    writePaid(course.slug, v);
  };

  const options = [
    {
      key: 'registration',
      url: COURSE_REGISTRATION_FEE_URL,
      icon: Ticket,
      title: 'Registration fee',
      amount: course.fee.registration ?? course.fee.amount,
      hint: 'Reserve your seat now',
      primary: false,
    },
    {
      key: 'full',
      url: COURSE_FULL_FEE_URL,
      icon: CreditCard,
      title: 'Full course fee',
      amount: course.fee.amount,
      hint: 'Pay the complete fee in one go',
      primary: true,
    },
  ].filter((o) => Boolean(o.url));
  const hasForm = Boolean(COURSE_REGISTRATION_URL);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Close registration"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-foundation-dark/55"
          />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-title"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-subtle-border bg-warm-ivory shadow-[0_40px_90px_-30px_rgba(12,35,24,0.6)] sm:rounded-3xl"
          >
            {/* Header */}
            <div className="relative overflow-hidden border-b border-subtle-border bg-gradient-to-br from-foundation-green to-forest-leaf px-6 pb-6 pt-6 text-warm-ivory">
              <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-green/25 blur-2xl" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-10 h-36 w-36 rounded-full bg-ochre-gold/25 blur-2xl" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-full p-1.5 text-warm-ivory/80 transition-colors hover:bg-white/10 hover:text-warm-ivory"
              >
                <X className="h-5 w-5" />
              </button>
              <p className="relative font-mono text-[10.5px] font-bold uppercase tracking-widest text-ochre-light">Register · 2 quick steps</p>
              <h2 id="register-title" className="relative mt-2 pr-8 font-serif text-2xl font-bold leading-tight">
                {course.title}
              </h2>
              <p className="relative mt-1.5 text-sm text-warm-ivory/80">
                {course.kicker} · {course.duration} · {course.mode}
              </p>
            </div>

            <ol className="space-y-4 p-6">
              {/* Step 1 — payment */}
              <li className={clsx('rounded-2xl border p-5 transition-colors', paid ? 'border-brand-green/40 bg-brand-green/[0.06]' : 'border-subtle-border bg-white')}>
                <div className="flex items-start gap-3">
                  <span className={clsx('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold', paid ? 'bg-brand-green text-white' : 'bg-foundation-green text-warm-ivory')}>
                    {paid ? <Check className="h-4 w-4" /> : '1'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foundation-dark">Make your payment</p>
                    <p className="mt-0.5 text-sm text-stone-slate">Choose one. 18% GST is added on the secure payment page.</p>

                    {options.length > 0 ? (
                      <div className="mt-4 space-y-2.5">
                        {options.map((o, i) => {
                          const Icon = o.icon;
                          return (
                            <a
                              key={o.key}
                              href={o.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-autofocus={i === 0 ? true : undefined}
                              onClick={() => setStartedPayment(true)}
                              className={clsx(
                                payBtn,
                                o.primary
                                  ? 'border-foundation-green bg-foundation-green text-warm-ivory hover:bg-forest-leaf hover:shadow-[0_12px_26px_-12px_rgba(19,51,36,0.6)]'
                                  : 'border-subtle-border bg-warm-ivory text-foundation-dark hover:border-brand-green/50 hover:bg-white'
                              )}
                            >
                              <span className={clsx('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', o.primary ? 'bg-white/10' : 'bg-brand-green/10')}>
                                <Icon className={clsx('h-4 w-4', o.primary ? 'text-ochre-light' : 'text-foundation-green')} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold">{o.title}</span>
                                <span className={clsx('block text-xs', o.primary ? 'text-warm-ivory/75' : 'text-stone-slate')}>{o.hint}</span>
                              </span>
                              <span className="shrink-0 text-right">
                                <span className="block font-serif text-lg font-bold leading-none">{formatINR(o.amount)}</span>
                                <span className={clsx('block text-[10.5px]', o.primary ? 'text-warm-ivory/70' : 'text-stone-slate')}>+ GST</span>
                              </span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover/p:translate-x-0.5" />
                            </a>
                          );
                        })}
                        <p className="flex items-center gap-1.5 text-xs text-stone-slate">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-green" />
                          Secure checkout by Cashfree. Keep your payment reference — the form asks for it.
                        </p>
                      </div>
                    ) : (
                      <p className="mt-4 rounded-xl border border-dashed border-ochre-gold/50 bg-ochre-light/15 px-4 py-3 text-sm text-foundation-dark">
                        The online payment link is being set up. To register now, contact us below.
                      </p>
                    )}

                    <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-foundation-dark">
                      <input
                        type="checkbox"
                        checked={paid}
                        data-autofocus={options.length ? undefined : true}
                        onChange={(e) => confirmPaid(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-stone-300 text-foundation-green focus:ring-brand-green"
                      />
                      <span>
                        I have completed the payment
                        {startedPayment && !paid && <span className="block text-xs text-stone-slate">Tick this once your payment is successful.</span>}
                      </span>
                    </label>
                  </div>
                </div>
              </li>

              {/* Step 2 — registration form */}
              <li className={clsx('rounded-2xl border p-5 transition-all', paid ? 'border-subtle-border bg-white' : 'border-subtle-border bg-warm-alabaster/60')}>
                <div className="flex items-start gap-3">
                  <span className={clsx('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold', paid ? 'bg-foundation-green text-warm-ivory' : 'bg-stone-200 text-stone-slate')}>
                    {paid ? '2' : <Lock className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={clsx('font-semibold', paid ? 'text-foundation-dark' : 'text-stone-slate')}>Fill the registration form</p>
                    <p className="mt-0.5 text-sm text-stone-slate">
                      {paid ? 'Share your details and payment reference to confirm your seat. Sign in with Google to open the form.' : 'Unlocks after you confirm your payment.'}
                    </p>
                    {paid &&
                      (hasForm ? (
                        <a
                          href={COURSE_REGISTRATION_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-foundation-green px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-all hover:-translate-y-px hover:bg-forest-leaf hover:shadow-[0_12px_26px_-12px_rgba(19,51,36,0.6)] sm:w-auto"
                        >
                          <FileText className="h-4 w-4 text-ochre-light" />
                          Open registration form
                          <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                        </a>
                      ) : (
                        <p className="mt-4 rounded-xl border border-dashed border-ochre-gold/50 bg-ochre-light/15 px-4 py-3 text-sm text-foundation-dark">
                          The registration form is being set up. Email us your details with your payment reference.
                        </p>
                      ))}
                  </div>
                </div>
              </li>
            </ol>

            {/* Help */}
            <div className="flex flex-col gap-2 border-t border-subtle-border px-6 py-4 text-sm text-stone-slate sm:flex-row sm:items-center sm:justify-between">
              <span>Questions? We’re here to help.</span>
              <span className="flex flex-wrap gap-x-4 gap-y-1">
                <a href={`tel:${COURSE_CONTACT_PHONE.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 font-medium text-foundation-green hover:underline">
                  <Phone className="h-3.5 w-3.5" />
                  {COURSE_CONTACT_PHONE}
                </a>
                <a href={`mailto:${COURSE_CONTACT_EMAIL}`} className="inline-flex items-center gap-1.5 font-medium text-foundation-green hover:underline">
                  <Mail className="h-3.5 w-3.5" />
                  Email us
                </a>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default RegisterDialog;
