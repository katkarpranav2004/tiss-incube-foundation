import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { paginationParams } from '../utils/helpers';

const router = Router();

// ---- helpers -----------------------------------------------------------------

const slugify = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'story';

/** A slug nobody else uses; keeps the existing one when editing the same article. */
async function uniqueSlug(title: string, ignoreId?: string) {
  const base = slugify(title);
  let slug = base;
  for (let n = 2; ; n += 1) {
    const clash = await prisma.article.findUnique({ where: { slug }, select: { id: true } });
    if (!clash || clash.id === ignoreId) return slug;
    slug = `${base}-${n}`;
  }
}

const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (typeof v === 'string' && v.trim() ? v.trim() : null));

const articleSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  summary: z.string().trim().min(1, 'Summary is required').max(400, 'Summary must be 400 characters or fewer'),
  content: z.string().min(1, 'The story text is required').max(200000),
  coverImageUrl: optionalText(1000),
  category: optionalText(60),
  author: optionalText(100),
  isPublished: z.boolean().optional(),
});

const LIST_SELECT = {
  id: true,
  title: true,
  slug: true,
  summary: true,
  coverImageUrl: true,
  category: true,
  author: true,
  isPublished: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

const queryText = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

// ---- public ------------------------------------------------------------------

// GET /api/articles — published stories, newest first (no body)
router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginationParams(req.query as any);
  const category = queryText(req.query.category);
  const search = queryText(req.query.search);

  const where: any = { isPublished: true };
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { summary: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [data, total, cats] = await Promise.all([
    prisma.article.findMany({ where, select: LIST_SELECT, orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }], skip, take: limit }),
    prisma.article.count({ where }),
    prisma.article.findMany({ where: { isPublished: true, category: { not: null } }, select: { category: true }, distinct: ['category'] }),
  ]);

  res.json({
    success: true,
    data,
    categories: cats.map((c) => c.category as string).sort((a, b) => a.localeCompare(b)),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}));

// ---- admin (declared before /:slug so "admin" is never read as a slug) ------------

// GET /api/articles/admin/list — everything, drafts included
router.get('/admin/list', authenticate, asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginationParams(req.query as any);
  const search = queryText(req.query.search);
  const status = queryText(req.query.status);

  const where: any = {};
  if (status === 'published') where.isPublished = true;
  if (status === 'draft') where.isPublished = false;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { category: { contains: search, mode: 'insensitive' } },
      { author: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.article.findMany({ where, select: LIST_SELECT, orderBy: { updatedAt: 'desc' }, skip, take: limit }),
    prisma.article.count({ where }),
  ]);

  res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
}));

// GET /api/articles/admin/:id — one article with its body, for the editor
router.get('/admin/:id', authenticate, asyncHandler(async (req, res) => {
  const article = await prisma.article.findUnique({ where: { id: req.params.id } });
  if (!article) return res.status(404).json({ success: false, error: 'Story not found' });
  res.json({ success: true, data: article });
}));

// POST /api/articles — create
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const parsed = articleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: parsed.error.errors[0]?.message ?? 'Invalid story' });
  }
  const d = parsed.data;
  const article = await prisma.article.create({
    data: {
      title: d.title,
      slug: await uniqueSlug(d.title),
      summary: d.summary,
      content: d.content,
      coverImageUrl: d.coverImageUrl,
      category: d.category,
      author: d.author,
      isPublished: Boolean(d.isPublished),
      publishedAt: d.isPublished ? new Date() : null,
    },
  });

  if (req.admin) {
    await prisma.activityLog.create({
      data: { adminId: req.admin.id, action: 'CREATE', entityType: 'article', entityId: article.id, metadata: JSON.stringify({ title: article.title }) },
    });
  }
  res.status(201).json({ success: true, data: article });
}));

// PUT /api/articles/:id — update (any subset of fields)
router.put('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const existing = await prisma.article.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, error: 'Story not found' });

  const parsed = articleSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: parsed.error.errors[0]?.message ?? 'Invalid story' });
  }
  const d = parsed.data;
  const body = req.body as Record<string, unknown>;

  const data: Record<string, unknown> = {};
  if (d.title !== undefined) data.title = d.title; // the web address (slug) stays the same so shared links keep working
  if (d.summary !== undefined) data.summary = d.summary;
  if (d.content !== undefined) data.content = d.content;
  if ('coverImageUrl' in body) data.coverImageUrl = d.coverImageUrl ?? null;
  if ('category' in body) data.category = d.category ?? null;
  if ('author' in body) data.author = d.author ?? null;
  if (d.isPublished !== undefined) {
    data.isPublished = d.isPublished;
    if (d.isPublished && !existing.publishedAt) data.publishedAt = new Date();
  }

  const article = await prisma.article.update({ where: { id: existing.id }, data });

  if (req.admin) {
    await prisma.activityLog.create({
      data: { adminId: req.admin.id, action: 'UPDATE', entityType: 'article', entityId: article.id, metadata: JSON.stringify({ title: article.title, isPublished: article.isPublished }) },
    });
  }
  res.json({ success: true, data: article });
}));

// DELETE /api/articles/:id
router.delete('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const existing = await prisma.article.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, error: 'Story not found' });
  await prisma.article.delete({ where: { id: existing.id } });

  if (req.admin) {
    await prisma.activityLog.create({
      data: { adminId: req.admin.id, action: 'DELETE', entityType: 'article', entityId: existing.id, metadata: JSON.stringify({ title: existing.title }) },
    });
  }
  res.json({ success: true, message: 'Story deleted' });
}));

// ---- public (single story) -----------------------------------------------------

// GET /api/articles/:slug — a published story with its body
router.get('/:slug', asyncHandler(async (req, res) => {
  const article = await prisma.article.findFirst({ where: { slug: req.params.slug, isPublished: true } });
  if (!article) return res.status(404).json({ success: false, error: 'Story not found' });
  res.json({ success: true, data: article });
}));

export { router as articleRoutes };
