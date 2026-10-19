import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, RefreshCw, Search, X } from 'lucide-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api, fileUrl } from '../../lib/api';
import type { Article, ArticleListResponse } from '../../components/knowledge/types';

const EASE = [0.22, 1, 0.36, 1] as const;
const PAGE_SIZE = 9;

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory';

const cardShell =
  'rounded-[20px] border border-subtle-border bg-white shadow-[0_1px_2px_rgba(12,35,24,0.04)] transition-[box-shadow,transform] duration-300 hover:shadow-[0_18px_40px_-18px_rgba(12,35,24,0.25)]';

const formatDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const articleDate = (a: Article) => formatDate(a.publishedAt ?? a.createdAt);

/* ---------- Cover (image or elegant fallback tile) ---------- */
const Cover = ({ article, className, large = false }: { article: Article; className: string; large?: boolean }) => {
  const [failed, setFailed] = useState(false);
  const src = article.coverImageUrl ? fileUrl(article.coverImageUrl) : '';

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-warm-sand ${className}`}>
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  const initial = article.title.trim().charAt(0).toUpperCase();
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-foundation-green via-forest-leaf to-heritage-sage ${className}`}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
      />
      <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.35)_0%,transparent_65%)]" />
      {initial ? (
        <span className={`relative font-serif font-bold text-ochre-light/90 ${large ? 'text-8xl' : 'text-6xl'}`}>{initial}</span>
      ) : (
        <img src="/logo.png" alt="" className="relative h-14 w-14 object-contain opacity-80" />
      )}
      <img src="/logo.png" alt="" className="absolute bottom-3 right-3 h-7 w-7 rounded-full bg-white/90 object-contain p-1 opacity-90" />
    </div>
  );
};

const CategoryChip = ({ children }: { children: string }) => (
  <span className="inline-flex items-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 px-2.5 py-1 font-mono text-[10px] font-bold uppercase leading-none tracking-wider text-[#85650F]">
    {children}
  </span>
);

const Meta = ({ article }: { article: Article }) => {
  const parts = [article.author, articleDate(article)].filter(Boolean);
  if (!parts.length) return null;
  return <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-stone-slate">{parts.join(' · ')}</p>;
};

/* ---------- Featured + grid cards ---------- */
const FeaturedCard = ({ article }: { article: Article }) => (
  <Link
    to={`/knowledge-center/${article.slug}`}
    className={`group grid overflow-hidden rounded-[20px] border border-subtle-border bg-white shadow-[0_18px_44px_-28px_rgba(19,51,36,0.35)] transition-shadow duration-300 hover:shadow-[0_28px_56px_-26px_rgba(19,51,36,0.45)] md:grid-cols-2 ${focusRing}`}
  >
    <Cover article={article} large className="aspect-[16/10] md:aspect-auto md:min-h-[22rem]" />
    <div className="flex flex-col justify-center p-6 sm:p-9">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-brand-green">Featured</span>
        {article.category && <CategoryChip>{article.category}</CategoryChip>}
      </div>
      <h2 className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight text-foundation-dark transition-colors group-hover:text-forest-leaf sm:text-4xl">
        {article.title}
      </h2>
      <p className="mt-4 font-sans text-base leading-relaxed text-stone-slate">{article.summary}</p>
      <div className="mt-6">
        <Meta article={article} />
      </div>
      <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green">
        Read the story
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </div>
  </Link>
);

const StoryCard = ({ article }: { article: Article }) => (
  <Link to={`/knowledge-center/${article.slug}`} className={`group flex h-full flex-col overflow-hidden ${cardShell} ${focusRing}`}>
    <Cover article={article} className="aspect-[16/10]" />
    <div className="flex flex-1 flex-col p-5 sm:p-6">
      {article.category && (
        <div>
          <CategoryChip>{article.category}</CategoryChip>
        </div>
      )}
      <h3 className={`font-serif text-xl font-bold leading-snug text-foundation-dark transition-colors group-hover:text-forest-leaf ${article.category ? 'mt-3' : ''}`}>
        {article.title}
      </h3>
      <p className="mt-2 line-clamp-3 font-sans text-sm leading-relaxed text-stone-slate">{article.summary}</p>
      <div className="mt-auto pt-5">
        <Meta article={article} />
        <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-foundation-green">
          Read more
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </div>
  </Link>
);

