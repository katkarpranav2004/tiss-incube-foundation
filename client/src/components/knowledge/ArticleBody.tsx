import { memo } from 'react';
import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { fileUrl } from '../../lib/api';

/**
 * Renders an article's Markdown body. Raw HTML is NOT enabled (react-markdown
 * ignores/escapes it by default and we add no rehype-raw), and every element
 * is styled here so authors only need to write Markdown.
 */

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-foundation-green focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory';

const linkClass = `rounded-sm font-semibold text-foundation-green underline decoration-brand-green decoration-2 underline-offset-4 transition-colors hover:text-forest-leaf hover:decoration-ochre-gold ${focusRing}`;

const isExternal = (href: string) => /^https?:\/\//i.test(href);

const components: Components = {
  h1: ({ node: _node, ...props }) => (
    <h2 className="mb-4 mt-12 font-serif text-3xl font-bold leading-tight tracking-tight text-foundation-dark sm:text-4xl" {...props} />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2 className="mb-4 mt-12 font-serif text-2xl font-bold leading-tight tracking-tight text-foundation-dark sm:text-[1.75rem]" {...props} />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3 className="mb-3 mt-9 font-serif text-xl font-bold leading-snug text-foundation-dark sm:text-2xl" {...props} />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4 className="mb-2 mt-7 font-serif text-lg font-bold leading-snug text-foundation-dark" {...props} />
  ),
  h5: ({ node: _node, ...props }) => (
    <h5 className="mb-2 mt-6 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#85650F]" {...props} />
  ),
  h6: ({ node: _node, ...props }) => (
    <h6 className="mb-2 mt-6 font-mono text-xs font-bold uppercase tracking-[0.18em] text-stone-slate" {...props} />
  ),
  p: ({ node: _node, ...props }) => <p className="my-5 font-sans text-[17px] leading-[1.8] text-deep-charcoal" {...props} />,
  a: ({ node: _node, href, children, ...props }) => {
    if (!href) return <span {...props}>{children}</span>;
    if (isExternal(href)) {
      return (
        <a {...props} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {children}
        </a>
      );
    }
    if (href.startsWith('/') && !href.startsWith('//')) {
      return (
        <Link to={href} className={linkClass}>
          {children}
        </Link>
      );
    }
    return (
      <a {...props} href={href} className={linkClass}>
        {children}
      </a>
    );
  },
  strong: ({ node: _node, ...props }) => <strong className="font-bold text-foundation-dark" {...props} />,
  em: ({ node: _node, ...props }) => <em className="italic" {...props} />,
  del: ({ node: _node, ...props }) => <del className="text-stone-slate/80" {...props} />,
  ul: ({ node: _node, ...props }) => (
    <ul className="my-5 list-disc space-y-2 pl-6 font-sans text-[17px] leading-[1.75] text-deep-charcoal marker:text-ochre-gold [&_ol]:my-2 [&_ul]:my-2" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="my-5 list-decimal space-y-2 pl-6 font-sans text-[17px] leading-[1.75] text-deep-charcoal marker:font-semibold marker:text-[#85650F] [&_ol]:my-2 [&_ul]:my-2" {...props} />
  ),
  li: ({ node: _node, ...props }) => <li className="pl-1" {...props} />,
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      className="my-8 rounded-r-2xl border-l-4 border-ochre-gold bg-warm-alabaster/70 py-4 pl-6 pr-5 font-serif text-xl italic leading-relaxed text-foundation-green sm:text-[1.4rem] [&>p]:my-2 [&>p]:font-serif [&>p]:text-xl [&>p]:italic [&>p]:leading-relaxed [&>p]:text-foundation-green sm:[&>p]:text-[1.4rem]"
      {...props}
    />
  ),
  hr: ({ node: _node, ...props }) => <hr className="my-10 border-0 border-t border-subtle-border" {...props} />,
  img: ({ node: _node, src, alt, ...props }: ComponentProps<'img'> & { node?: unknown }) => {
    const resolved = typeof src === 'string' ? fileUrl(src) : undefined;
    if (!resolved) return null;
    return (
      <img
        {...props}
        src={resolved}
        alt={alt ?? ''}
        loading="lazy"
        decoding="async"
        className="my-8 block h-auto max-w-full rounded-2xl border border-subtle-border"
      />
    );
  },
  table: ({ node: _node, ...props }) => (
    <div className="my-8 overflow-x-auto rounded-2xl border border-subtle-border bg-white" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full min-w-[32rem] border-collapse text-left font-sans text-[15px]" {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => <thead className="bg-warm-alabaster" {...props} />,
  th: ({ node: _node, ...props }) => (
    <th className="border-b border-subtle-border px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#85650F]" {...props} />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="border-b border-subtle-border/70 px-4 py-3 align-top leading-relaxed text-deep-charcoal" {...props} />
  ),
  pre: ({ node: _node, ...props }) => (
    <pre className="my-6 overflow-x-auto rounded-2xl bg-foundation-dark p-5 font-mono text-[14px] leading-relaxed text-warm-ivory" {...props} />
  ),
  code: ({ node: _node, className, children, ...props }) => {
    const text = typeof children === 'string' ? children : '';
    const isBlock = /language-/.test(className ?? '') || text.includes('\n');
    if (isBlock) {
      return (
        <code className={`${className ?? ''} font-mono`} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded-md bg-warm-sand px-1.5 py-0.5 font-mono text-[0.88em] text-foundation-green" {...props}>
        {children}
      </code>
    );
  },
};

const REMARK_PLUGINS = [remarkGfm];

const ArticleBody = ({ markdown }: { markdown: string }) => (
  <div className="article-body min-w-0 break-words [&>:first-child]:mt-0">
    <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={components}>
      {markdown}
    </ReactMarkdown>
  </div>
);

export default memo(ArticleBody);
