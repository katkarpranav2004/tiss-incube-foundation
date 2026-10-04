-- Fields needed to render a certificate from data (additive and nullable, safe on existing rows).
ALTER TABLE "certificates" ADD COLUMN "enrollmentNumber" TEXT;
ALTER TABLE "certificates" ADD COLUMN "certificateNumber" TEXT;
ALTER TABLE "certificates" ADD COLUMN "candidateNameHindi" TEXT;
ALTER TABLE "certificates" ADD COLUMN "batch" TEXT;
ALTER TABLE "certificates" ADD COLUMN "grade" TEXT;
ALTER TABLE "certificates" ADD COLUMN "duration" TEXT;
ALTER TABLE "certificates" ADD COLUMN "photoUrl" TEXT;
CREATE UNIQUE INDEX "certificates_enrollmentNumber_key" ON "certificates"("enrollmentNumber");
