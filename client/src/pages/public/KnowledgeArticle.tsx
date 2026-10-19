import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Link2, Mail, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { api, fileUrl } from '../../lib/api';
import ArticleBody from '../../components/knowledge/ArticleBody';
import type { Article, ArticleListResponse } from '../../components/knowledge/types';

const EASE = [0.22, 1, 0.36, 1] as const;

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory';

const formatDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

const shortDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const readingTime = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const CategoryChip = ({ children }: { children: string }) => (
  <span className="inline-flex items-center rounded-full border border-ochre-gold/40 bg-ochre-light/30 px-2.5 py-1 font-mono text-[10px] font-bold uppercase leading-none tracking-wider text-[#85650F]">
    {children}
  </span>
);

/* ---------- "More stories" card ---------- */
const MoreCard = ({ article }: { article: Article }) => {
  const [failed, setFailed] = useState(false);
  const src = article.coverImageUrl ? fileUrl(article.coverImageUrl) : '';
  const meta = [article.author, shortDate(article.publishedAt ?? article.createdAt)].filter(Boolean).join(' · ');
  return (
    <Link
      to={`/knowledge-center/${article.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-[20px] border border-subtle-border bg-white shadow-[0_1px_2px_rgba(12,35,24,0.04)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(12,35,24,0.25)] ${focusRing}`}
    >
      {src && !failed ? (
        <div className="aspect-[16/10] overflow-hidden bg-warm-sand">
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-br from-foundation-green via-forest-leaf to-heritage-sage"
        >
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(197,155,39,0.35)_0%,transparent_65%)]" />
          <span className="relative font-serif text-6xl font-bold text-ochre-light/90">{article.title.trim().charAt(0).toUpperCase()}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {article.category && (
          <div>
            <CategoryChip>{article.category}</CategoryChip>
          </div>
        )}
        <h3 className={`font-serif text-lg font-bold leading-snug text-foundation-dark transition-colors group-hover:text-forest-leaf ${article.category ? 'mt-3' : ''}`}>
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-3 font-sans text-sm leading-relaxed text-stone-slate">{article.summary}</p>
        <div className="mt-auto pt-4">
          {meta && <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-stone-slate">{meta}</p>}
          <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-foundation-green">
            Read more
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};

const BackLink = () => (
  <Link
    to="/knowledge-center"
    className={`inline-flex items-center gap-2 rounded-sm font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-foundation-green transition-colors hover:text-brand-green ${focusRing}`}
  >
    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Knowledge Center
  </Link>
);

/* ---------- Page ---------- */
const KnowledgeArticle = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

  const {
    data: article,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['article', slug],
    queryFn: async () => (await api.get<{ success: boolean; data: Article }>(`/articles/${encodeURIComponent(slug)}`)).data.data,
    enabled: !!slug,
    retry: (count, err) => !(axios.isAxiosError(err) && err.response?.status === 404) && count < 2,
    staleTime: 60_000,
  });

  const { data: more } = useQuery({
    queryKey: ['articles', 'more', slug],
    queryFn: async () => (await api.get<ArticleListResponse>('/articles', { params: { page: 1, limit: 4 } })).data.data,
    enabled: !!article,
    staleTime: 60_000,
  });

  const moreStories = (more ?? []).filter((a) => a.slug !== slug).slice(0, 3);

  useEffect(() => {
    if (!article) return;
    const previous = document.title;
    document.title = `${article.title} — TISS Incube Foundation`;
    return () => {
      document.title = previous;
    };
  }, [article]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* nothing more we can do */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 2200);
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

  /* Loading */
  if (isPending && !!slug) {
    return (
      <div className="bg-warm-ivory">
        <div className="mx-auto max-w-3xl px-6 pb-20 pt-32 sm:pt-36" aria-busy="true">
          <span className="sr-only" role="status">
            Loading story
          </span>
          <div className="h-4 w-40 animate-pulse rounded bg-warm-sand" />
          <div className="mt-8 h-5 w-24 animate-pulse rounded-full bg-warm-sand" />
          <div className="mt-4 h-12 w-full animate-pulse rounded bg-warm-sand" />
          <div className="mt-3 h-12 w-3/4 animate-pulse rounded bg-warm-sand" />
          <div className="mt-6 h-5 w-full animate-pulse rounded bg-warm-alabaster" />
          <div className="mt-2 h-5 w-5/6 animate-pulse rounded bg-warm-alabaster" />
          <div className="mt-10 aspect-[16/9] w-full animate-pulse rounded-2xl bg-warm-sand" />
        </div>
      </div>
    );
  }

  /* Not found / error */
  if (!article) {
    const notFound = !slug || (axios.isAxiosError(error) && error.response?.status === 404) || !isError;
    return (
      <div className="bg-warm-ivory">
        <div className="mx-auto max-w-xl px-6 pb-24 pt-32 text-center sm:pt-40">
          <div className="rounded-2xl border border-subtle-border bg-white p-10 shadow-sm">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">{notFound ? '404' : 'Error'}</p>
            <h1 className="mt-3 font-serif text-3xl font-bold text-foundation-dark">
              {notFound ? 'Story not found' : 'We couldn’t load this story'}
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-stone-slate">
              {notFound
                ? 'This story may have been moved, unpublished, or the link may be incorrect.'
                : 'Something went wrong while fetching it. Please try again.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              {!notFound && (
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl bg-foundation-green px-5 font-mono text-xs font-bold uppercase tracking-wider text-warm-ivory hover:bg-forest-leaf ${focusRing}`}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
                </button>
              )}
              <Link
                to="/knowledge-center"
                className={`inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-foundation-green underline underline-offset-4 ${focusRing}`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the Knowledge Center
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const published = formatDate(article.publishedAt ?? article.createdAt);
  const minutes = article.content ? readingTime(article.content) : null;
  const byline = [article.author, published, minutes ? `${minutes} min read` : null].filter(Boolean).join(' · ');
  const cover = article.coverImageUrl ? fileUrl(article.coverImageUrl) : '';
  const mailto = `mailto:?subject=${encodeURIComponent(article.title)}&body=${encodeURIComponent(`${article.title}\n\n${shareUrl}`)}`;
  const shareBtn = `inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-foundation-green/30 bg-white px-5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:border-foundation-green/60 hover:bg-brand-green/10 ${focusRing}`;

  return (
    <div className="bg-warm-ivory">
      <article>
        <header className="relative overflow-hidden border-b border-subtle-border pb-10 pt-32 sm:pt-36">
          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: 'radial-gradient(rgba(19,51,36,0.07) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-3xl px-6">
            <BackLink />
            {article.category && (
              <div className="mt-8">
                <CategoryChip>{article.category}</CategoryChip>
              </div>
            )}
            <h1 className={`${article.category ? 'mt-4' : 'mt-8'} font-serif text-4xl font-bold leading-[1.1] tracking-tight text-foundation-dark sm:text-5xl`}>
              {article.title}
            </h1>
            {article.summary && <p className="mt-5 font-serif text-xl leading-relaxed text-stone-slate sm:text-2xl">{article.summary}</p>}
            {byline && <p className="mt-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#85650F]">{byline}</p>}
          </div>
        </header>

        {cover && (
          <div className="mx-auto mt-10 max-w-5xl px-6">
            <img
              src={cover}
              alt={article.title}
              decoding="async"
              className="aspect-[16/9] w-full rounded-[20px] border border-subtle-border object-cover shadow-[0_18px_44px_-28px_rgba(19,51,36,0.35)]"
            />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-6 pb-4 pt-8 sm:pt-10">
          {article.content ? <ArticleBody markdown={article.content} /> : null}

          {/* Share */}
          <div className="mt-12 flex flex-col gap-4 border-t border-subtle-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">Share this story</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => void copyLink()} className={shareBtn}>
                {copied ? <Check className="h-4 w-4 text-brand-green" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a href={mailto} className={shareBtn}>
                <Mail className="h-4 w-4" aria-hidden="true" /> Email
              </a>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? 'Link copied to clipboard' : ''}
              </span>
            </div>
          </div>
        </div>
      </article>

      {moreStories.length > 0 && (
        <section aria-labelledby="more-stories" className="mt-12 border-t border-subtle-border px-6 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl lg:px-6">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#85650F]">Keep reading</p>
                <h2 id="more-stories" className="mt-1 font-serif text-2xl font-bold tracking-tight text-foundation-dark sm:text-3xl">
                  More stories
                </h2>
              </div>
              <Link
                to="/knowledge-center"
                className={`hidden items-center gap-1.5 rounded-sm font-mono text-[11px] font-bold uppercase tracking-wider text-foundation-green hover:text-brand-green sm:inline-flex ${focusRing}`}
              >
                All stories <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {moreStories.map((a, i) => (
                <motion.li key={a.id} {...rise(i * 0.07)}>
                  <MoreCard article={a} />
                </motion.li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
};

export default KnowledgeArticle;