/* ---------- Skeletons ---------- */
const SkeletonCard = () => (
  <div className={`overflow-hidden ${cardShell} hover:shadow-none`} aria-hidden="true">
    <div className="aspect-[16/10] animate-pulse bg-warm-sand" />
    <div className="space-y-3 p-6">
      <div className="h-4 w-20 animate-pulse rounded-full bg-warm-sand" />
      <div className="h-6 w-4/5 animate-pulse rounded bg-warm-sand" />
      <div className="h-4 w-full animate-pulse rounded bg-warm-alabaster" />
      <div className="h-4 w-11/12 animate-pulse rounded bg-warm-alabaster" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-warm-alabaster" />
    </div>
  </div>
);

/* ---------- Pagination ---------- */
const pageWindow = (page: number, total: number): (number | 'gap-l' | 'gap-r')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | 'gap-l' | 'gap-r')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) out.push('gap-l');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('gap-r');
  out.push(total);
  return out;
};

const Pagination = ({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) => {
  if (totalPages <= 1) return null;
  const btn = `flex h-10 min-w-[2.5rem] items-center justify-center rounded-xl border px-3 font-mono text-xs font-bold transition-colors ${focusRing}`;
  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={`${btn} gap-1 border-subtle-border bg-white text-foundation-green hover:border-foundation-green/40 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Previous</span>
      </button>
      {pageWindow(page, totalPages).map((p) =>
        typeof p === 'number' ? (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`${btn} ${
              p === page
                ? 'border-foundation-green bg-foundation-green text-warm-ivory'
                : 'border-subtle-border bg-white text-foundation-green hover:border-foundation-green/40'
            }`}
          >
            {p}
          </button>
        ) : (
          <span key={p} aria-hidden="true" className="px-1 font-mono text-sm text-stone-slate">
            …
          </span>
        )
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className={`${btn} gap-1 border-subtle-border bg-white text-foundation-green hover:border-foundation-green/40 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
};

/* ---------- Page ---------- */
const KnowledgeCenter = () => {
  const reduce = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const q = (params.get('q') ?? '').trim();
  const page = Math.max(1, parseInt(params.get('page') ?? '1', 10) || 1);

  const [input, setInput] = useState(q);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Keep the box in sync when the URL changes from outside (back/forward, clear).
  useEffect(() => {
    setInput(q);
  }, [q]);

  const update = (next: { category?: string; q?: string; page?: number }) => {
    const p = new URLSearchParams(params);
    const apply = (key: string, value: string | undefined) => {
      if (value) p.set(key, value);
      else p.delete(key);
    };
    if ('category' in next) apply('category', next.category);
    if ('q' in next) apply('q', next.q);
    apply('page', next.page && next.page > 1 ? String(next.page) : undefined);
    setParams(p, { replace: true });
  };

  // Debounced live search.
  useEffect(() => {
    const trimmed = input.trim();
    if (trimmed === q) return;
    const t = window.setTimeout(() => update({ q: trimmed }), 400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['articles', { page, category, q }],
    queryFn: async () =>
      (
        await api.get<ArticleListResponse>('/articles', {
          params: { page, limit: PAGE_SIZE, category: category || undefined, search: q || undefined },
        })
      ).data,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const articles = data?.data ?? [];
  const categories = data?.categories ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;
  const filtered = !!(category || q);
  const featured = page === 1 ? articles[0] : undefined;
  const rest = featured ? articles.slice(1) : articles;

  const goToPage = (p: number) => {
    update({ page: p });
    resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    update({ q: input.trim() });
  };

  const rise = (delay = 0) =>
    reduce
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.55, delay, ease: EASE },
        };

  const chip = (active: boolean) =>
    `inline-flex h-10 items-center rounded-full border px-4 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${focusRing} ${
      active
        ? 'border-foundation-green bg-foundation-green text-warm-ivory'
        : 'border-subtle-border bg-white text-foundation-green hover:border-foundation-green/40'
    }`;

  return (
    <div className="bg-warm-ivory">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-subtle-border bg-warm-ivory pb-12 pt-32 sm:pt-36">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(rgba(19,51,36,0.07) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.14)_0%,transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">
            <span className="h-2 w-2 rounded-full bg-brand-green" aria-hidden="true" /> Knowledge Center
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-foundation-dark sm:text-5xl lg:text-6xl">
            Stories, insights and updates
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-sans text-base leading-relaxed text-stone-slate sm:text-lg">
            Learn from TISS Incube Foundation&rsquo;s work with rural and social entrepreneurs &mdash; field stories, lessons from
            the ventures we back, and news from across our ecosystem.
          </p>

          <form
            role="search"
            onSubmit={onSubmit}
            className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-subtle-border bg-white p-2.5 shadow-[0_18px_44px_-24px_rgba(19,51,36,0.35)]"
          >
            <label htmlFor="kc-search" className="sr-only">
              Search stories
            </label>
            <div className="relative flex-grow">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-slate/60" aria-hidden="true" />
              <input
                id="kc-search"
                type="search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search stories and insights"
                autoComplete="off"
                className="h-12 w-full rounded-xl border border-transparent bg-warm-alabaster py-3 pl-12 pr-10 font-sans text-sm text-foundation-dark placeholder:text-stone-slate/60 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/30 [&::-webkit-search-cancel-button]:hidden"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => {
                    setInput('');
                    update({ q: '' });
                  }}
                  aria-label="Clear search"
                  className={`absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-stone-slate hover:bg-warm-sand ${focusRing}`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className={`inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-foundation-green px-5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory transition-colors hover:bg-forest-leaf ${focusRing}`}
            >
              Search
            </button>
          </form>

          {categories.length > 0 && (
            <div role="group" aria-label="Filter by category" className="mt-6 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => update({ category: '' })} aria-pressed={!category} className={chip(!category)}>
                All
              </button>
              {categories.map((c) => (
                <button key={c} type="button" onClick={() => update({ category: c })} aria-pressed={category === c} className={chip(category === c)}>
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="px-6 py-12 sm:py-16">
        <div ref={resultsRef} className="mx-auto max-w-7xl scroll-mt-28 lg:px-6">
          <p className="sr-only" role="status" aria-live="polite">
            {isFetching ? 'Loading stories' : `${data?.pagination.total ?? 0} stories found`}
          </p>

          {isPending && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}

          {isError && !data && (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm" role="alert">
              <h2 className="font-serif text-xl font-bold text-foundation-dark">We couldn&rsquo;t load the stories</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-stone-slate">Something went wrong while fetching articles. Please check your connection and try again.</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className={`mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-foundation-green px-5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory hover:bg-forest-leaf ${focusRing}`}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
              </button>
            </div>
          )}

          {data && articles.length === 0 && (
            <div className="mx-auto max-w-xl rounded-2xl border border-subtle-border bg-white p-10 text-center shadow-sm">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ochre-light/30 text-[#85650F]">
                <BookOpen className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="font-serif text-xl font-bold text-foundation-dark">
                {filtered ? 'No stories match your search' : 'No stories yet — check back soon'}
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-stone-slate">
                {filtered
                  ? 'Try a different keyword or browse every category.'
                  : 'We are preparing new stories and insights. Please visit again shortly.'}
              </p>
              {filtered && (
                <button
                  type="button"
                  onClick={() => {
                    setInput('');
                    setParams({}, { replace: true });
                  }}
                  className={`mt-5 rounded-sm text-sm font-semibold text-foundation-green underline underline-offset-4 ${focusRing}`}
                >
                  Clear search and filters
                </button>
              )}
            </div>
          )}

          {data && articles.length > 0 && (
            <div className={isFetching ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
              {featured && (
                <motion.div {...rise()} className="mb-8 sm:mb-10">
                  <FeaturedCard article={featured} />
                </motion.div>
              )}

              {rest.length > 0 && (
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((a, i) => (
                    <motion.li key={a.id} {...rise((i % 3) * 0.07)}>
                      <StoryCard article={a} />
                    </motion.li>
                  ))}
                </ul>
              )}

              <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default KnowledgeCenter;
