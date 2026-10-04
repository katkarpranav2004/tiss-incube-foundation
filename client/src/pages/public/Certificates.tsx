import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, XCircle, Printer, ShieldCheck, BadgeCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, fileUrl } from '../../lib/api';
import CertificateView from '../../components/certificate/CertificateView';
import type { CertificateData } from '../../components/certificate/types';

interface VerifyResult {
  verified: boolean;
  certificate: CertificateData;
}

/** Accepts a CAIE number or an enrollment number; QR links may use ?id= or the older ?caie=. */
const initialQuery = (params: URLSearchParams) => (params.get('id') ?? params.get('caie') ?? '').trim().toUpperCase();

const Certificates = () => {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(initialQuery(params));
  const [search, setSearch] = useState(initialQuery(params));

  useEffect(() => {
    const q = initialQuery(params);
    if (q) {
      setInput(q);
      setSearch(q);
    }
  }, [params]);

  const { data, isFetching, isError, isSuccess } = useQuery({
    queryKey: ['verifyCertificate', search],
    queryFn: async () => (await api.get(`/certificates/verify/${encodeURIComponent(search)}`)).data.data as VerifyResult,
    enabled: !!search,
    retry: false,
  });

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const v = input.trim().toUpperCase();
    if (v) {
      setSearch(v);
      setParams({ id: v });
    }
  };

  const cert = data?.certificate;
  // Uploaded photos live in storage; resolve them like other uploads.
  const certForView: CertificateData | undefined = cert
    ? { ...cert, photoUrl: cert.photoUrl ? fileUrl(cert.photoUrl) : null }
    : undefined;

  return (
    <div className="bg-warm-ivory">
      <section className="relative overflow-hidden border-b border-subtle-border bg-warm-ivory pb-14 pt-32 sm:pt-36">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(rgba(19,51,36,0.07) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.14)_0%,transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">
            <span className="h-2 w-2 rounded-full bg-brand-green" /> Verify
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl">Verify a Certificate</h1>
          <p className="mx-auto mt-4 max-w-xl font-sans text-base leading-relaxed text-stone-slate">
            Enter the CAIE number or enrollment number of the certificate holder to confirm it was issued by TISS Incube Foundation and see the certificate.
          </p>

          <form
            onSubmit={handleVerify}
            className="mx-auto mt-8 flex max-w-xl flex-col gap-3 rounded-2xl border border-subtle-border bg-white p-3 shadow-[0_18px_44px_-24px_rgba(19,51,36,0.35)] sm:flex-row"
          >
            <label htmlFor="cert-id" className="sr-only">
              CAIE number or enrollment number
            </label>
            <div className="relative flex-grow">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-slate/60" />
              <input
                id="cert-id"
                value={input}
                onChange={(e) => setInput(e.target.value.toUpperCase())}
                placeholder="CAIE-XXXX-XXXX or Enrollment No."
                autoComplete="off"
                className="h-12 w-full rounded-xl border border-transparent bg-warm-alabaster py-3 pl-12 pr-4 font-mono text-sm font-semibold tracking-wide text-foundation-dark placeholder:font-normal placeholder:text-stone-slate/60 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/30"
              />
            </div>
            <button
              type="submit"
              disabled={isFetching || !input.trim()}
              className="inline-flex h-12 min-w-[9rem] items-center justify-center gap-2 rounded-xl bg-foundation-green px-6 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-colors hover:bg-forest-leaf disabled:opacity-60"
            >
              {isFetching ? 'Checking…' : 'Verify'}
            </button>
          </form>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[794px]">
          <AnimatePresence mode="wait">
            {!isFetching && isSuccess && certForView && (
              <motion.div key="ok" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div className="mb-6 flex flex-col items-start gap-4 rounded-2xl border border-brand-green/30 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-foundation-green text-brand-green">
                      <BadgeCheck className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="flex flex-wrap items-center gap-2 font-serif text-lg font-bold text-foundation-dark">
                        Verified certificate
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-foundation-green">
                          <ShieldCheck className="h-3 w-3" /> Authentic
                        </span>
                      </p>
                      <p className="text-sm text-stone-slate">Officially issued by TISS Incube Foundation to {certForView.candidateName}.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-foundation-green/30 bg-white px-5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:border-foundation-green/60 hover:bg-brand-green/10"
                  >
                    <Printer className="h-4 w-4" /> Print / Save PDF
                  </button>
                </div>

                <CertificateView data={certForView} />
              </motion.div>
            )}

            {!isFetching && isError && (
              <motion.div
                key="err"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <XCircle className="h-7 w-7" />
                </div>
                <h2 className="font-serif text-xl font-bold text-foundation-dark">Certificate not found</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-stone-slate">
                  We could not find a certificate for “{search}”. Please check the CAIE number or enrollment number and try again.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setInput('');
                    setParams({});
                  }}
                  className="mt-5 text-sm font-semibold text-foundation-green underline underline-offset-4"
                >
                  Clear and try again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};

export default Certificates;
