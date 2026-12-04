import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { certificateCreateSchema } from '../validators/schemas';
import { asyncHandler } from '../middleware/errorHandler';
import { paginationParams } from '../utils/helpers';
import { putFile } from '../lib/storage';
import { uploadCertificate } from '../middleware/upload';

const router = Router();

// Rate limit public verification
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, error: 'Too many verification attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const PUBLIC_FIELDS = {
  caieNumber: true,
  enrollmentNumber: true,
  certificateNumber: true,
  candidateName: true,
  candidateNameHindi: true,
  courseName: true,
  issueDate: true,
  batch: true,
  grade: true,
  duration: true,
  photoUrl: true,
  certificateFileUrl: true,
  certificateFileType: true,
} as const;

// GET /api/certificates/verify/:identifier — Public: look a certificate up by CAIE number OR enrollment number
router.get('/verify/:identifier', verifyLimiter, asyncHandler(async (req, res) => {
  // Normalise: trim, upper-case, collapse spaces and strip a pasted "No:" style prefix
  const identifier = req.params.identifier.trim().toUpperCase().replace(/\s+/g, '');

  // CAIE numbers are CAIE-XXXX-XXXX; enrollment numbers are letters, digits, "/", "-" or "_"
  if (!/^[A-Z0-9][A-Z0-9/_-]{2,39}$/.test(identifier)) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid CAIE number (CAIE-XXXX-XXXX) or enrollment number.',
    });
  }

  const certificate = await prisma.certificate.findFirst({
    where: { OR: [{ caieNumber: identifier }, { enrollmentNumber: identifier }] },
    select: PUBLIC_FIELDS,
  });

  if (!certificate) {
    return res.status(404).json({
      success: false,
      error: 'Certificate not found. Please check the CAIE number or enrollment number and try again.',
    });
  }

  res.json({
    success: true,
    data: {
      verified: true,
      certificate,
    },
  });
}));

// GET /api/certificates — Admin: list all certificates
router.get('/', authenticate, asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginationParams(req.query as any);
  const { search } = req.query;

  const where: any = {};
  if (search && typeof search === 'string') {
    where.OR = [
      { caieNumber: { contains: search } },
      { enrollmentNumber: { contains: search } },
      { candidateName: { contains: search } },
      { courseName: { contains: search } },
    ];
  }

  const [certificates, total] = await Promise.all([
    prisma.certificate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.certificate.count({ where }),
  ]);

  res.json({
    success: true,
    data: certificates,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}));

// POST /api/certificates — Admin: upload certificate
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  uploadCertificate(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }

    try {
      const { caieNumber, candidateName, courseName, issueDate } = req.body;
      const clean = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
      const enrollmentNumber = clean(req.body.enrollmentNumber)?.toUpperCase().replace(/\s+/g, '');

      // Validate required fields
      const validation = certificateCreateSchema.safeParse({
        caieNumber,
        candidateName,
        courseName,
        issueDate,
        enrollmentNumber,
        certificateNumber: clean(req.body.certificateNumber),
        candidateNameHindi: clean(req.body.candidateNameHindi),
        batch: clean(req.body.batch),
        grade: clean(req.body.grade),
        duration: clean(req.body.duration),
      });

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }

      // Check duplicate CAIE
      const existing = await prisma.certificate.findUnique({
        where: { caieNumber: caieNumber.trim().toUpperCase() },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'A certificate with this CAIE number already exists.',
        });
      }

      if (enrollmentNumber) {
        const clash = await prisma.certificate.findUnique({ where: { enrollmentNumber } });
        if (clash) {
          return res.status(409).json({ success: false, error: 'A certificate with this enrollment number already exists.' });
        }
      }

      const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
      const file = files.file?.[0];
      const photo = files.photo?.[0];
      const certificateFileUrl = file ? await putFile(file.buffer, file.originalname, file.mimetype) : '';
      const certificateFileType = file ? file.mimetype : null;
      const photoUrl = photo ? await putFile(photo.buffer, photo.originalname, photo.mimetype) : null;

      const certificate = await prisma.certificate.create({
        data: {
          caieNumber: caieNumber.trim().toUpperCase(),
          candidateName: candidateName.trim(),
          courseName: courseName.trim(),
          issueDate: new Date(issueDate),
          certificateFileUrl,
          certificateFileType,
          enrollmentNumber: enrollmentNumber ?? null,
          certificateNumber: clean(req.body.certificateNumber) ?? null,
          candidateNameHindi: clean(req.body.candidateNameHindi) ?? null,
          batch: clean(req.body.batch) ?? null,
          grade: clean(req.body.grade) ?? null,
          duration: clean(req.body.duration) ?? null,
          photoUrl,
        },
      });

      if (req.admin) {
        await prisma.activityLog.create({
          data: {
            adminId: req.admin.id,
            action: 'CREATE',
            entityType: 'certificate',
            entityId: certificate.id,
            metadata: JSON.stringify({ caieNumber: certificate.caieNumber, candidateName: certificate.candidateName }),
          },
        });
      }

      res.status(201).json({ success: true, data: certificate });
    } catch (error: any) {
      res.status(500).json({ success: false, error: 'Failed to create certificate' });
    }
  });
}));

