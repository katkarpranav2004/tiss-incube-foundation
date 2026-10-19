import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bold,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pencil,
  Quote,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api, fileUrl } from '../../lib/api';
import type { Article } from '../../components/knowledge/types';
import { Spinner, EmptyState } from '../../components/ui/Primitives';
import { AdminPageTitle, AddButton, Field, adminInput, adminTextarea } from './AdminShared';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 20;
const SUMMARY_MAX = 300;
const CATEGORY_SUGGESTIONS = ['Story', 'Update', 'Insight', 'Event', 'Announcement'];

type StatusFilter = 'all' | 'published' | 'draft';

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ListResult {
  items: Article[];
  pagination: Pagination;
}

interface ArticlePayload {
  title: string;
  summary: string;
  content: string;
  coverImageUrl?: string;
  category?: string;
  author?: string;
  isPublished: boolean;
}

function errMsg(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const data = err.response?.data as { error?: unknown; message?: unknown } | undefined;
    if (typeof data?.error === 'string' && data.error) return data.error;
    if (typeof data?.message === 'string' && data.message) return data.message;
  }
  return fallback;
}

function formatDate(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  const res = await api.post('/upload', body);
  const url = (res.data as { data?: { url?: string } }).data?.url;
  if (!url) throw new Error('Upload did not return a file address.');
  return url;
}

function StatusPill({ published }: { published: boolean }) {
  return published ? (
    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
      Published
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
      Draft
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Markdown preview styling (no raw HTML is rendered)                  */
/* ------------------------------------------------------------------ */

const previewComponents: Components = {
  h1: ({ children }) => <h2 className="mb-3 mt-6 font-heading text-2xl font-bold text-ink">{children}</h2>,
  h2: ({ children }) => <h2 className="mb-3 mt-6 font-heading text-xl font-bold text-ink">{children}</h2>,
  h3: ({ children }) => <h3 className="mb-2 mt-5 font-heading text-lg font-semibold text-ink">{children}</h3>,
  h4: ({ children }) => <h4 className="mb-2 mt-4 font-semibold text-ink">{children}</h4>,
  p: ({ children }) => <p className="my-3 leading-7 text-slate-700">{children}</p>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-6 text-slate-700">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-6 text-slate-700">{children}</ol>,
  li: ({ children }) => <li className="leading-7">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-4 border-brand-green bg-slate-50 py-1 pl-4 italic text-slate-600">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:text-brand-secondary">
      {children}
    </a>
  ),
  img: ({ src, alt }) => (
    <img src={fileUrl(typeof src === 'string' ? src : '')} alt={alt ?? ''} className="my-4 h-auto max-w-full rounded-lg" />
  ),
  hr: () => <hr className="my-6 border-slate-200" />,
  code: ({ children }) => <code className="rounded bg-slate-100 px-1 py-0.5 text-[0.9em] text-ink">{children}</code>,
  pre: ({ children }) => <pre className="my-4 overflow-x-auto rounded-lg bg-slate-100 p-3 text-sm">{children}</pre>,
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold text-ink">{children}</th>,
  td: ({ children }) => <td className="border border-slate-200 px-3 py-2 text-slate-700">{children}</td>,
};

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

interface FormState {
  title: string;
  summary: string;
  category: string;
  author: string;
  coverImageUrl: string;
  content: string;
}

const emptyForm: FormState = { title: '', summary: '', category: '', author: '', coverImageUrl: '', content: '' };

function fromArticle(a: Article): FormState {
  return {
    title: a.title ?? '',
    summary: a.summary ?? '',
    category: a.category ?? '',
    author: a.author ?? '',
    coverImageUrl: a.coverImageUrl ?? '',
    content: a.content ?? '',
  };
}

const snapshot = (f: FormState) => JSON.stringify(f);

interface ToolbarButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}

function ToolbarButton({ label, onClick, disabled, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200 hover:text-ink focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-40"
    >
      {children}
    </button>
  );
}

type LineKind = 'h2' | 'h3' | 'ul' | 'ol' | 'quote';

