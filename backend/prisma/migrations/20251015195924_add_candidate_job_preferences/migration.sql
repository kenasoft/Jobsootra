-- AlterTable
ALTER TABLE "Candidate" ADD COLUMN     "currentCTC" DOUBLE PRECISION,
ADD COLUMN     "currentLocation" TEXT,
ADD COLUMN     "employmentStatus" TEXT,
ADD COLUMN     "expectedCTC" DOUBLE PRECISION,
ADD COLUMN     "lastActiveAt" TIMESTAMP(3),
ADD COLUMN     "preferredLocation" TEXT,
ADD COLUMN     "willingToRelocate" TEXT,
ADD COLUMN     "workMode" TEXT;

-- CreateIndex
CREATE INDEX "Candidate_currentLocation_idx" ON "Candidate"("currentLocation");

-- CreateIndex
CREATE INDEX "Candidate_expectedCTC_idx" ON "Candidate"("expectedCTC");

-- CreateIndex
CREATE INDEX "Candidate_employmentStatus_idx" ON "Candidate"("employmentStatus");

-- CreateIndex
CREATE INDEX "Candidate_lastActiveAt_idx" ON "Candidate"("lastActiveAt");