// PUT /api/certificates/:id — Admin: update certificate
router.put('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params;

  const existing = await prisma.certificate.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Certificate not found' });
  }

  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  const data: any = {};
  const candidateName = str(req.body.candidateName);
  const courseName = str(req.body.courseName);
  const issueDate = str(req.body.issueDate);
  if (candidateName) {
    if (candidateName.length > 200) return res.status(400).json({ success: false, error: 'Candidate name is too long.' });
    data.candidateName = candidateName;
  }
  if (courseName) {
    if (courseName.length > 200) return res.status(400).json({ success: false, error: 'Course name is too long.' });
    data.courseName = courseName;
  }
  if (issueDate) {
    const parsed = new Date(issueDate);
    if (Number.isNaN(parsed.getTime())) return res.status(400).json({ success: false, error: 'Invalid issue date.' });
    data.issueDate = parsed;
  }
  for (const key of ['certificateNumber', 'candidateNameHindi', 'batch', 'grade', 'duration'] as const) {
    if (typeof req.body[key] === 'string') data[key] = req.body[key].trim() || null;
  }
  if (typeof req.body.enrollmentNumber === 'string') {
    const enrollment = req.body.enrollmentNumber.trim().toUpperCase().replace(/\s+/g, '');
    if (enrollment) {
      const clash = await prisma.certificate.findUnique({ where: { enrollmentNumber: enrollment } });
      if (clash && clash.id !== id) {
        return res.status(409).json({ success: false, error: 'A certificate with this enrollment number already exists.' });
      }
    }
    data.enrollmentNumber = enrollment || null;
  }

  const certificate = await prisma.certificate.update({ where: { id }, data });

  if (req.admin) {
    await prisma.activityLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPDATE',
        entityType: 'certificate',
        entityId: certificate.id,
        // Keep the full record as it was before the edit, so any change can be traced and undone.
        metadata: JSON.stringify({ caieNumber: certificate.caieNumber, before: existing, changed: Object.keys(data) }),
      },
    });
  }

  res.json({ success: true, data: certificate });
}));

// DELETE /api/certificates/:id — Admin: delete certificate
router.delete('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params;

  const existing = await prisma.certificate.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Certificate not found' });
  }

  // The backup copy and the delete happen together: if the copy can't be saved, nothing is deleted.
  await prisma.$transaction([
    prisma.activityLog.create({
      data: {
        adminId: req.admin!.id,
        action: 'DELETE',
        entityType: 'certificate',
        entityId: id,
        metadata: JSON.stringify({ caieNumber: existing.caieNumber, deleted: existing }),
      },
    }),
    prisma.certificate.delete({ where: { id } }),
  ]);

  res.json({ success: true, message: 'Certificate deleted successfully' });
}));

export { router as certificateRoutes };
