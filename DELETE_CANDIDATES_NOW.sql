-- Delete All Candidates from Database
-- Run this in PostgreSQL or Prisma Studio

BEGIN;

-- Step 1: Delete saved jobs for candidates
DELETE FROM "SavedJob" 
WHERE "candidateId" IN (
  SELECT id FROM "Candidate"
);

-- Step 2: Delete applications for candidates
DELETE FROM "Application" 
WHERE "candidateId" IN (
  SELECT id FROM "Candidate"
);

-- Step 3: Delete candidate profiles
DELETE FROM "Candidate";

-- Step 4: Delete users with CANDIDATE role
DELETE FROM "User" 
WHERE role = 'CANDIDATE';

COMMIT;

-- Verify deletion
SELECT 
  role, 
  COUNT(*) as count 
FROM "User" 
GROUP BY role 
ORDER BY role;

-- Should show remaining users (no CANDIDATE role)
