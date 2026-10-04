import multer from 'multer';
import { Request } from 'express';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
];

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE || '10485760', 10); // 10MB default

// Keep files in memory so they can be streamed to Supabase Storage (or written
// to local disk in dev) via lib/storage. No files touch disk during upload.
const storage = multer.memoryStorage();

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1, // one file per request; caps memory use on small dynos
  },
});

export const uploadSingle = upload.single('file');

// Certificates take an optional scanned file plus an optional candidate photo.
const uploadTwo = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE, files: 2 } });
export const uploadCertificate = uploadTwo.fields([
  { name: 'file', maxCount: 1 },
  { name: 'photo', maxCount: 1 },
]);
export const uploadMultiple = upload.array('files', 5);