const LINE_RULES: Record<LineKind, { re: RegExp; make: (i: number) => string; placeholder: string }> = {
  h2: { re: /^## /, make: () => '## ', placeholder: 'Heading' },
  h3: { re: /^### /, make: () => '### ', placeholder: 'Sub-heading' },
  ul: { re: /^[-*+] /, make: () => '- ', placeholder: 'List item' },
  ol: { re: /^\d+\. /, make: (i) => `${i + 1}. `, placeholder: 'List item' },
  quote: { re: /^> ?/, make: () => '> ', placeholder: 'Quote' },
};

interface EditorProps {
  articleId: string | null;
  initial: FormState;
  initialPublished: boolean;
  onClose: () => void;
}

function ArticleEditor({ articleId, initial, initialPublished, onClose }: EditorProps) {
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(initial);
  const [savedSnap, setSavedSnap] = useState(() => snapshot(initial));
  const [id, setId] = useState<string | null>(articleId);
  const [published, setPublished] = useState(initialPublished);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [coverBusy, setCoverBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imageSel = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const contentRef = useRef(form.content);
  useEffect(() => {
    contentRef.current = form.content;
  }, [form.content]);

  const dirty = snapshot(form) !== savedSnap;

  const requestClose = useCallback(() => {
    if (dirty && !window.confirm('You have unsaved changes. Close without saving?')) return;
    onClose();
  }, [dirty, onClose]);

  // Warn when leaving the page with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMessage(null);
  };

  /* ---- Markdown toolbar ---- */

  const applyContent = (next: string, selStart: number, selEnd: number) => {
    set('content', next);
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(selStart, selEnd);
    });
  };

  const wrapInline = (before: string, after: string, placeholder: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { value, selectionStart: s, selectionEnd: e } = ta;
    const picked = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + picked + after + value.slice(e);
    applyContent(next, s + before.length, s + before.length + picked.length);
  };

  const applyLines = (kind: LineKind) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { value, selectionStart: s, selectionEnd: e } = ta;
    const rule = LINE_RULES[kind];
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const effectiveEnd = e > s && value[e - 1] === '\n' ? e - 1 : e;
    let lineEnd = value.indexOf('\n', effectiveEnd);
    if (lineEnd === -1) lineEnd = value.length;
    const lines = value.slice(lineStart, lineEnd).split('\n');
    const filled = lines.filter((l) => l.trim() !== '');
    const allHave = filled.length > 0 && filled.every((l) => rule.re.test(l));
    const headingRe = /^#{1,6} /;
    let n = 0;
    const out = lines.map((line) => {
      if (allHave) return line.replace(rule.re, '');
      if (line.trim() === '' && lines.length > 1) return line;
      const base = kind === 'h2' || kind === 'h3' ? line.replace(headingRe, '') : line;
      const text = base.trim() === '' ? rule.placeholder : base;
      const prefix = rule.make(n);
      n += 1;
      return prefix + text;
    });
    const block = out.join('\n');
    const next = value.slice(0, lineStart) + block + value.slice(lineEnd);
    applyContent(next, lineStart, lineStart + block.length);
  };

  const insertLink = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { value, selectionStart: s, selectionEnd: e } = ta;
    const text = value.slice(s, e) || 'link text';
    const url = 'https://';
    const md = `[${text}](${url})`;
    const next = value.slice(0, s) + md + value.slice(e);
    const urlStart = s + text.length + 3;
    applyContent(next, urlStart, urlStart + url.length);
  };

  const insertRule = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { value, selectionStart: s, selectionEnd: e } = ta;
    const lead = s === 0 ? '' : value.slice(0, s).endsWith('\n\n') ? '' : value.slice(0, s).endsWith('\n') ? '\n' : '\n\n';
    const md = `${lead}---\n\n`;
    const next = value.slice(0, s) + md + value.slice(e);
    const pos = s + md.length;
    applyContent(next, pos, pos);
  };

  const startImageInsert = () => {
    const ta = textareaRef.current;
    imageSel.current = { start: ta?.selectionStart ?? contentRef.current.length, end: ta?.selectionEnd ?? contentRef.current.length };
    imageInputRef.current?.click();
  };

  const onBodyImagePicked = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageBusy(true);
    setMessage(null);
    try {
      const url = await uploadImage(file);
      const value = contentRef.current;
      const { start, end } = imageSel.current;
      const s = Math.min(start, value.length);
      const en = Math.min(end, value.length);
      const alt = value.slice(s, en).trim() || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      const before = value.slice(0, s);
      const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const md = `${lead}![${alt}](${url})\n\n`;
      const next = before + md + value.slice(en);
      const pos = s + md.length;
      setTab('write');
      applyContent(next, pos, pos);
    } catch (err) {
      setMessage({ type: 'error', text: errMsg(err, 'The image could not be uploaded. Please try a JPG or PNG file.') });
    } finally {
      setImageBusy(false);
    }
  };

  const onCoverPicked = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCoverBusy(true);
    setMessage(null);
    try {
      const url = await uploadImage(file);
      set('coverImageUrl', url);
    } catch (err) {
      setMessage({ type: 'error', text: errMsg(err, 'The cover image could not be uploaded. Please try a JPG or PNG file.') });
    } finally {
      setCoverBusy(false);
    }
  };

  /* ---- Saving ---- */

  const save = useMutation({
    mutationFn: async ({ publish }: { publish: boolean }) => {
      const editing = id !== null;
      const payload: ArticlePayload = {
        title: form.title.trim(),
        summary: form.summary.trim(),
        content: form.content,
        isPublished: publish,
      };
      const category = form.category.trim();
      const author = form.author.trim();
      if (category || editing) payload.category = category;
      if (author || editing) payload.author = author;
      if (form.coverImageUrl || editing) payload.coverImageUrl = form.coverImageUrl;
      const res = editing ? await api.put(`/articles/${id}`, payload) : await api.post('/articles', payload);
      return (res.data as { data: Article }).data;
    },
    onSuccess: (saved, { publish }) => {
      qc.invalidateQueries({ queryKey: ['admin', 'articles'] });
      setId(saved.id);
      setPublished(publish);
      setSavedSnap(snapshot(form));
      const wasPublished = published;
      setMessage({
        type: 'ok',
        text: publish
          ? wasPublished
            ? 'Your changes are saved and live on the website.'
            : 'Published. The story is now live on the website.'
          : wasPublished
            ? 'Unpublished. The story is now a draft and hidden from the website.'
            : 'Saved as a draft. It is not visible on the website yet.',
      });
    },
    onError: (err) => setMessage({ type: 'error', text: errMsg(err, 'Could not save the story. Please check the fields and try again.') }),
  });

  const submit = (publish: boolean) => {
    if (!form.title.trim()) {
      setMessage({ type: 'error', text: 'Please add a title.' });
      return;
    }
    if (!form.summary.trim()) {
      setMessage({ type: 'error', text: 'Please add a short summary. It appears on the story card.' });
      return;
    }
    if (form.summary.length > SUMMARY_MAX) {
      setMessage({ type: 'error', text: `The summary must be ${SUMMARY_MAX} characters or fewer.` });
      return;
    }
    if (publish && !form.content.trim()) {
      setMessage({ type: 'error', text: 'Please write the story text before publishing.' });
      return;
    }
    setMessage(null);
    save.mutate({ publish });
  };

  const busy = save.isPending || coverBusy || imageBusy;
  const spinner = <Spinner className="h-4 w-4" />;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50" role="dialog" aria-modal="true" aria-label={id ? 'Edit story' : 'New story'}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <h2 className="truncate font-heading text-lg font-bold text-ink">{id ? 'Edit story' : 'New story'}</h2>
          <StatusPill published={published} />
          {dirty && <span className="hidden text-xs font-medium text-amber-700 sm:inline">Unsaved changes</span>}
        </div>
        <button type="button" onClick={requestClose} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-ink" aria-label="Close editor">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
            <Field label="Title (required)">
              <input
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                maxLength={200}
                placeholder="e.g. How Asha turned a small idea into a thriving business"
                className={adminInput}
              />
            </Field>

            <div>
              <label htmlFor="article-summary" className="mb-1 flex items-center justify-between text-sm font-medium text-slate-700">
                <span>Summary (required)</span>
                <span className={form.summary.length > SUMMARY_MAX ? 'text-red-600' : 'text-slate-400'}>
                  {form.summary.length}/{SUMMARY_MAX}
                </span>
              </label>
              <textarea
                id="article-summary"
                rows={3}
                value={form.summary}
                onChange={(e) => set('summary', e.target.value)}
                placeholder="One or two sentences that appear on the story card and invite people to read more."
                className={adminTextarea}
              />
            </div>

            {/* Markdown body */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700" id="article-body-label">Story text</span>
                <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5" role="tablist" aria-label="Editor mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'write'}
                    onClick={() => setTab('write')}
                    className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm font-medium ${tab === 'write' ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    <Pencil className="h-3.5 w-3.5" /> Write
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'preview'}
                    onClick={() => setTab('preview')}
                    className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm font-medium ${tab === 'preview' ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                {tab === 'write' && (
                  <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5" role="toolbar" aria-label="Formatting">
                    <ToolbarButton label="Bold" onClick={() => wrapInline('**', '**', 'bold text')}><Bold className="h-4 w-4" /></ToolbarButton>
                    <ToolbarButton label="Italic" onClick={() => wrapInline('*', '*', 'italic text')}><Italic className="h-4 w-4" /></ToolbarButton>
                    <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
                    <ToolbarButton label="Heading" onClick={() => applyLines('h2')}><Heading2 className="h-4 w-4" /></ToolbarButton>
                    <ToolbarButton label="Sub-heading" onClick={() => applyLines('h3')}><Heading3 className="h-4 w-4" /></ToolbarButton>
                    <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
                    <ToolbarButton label="Bullet list" onClick={() => applyLines('ul')}><List className="h-4 w-4" /></ToolbarButton>
                    <ToolbarButton label="Numbered list" onClick={() => applyLines('ol')}><ListOrdered className="h-4 w-4" /></ToolbarButton>
                    <ToolbarButton label="Quote" onClick={() => applyLines('quote')}><Quote className="h-4 w-4" /></ToolbarButton>
                    <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
                    <ToolbarButton label="Link" onClick={insertLink}><Link2 className="h-4 w-4" /></ToolbarButton>
                    <ToolbarButton label="Insert image" onClick={startImageInsert} disabled={imageBusy}>
                      {imageBusy ? spinner : <ImagePlus className="h-4 w-4" />}
                    </ToolbarButton>
                    <ToolbarButton label="Horizontal line" onClick={insertRule}><Minus className="h-4 w-4" /></ToolbarButton>
                    <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={onBodyImagePicked} aria-label="Choose an image to insert" tabIndex={-1} />
                  </div>
                )}

                {tab === 'write' ? (
                  <textarea
                    ref={textareaRef}
                    aria-labelledby="article-body-label"
                    value={form.content}
                    onChange={(e) => set('content', e.target.value)}
                    rows={20}
                    placeholder={'Write your story here.\n\nUse the buttons above to add headings, lists, links and pictures. Leave a blank line between paragraphs.'}
                    className="block min-h-[420px] w-full resize-y border-0 px-4 py-3 font-mono text-sm leading-6 text-slate-800 focus:outline-none focus:ring-0"
                  />
                ) : (
                  <div className="min-h-[420px] px-5 py-4">
                    {form.content.trim() ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={previewComponents}>
                        {form.content}
                      </ReactMarkdown>
                    ) : (
                      <p className="text-sm text-slate-400">Nothing to preview yet. Switch to Write and add some text.</p>
                    )}
                  </div>
                )}
              </div>

              <details className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                <summary className="cursor-pointer font-medium text-slate-700">Formatting help</summary>
                <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  <li><code>**bold**</code> for <strong>bold</strong></li>
                  <li><code>*italic*</code> for <em>italic</em></li>
                  <li><code>## Heading</code> and <code>### Sub-heading</code></li>
                  <li><code>- item</code> for bullets, <code>1. item</code> for numbers</li>
                  <li><code>&gt; quote</code> for a highlighted quote</li>
                  <li><code>[text](https://link)</code> for a link</li>
                  <li><code>![description](image-address)</code> for a picture</li>
                  <li><code>---</code> on its own line for a divider</li>
                </ul>
              </details>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <Field label="Category">
              <input
                list="article-categories"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                placeholder="Pick or type, e.g. Story"
                className={adminInput}
              />
              <datalist id="article-categories">
                {CATEGORY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>

            <Field label="Author (optional)">
              <input value={form.author} onChange={(e) => set('author', e.target.value)} placeholder="e.g. TIF Team" className={adminInput} />
            </Field>

            <div>
              <span className="mb-1 block text-sm font-medium text-slate-700">Cover image</span>
              {form.coverImageUrl ? (
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <img src={fileUrl(form.coverImageUrl)} alt="Cover preview" className="aspect-[16/9] w-full object-cover" />
                </div>
              ) : (
                <div className="flex aspect-[16/9] w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                  No cover image yet
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={coverBusy}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {coverBusy ? spinner : <Upload className="h-4 w-4" />}
                  {form.coverImageUrl ? 'Replace image' : 'Upload image'}
                </button>
                {form.coverImageUrl && (
                  <button
                    type="button"
                    onClick={() => set('coverImageUrl', '')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                )}
              </div>
              <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={onCoverPicked} aria-label="Choose a cover image" tabIndex={-1} />
              <p className="mt-1 text-xs text-slate-400">A wide photo (16:9) works best.</p>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-[1.25rem] text-sm" role="status" aria-live="polite">
            {message?.type === 'ok' && (
              <p className="inline-flex items-center gap-1.5 text-emerald-700"><CheckCircle2 className="h-4 w-4" /> {message.text}</p>
            )}
            {message?.type === 'error' && <p className="text-red-600" role="alert">{message.text}</p>}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={requestClose} className="h-10 rounded-md border border-slate-200 px-4 text-sm font-medium hover:bg-slate-50">
              Close
            </button>
            {published ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submit(false)}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Unpublish
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submit(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {save.isPending && spinner} Update
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submit(false)}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Save as draft
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submit(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {save.isPending && spinner} Publish
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Loads the full article (with body) before showing the editor. */
function EditArticleLoader({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin', 'articles', 'detail', id],
    queryFn: async () => (await api.get(`/articles/admin/${id}`)).data.data as Article,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
  });

  if (data) return <ArticleEditor articleId={id} initial={fromArticle(data)} initialPublished={data.isPublished} onClose={onClose} />;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-50 p-6">
      {isLoading ? (
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Spinner className="h-8 w-8 text-brand" />
          <p className="text-sm">Opening story...</p>
        </div>
      ) : (
        <div className="max-w-sm text-center">
          <p className="text-sm text-red-600" role="alert">{isError ? errMsg(error, 'Could not open this story.') : 'Could not open this story.'}</p>
          <button type="button" onClick={onClose} className="mt-4 h-10 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium hover:bg-slate-50">
            Back to the list
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* List page                                                           */
/* ------------------------------------------------------------------ */

const AdminArticles = () => {
  const qc = useQueryClient();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<{ id: string | null } | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ['admin', 'articles', 'list', { page, search, status }],
    queryFn: async (): Promise<ListResult> => {
      const res = await api.get('/articles/admin/list', { params: { page, limit: PAGE_SIZE, search: search || undefined, status } });
      const body = res.data as { data: Article[]; pagination?: Pagination };
      return {
        items: body.data ?? [],
        pagination: body.pagination ?? { page, limit: PAGE_SIZE, total: (body.data ?? []).length, totalPages: 1 },
      };
    },
    placeholderData: keepPreviousData,
  });

  const toggle = useMutation({
    mutationFn: async (a: Article) => (await api.put(`/articles/${a.id}`, { isPublished: !a.isPublished })).data,
    onSuccess: (_d, a) => {
      qc.invalidateQueries({ queryKey: ['admin', 'articles'] });
      setNotice({ type: 'ok', text: a.isPublished ? `"${a.title}" is now a draft.` : `"${a.title}" is now published.` });
    },
    onError: (err) => setNotice({ type: 'error', text: errMsg(err, 'Could not change the status. Please try again.') }),
  });

  const remove = useMutation({
    mutationFn: async (a: Article) => (await api.delete(`/articles/${a.id}`)).data,
    onSuccess: (_d, a) => {
      qc.invalidateQueries({ queryKey: ['admin', 'articles'] });
      setNotice({ type: 'ok', text: `"${a.title}" was deleted.` });
    },
    onError: (err) => setNotice({ type: 'error', text: errMsg(err, 'Could not delete the story. Please try again.') }),
  });

  const confirmDelete = (a: Article) => {
    if (window.confirm(`Delete "${a.title}"? This cannot be undone.`)) remove.mutate(a);
  };

  const closeEditor = () => setEditor(null);
  const items = data?.items ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const filtered = search !== '' || status !== 'all';

  return (
    <div>
      <AdminPageTitle
        title="Knowledge Center"
        subtitle="Write and publish stories, updates and insights for the website."
        action={<AddButton onClick={() => { setNotice(null); setEditor({ id: null }); }} label="New story" />}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search stories by title"
            aria-label="Search stories"
            className={`${adminInput} pl-9`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value as StatusFilter); setPage(1); }}
          aria-label="Filter by status"
          className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand sm:w-48"
        >
          <option value="all">All stories</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
      </div>

      <div role="status" aria-live="polite">
        {notice && (
          <div className={`mb-4 flex items-start justify-between gap-3 rounded-lg px-4 py-3 text-sm ${notice.type === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} className="shrink-0 rounded p-0.5 hover:bg-black/5" aria-label="Dismiss message">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner className="h-8 w-8 text-brand" /></div>
      ) : isError ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{errMsg(error, 'Could not load stories.')}</p>
      ) : items.length === 0 ? (
        <EmptyState
          title={filtered ? 'No stories match' : 'No stories yet'}
          description={filtered ? 'Try a different search or filter.' : 'Click "New story" to write your first one.'}
        />
      ) : (
        <div className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${isFetching ? 'opacity-70' : ''}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Story</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">Published</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">Updated</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((a) => {
                  const rowBusy = (toggle.isPending && toggle.variables?.id === a.id) || (remove.isPending && remove.variables?.id === a.id);
                  return (
                    <tr key={a.id} className="align-middle hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {a.coverImageUrl ? (
                            <img src={fileUrl(a.coverImageUrl)} alt="" className="h-12 w-20 shrink-0 rounded-md object-cover" />
                          ) : (
                            <div className="h-12 w-20 shrink-0 rounded-md bg-slate-100" aria-hidden="true" />
                          )}
                          <div className="min-w-0">
                            <p className="line-clamp-2 font-medium text-ink">{a.title}</p>
                            {a.author && <p className="mt-0.5 truncate text-xs text-slate-500">By {a.author}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{a.category || '-'}</td>
                      <td className="px-4 py-3"><StatusPill published={a.isPublished} /></td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-slate-600 md:table-cell">{formatDate(a.publishedAt)}</td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-slate-600 lg:table-cell">{formatDate(a.updatedAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggle.mutate(a)}
                            disabled={rowBusy}
                            className="h-8 whitespace-nowrap rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                          >
                            {a.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => { setNotice(null); setEditor({ id: a.id }); }}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink"
                            aria-label={`Edit ${a.title}`}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => confirmDelete(a)}
                            disabled={rowBusy}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-60"
                            aria-label={`Delete ${a.title}`}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
              <span>
                Page {pagination?.page ?? page} of {totalPages}
                {pagination ? ` (${pagination.total} stories)` : ''}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-200 px-3 font-medium hover:bg-slate-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-200 px-3 font-medium hover:bg-slate-50 disabled:opacity-50"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {editor && (editor.id === null
        ? <ArticleEditor articleId={null} initial={emptyForm} initialPublished={false} onClose={closeEditor} />
        : <EditArticleLoader id={editor.id} onClose={closeEditor} />)}
    </div>
  );
};

export default AdminArticles;
