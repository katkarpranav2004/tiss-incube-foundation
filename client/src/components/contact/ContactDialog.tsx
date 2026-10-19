import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Loader2, Mail, Phone, Send, X } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../../lib/api';
import { COURSE_CONTACT_PHONE, CONTACT_EMAIL, GENERAL_EMAIL } from '../../lib/site';

const MAX_MESSAGE = 2000;
const EASE = [0.22, 1, 0.36, 1] as const;
const FALLBACK_ERROR = 'Something went wrong. Please try again or email us directly.';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Payload = { name: string; email: string; subject: string; message: string };
type FieldName = 'name' | 'email' | 'message';
type Errors = Partial<Record<FieldName, string>>;

const EMPTY: Payload = { name: '', email: '', subject: '', message: '' };

const validate = (v: Payload): Errors => {
  const e: Errors = {};
  if (!v.name.trim()) e.name = 'Please enter your full name.';
  if (!v.email.trim()) e.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (!v.message.trim()) e.message = 'Please write a message.';
  else if (v.message.length > MAX_MESSAGE) e.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  return e;
};

const inputCls =
  'block w-full rounded-lg border border-subtle-border bg-white px-3.5 py-2.5 text-sm text-deep-charcoal placeholder:text-stone-slate/50 shadow-none transition-colors focus:border-foundation-green focus:outline-none focus:ring-2 focus:ring-brand-green/40';
const labelCls = 'mb-1.5 block font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#85650F]';
const errCls = 'mt-1.5 text-xs font-medium text-red-700';

const ContactDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const reduce = useReducedMotion();
  const uid = useId();
  const titleId = `${uid}-title`;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeDoneRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const [values, setValues] = useState<Payload>(EMPTY);
  const [honeypot, setHoneypot] = useState('');
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);

  const mutation = useMutation<unknown, AxiosError<{ error?: string }>, Payload>({
    mutationFn: (payload) => api.post('/contact', payload),
    onSuccess: () => {
      setValues(EMPTY);
      setTouched({});
      setSubmitted(false);
      setDone(true);
    },
  });
  const resetMutation = mutation.reset;

  const errors = validate(values);
  const show = (f: FieldName) => (submitted || touched[f]) && errors[f];
  const nameErr = show('name');
  const emailErr = show('email');
  const messageErr = show('message');

  const resetAll = useCallback(() => {
    setValues(EMPTY);
    setHoneypot('');
    setTouched({});
    setSubmitted(false);
    setDone(false);
    resetMutation();
  }, [resetMutation]);

  // Focus management: move focus in on open, give it back on close.
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const raf = window.requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(raf);
      const el = restoreRef.current;
      if (el && el.isConnected) el.focus();
    };
  }, [open]);

  // Body scroll lock (compensating for the vanishing scrollbar).
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPadding;
    };
  }, [open]);

  // Escape to close + Tab focus trap.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!panel.contains(active) || active === panel) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Success view: put focus on its Close button so keyboard users aren't stranded.
  useEffect(() => {
    if (done && open) closeDoneRef.current?.focus();
  }, [done, open]);

  const set = (k: keyof Payload) => (e: { target: { value: string } }) => {
    const v = e.target.value;
    setValues((s) => ({ ...s, [k]: v }));
    if (mutation.isError) resetMutation();
  };
  const blur = (f: FieldName) => () => setTouched((t) => ({ ...t, [f]: true }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mutation.isPending) return;
    setSubmitted(true);
    const errs = validate(values);
    const firstBad = (['name', 'email', 'message'] as const).find((f) => errs[f]);
    if (firstBad) {
      panelRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    // Honeypot filled => a bot. Pretend success without calling the API.
    if (honeypot.trim()) {
      setValues(EMPTY);
      setDone(true);
      return;
    }
    mutation.mutate({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    });
  };

  const serverError = mutation.isError ? mutation.error.response?.data?.error || FALLBACK_ERROR : null;

  const panelVariants = reduce
    ? { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        hidden: { opacity: 0, y: 40, scale: 0.97 },
        visible: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 24, scale: 0.98 },
      };

  const dialog = (
    <AnimatePresence onExitComplete={resetAll}>
      {open && (
        <motion.div
          key="contact-backdrop"
          className="fixed inset-0 z-[100] flex items-end justify-center bg-foundation-dark/70 md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: reduce ? 0.2 : 0.4, ease: EASE }}
            className="relative grid max-h-[94dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-t-3xl bg-warm-ivory shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] outline-none md:max-h-[90dvh] md:grid-cols-[5fr_7fr] md:rounded-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close contact form"
              className="absolute right-3 top-3 z-20 rounded-full p-2 text-warm-ivory/80 transition-colors hover:bg-white/10 hover:text-warm-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-gold md:text-foundation-green/70 md:hover:bg-foundation-green/10 md:hover:text-foundation-green md:focus-visible:outline-foundation-green"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Left: forest-green info panel */}
            <div className="relative overflow-hidden bg-foundation-green px-6 pb-7 pt-8 text-warm-ivory md:px-9 md:py-11">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-ochre-gold/0 via-ochre-gold to-ochre-gold/0"
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-xl border border-ochre-gold/25" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-16 h-52 w-52 rounded-full border border-ochre-gold/20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full border border-ochre-gold/20"
              />

              <div className="relative">
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-ochre-light">Contact us</p>
                <h2 id={titleId} className="mt-3 font-serif text-4xl font-bold leading-tight md:text-[2.6rem]">
                  Let&rsquo;s talk
                </h2>
                <span aria-hidden="true" className="mt-4 block h-px w-14 bg-ochre-gold" />
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-warm-ivory/80">
                  Questions about incubation, courses or partnerships? We&rsquo;d love to hear from you.
                </p>

                <ul className="mt-6 flex flex-col gap-4 text-sm md:mt-9">
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ochre-gold" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-warm-ivory/55">General queries</p>
                      <a
                        href={`mailto:${GENERAL_EMAIL}`}
                        className="break-all rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-gold"
                      >
                        {GENERAL_EMAIL}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ochre-gold" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-warm-ivory/55">Applications</p>
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="break-all rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-gold"
                      >
                        {CONTACT_EMAIL}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-ochre-gold" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-warm-ivory/55">Phone</p>
                      <a
                        href={`tel:${COURSE_CONTACT_PHONE.replace(/[^+\d]/g, '')}`}
                        className="rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-gold"
                      >
                        {COURSE_CONTACT_PHONE}
                      </a>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right: form / success */}
            <div className="relative px-6 pb-8 pt-7 md:px-9 md:py-11">
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="flex min-h-[20rem] flex-col items-center justify-center text-center"
                    role="status"
                  >
                    <motion.svg
                      viewBox="0 0 64 64"
                      className="h-20 w-20"
                      fill="none"
                      aria-hidden="true"
                      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      <circle cx="32" cy="32" r="29" className="fill-brand-green/10 stroke-brand-green" strokeWidth="2.5" />
                      <motion.path
                        d="M19 33.5 L28.5 43 L45.5 24"
                        className="stroke-foundation-green"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.5, delay: 0.25, ease: EASE }}
                      />
                    </motion.svg>
                    <p className="mt-6 max-w-sm font-serif text-xl font-semibold leading-snug text-foundation-dark">
                      Thank you &mdash; your message has reached TISS Incube Foundation. We will reply by email soon.
                    </p>
                    <button
                      ref={closeDoneRef}
                      type="button"
                      onClick={onClose}
                      className="mt-7 inline-flex items-center rounded-full bg-foundation-green px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-colors hover:bg-foundation-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foundation-green"
                    >
                      Close
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={onSubmit}
                    noValidate
                    initial={false}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-5"
                  >
                    <div>
                      <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#85650F]">Send a message</p>
                      <p className="mt-1.5 text-sm text-stone-slate">It goes straight to the TISS Incube Foundation team.</p>
                    </div>

                    <div>
                      <label htmlFor={`${uid}-name`} className={labelCls}>
                        Full name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id={`${uid}-name`}
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.name}
                        onChange={set('name')}
                        onBlur={blur('name')}
                        aria-invalid={nameErr ? true : undefined}
                        aria-describedby={nameErr ? `${uid}-name-err` : undefined}
                        className={clsx(inputCls, nameErr && 'border-red-500')}
                      />
                      {nameErr && (
                        <p id={`${uid}-name-err`} className={errCls}>
                          {nameErr}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`${uid}-email`} className={labelCls}>
                        Email <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id={`${uid}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={values.email}
                        onChange={set('email')}
                        onBlur={blur('email')}
                        aria-invalid={emailErr ? true : undefined}
                        aria-describedby={emailErr ? `${uid}-email-err` : undefined}
                        className={clsx(inputCls, emailErr && 'border-red-500')}
                      />
                      {emailErr && (
                        <p id={`${uid}-email-err`} className={errCls}>
                          {emailErr}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`${uid}-subject`} className={labelCls}>
                        Subject <span className="font-normal normal-case tracking-normal text-stone-slate/70">(optional)</span>
                      </label>
                      <input
                        id={`${uid}-subject`}
                        name="subject"
                        type="text"
                        maxLength={200}
                        value={values.subject}
                        onChange={set('subject')}
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label htmlFor={`${uid}-message`} className={labelCls}>
                        Message <span aria-hidden="true">*</span>
                      </label>
                      <textarea
                        id={`${uid}-message`}
                        name="message"
                        rows={5}
                        required
                        maxLength={MAX_MESSAGE}
                        value={values.message}
                        onChange={set('message')}
                        onBlur={blur('message')}
                        aria-invalid={messageErr ? true : undefined}
                        aria-describedby={`${uid}-count${messageErr ? ` ${uid}-message-err` : ''}`}
                        className={clsx(inputCls, 'resize-y', messageErr && 'border-red-500')}
                      />
                      <div className="mt-1.5 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          {messageErr && (
                            <p id={`${uid}-message-err`} className="text-xs font-medium text-red-700">
                              {messageErr}
                            </p>
                          )}
                        </div>
                        <p
                          id={`${uid}-count`}
                          className={clsx(
                            'shrink-0 font-mono text-[11px] tabular-nums',
                            values.message.length >= MAX_MESSAGE ? 'font-bold text-red-700' : 'text-stone-slate/70'
                          )}
                        >
                          {values.message.length} / {MAX_MESSAGE}
                        </p>
                      </div>
                    </div>

                    {/* Honeypot: invisible to people, tempting to bots. Must stay empty. */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor={`${uid}-website`}>Leave this field empty</label>
                      <input
                        id={`${uid}-website`}
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {serverError && (
                      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
                        {serverError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={mutation.isPending}
                      className="group inline-flex items-center justify-center gap-2 self-start rounded-full bg-foundation-green px-7 py-3 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-colors hover:bg-foundation-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foundation-green disabled:cursor-not-allowed disabled:opacity-70 max-sm:w-full"
                    >
                      {mutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Sending&hellip;
                        </>
                      ) : (
                        <>
                          Send message
                          <Send
                            className="h-4 w-4 text-ochre-light transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(dialog, document.body);
};

export default ContactDialog;
