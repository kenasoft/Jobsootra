-- Check if your COMPANY_ADMIN user has a Company profile
-- Run this to debug the issue

-- Show all COMPANY_ADMIN users and their companies
SELECT 
  u.id as user_id,
  u.name as user_name,
  u.email,
  u.role,
  u."isActive",
  c.id as company_id,
  c.name as company_name,
  c."userId" as company_user_id
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.role = 'COMPANY_ADMIN'
ORDER BY u."createdAt" DESC;

-- If company_id is NULL, that's the problem!
-- If company_id exists, copy it - you'll need it for posting jobs
