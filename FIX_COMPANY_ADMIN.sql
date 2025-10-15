-- Fix existing COMPANY_ADMIN users by creating their Company profiles
-- Run this to fix your current user

BEGIN;

-- Create Company profiles for COMPANY_ADMIN users who don't have one
INSERT INTO "Company" (id, "userId", name, description, industry, size, website, location, "createdAt", "updatedAt")
SELECT 
  gen_random_uuid(),
  u.id,
  u.name || '''s Company',
  'Company description to be updated',
  'Technology',
  '1-10',
  '',
  'Location to be updated',
  NOW(),
  NOW()
FROM "User" u
WHERE u.role = 'COMPANY_ADMIN'
  AND NOT EXISTS (
    SELECT 1 FROM "Company" c WHERE c."userId" = u.id
  );

COMMIT;

-- Verify: Show all COMPANY_ADMIN users with their companies
SELECT 
  u.id as user_id,
  u.name as user_name,
  u.email,
  u.role,
  c.id as company_id,
  c.name as company_name
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.role = 'COMPANY_ADMIN';
