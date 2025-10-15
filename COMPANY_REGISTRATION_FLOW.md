# 📋 Company Registration Flow & Troubleshooting

## How Company Registration Works

### Registration Flow:

1. **User Registers as "Employer/Company"**
   - Goes to `/register`
   - Fills in: Name, Email, Password
   - Selects role: "Employer/Company" (COMPANY_ADMIN)
   - Clicks "Register"

2. **Backend Creates Two Records:**
   - **User Record** (in `User` table)
     - email, password, name, role: COMPANY_ADMIN
   - **Company Record** (in `Company` table)
     - userId: (linked to user)
     - name: "[Your Name]'s Company"
     - description: "Company description to be updated"
     - industry: "Technology"
     - size: "1-10"
     - website: ""
     - location: "Location to be updated"

3. **User is Logged In Automatically**
   - JWT token generated
   - Redirected to dashboard

---

## Current Issue: "Company Not Found"

### Why This Happens:

The company profile page looks for a company where `userId === user.id`, but:
1. Company might not have been created during registration
2. Company might exist but with different userId
3. Database connection issue

---

## Diagnosis Steps

### Step 1: Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Navigate to `/company/profile`
4. Look for these logs:

```
Fetching company for user: [your-user-id]
All companies: [array of companies]
Found company: [your company object or undefined]
```

### Step 2: Check What You See

**If you see:**
```
Found company: undefined
```
**Problem:** Company doesn't exist for your userId

**If you see:**
```
Found company: { id: "...", name: "...", userId: "..." }
```
**Problem:** Company exists but something else is wrong

---

## Solutions

### Solution 1: Check Database (Recommended)

Run this SQL to check if company exists:

```powershell
psql -U postgres -d joblomo
```

```sql
-- Check your user and company
SELECT 
  u.id as user_id,
  u.email,
  u.name,
  u.role,
  c.id as company_id,
  c.name as company_name,
  c."userId" as company_user_id
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.role = 'COMPANY_ADMIN'
ORDER BY u."createdAt" DESC;
```

**Expected Result:**
- `company_id` should NOT be NULL
- `company_user_id` should match `user_id`

**If company_id is NULL:**
Your company wasn't created. Go to Solution 2.

---

### Solution 2: Create Company Manually

If company doesn't exist, create it:

```sql
-- Replace 'your@email.com' with your actual email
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
WHERE u.email = 'your@email.com'
  AND u.role = 'COMPANY_ADMIN'
  AND NOT EXISTS (SELECT 1 FROM "Company" c WHERE c."userId" = u.id);
```

**Verify it worked:**
```sql
SELECT c.id, c.name, c."userId"
FROM "Company" c
JOIN "User" u ON c."userId" = u.id
WHERE u.email = 'your@email.com';
```

---

### Solution 3: Delete & Re-register (Clean Slate)

1. **Delete your user from Admin Dashboard**
   - Login as Super Admin
   - Go to Admin Dashboard
   - Delete your COMPANY_ADMIN user

2. **Restart Backend** (Important!)
```powershell
cd backend
npm run start:dev
```

3. **Register Again**
   - Go to `/register`
   - Fill in details
   - Select "Employer/Company"
   - Submit

4. **Verify Company Created**
   - Check browser console
   - Should see company in logs

---

## Testing After Fix

### Test 1: Company Profile Page

1. Login as COMPANY_ADMIN
2. Go to `/company/profile`
3. Check browser console
4. Should see:
```
Fetching company for user: [your-id]
Found company: { id: "...", name: "..." }
```

5. Edit company details
6. Click "Save Changes"
7. Should see: "Company profile updated successfully!"

### Test 2: Post Job

1. Go to post job page
2. No company field should show
3. Fill in job details
4. Submit
5. Should post successfully

---

## Common Issues & Fixes

### Issue 1: "All companies: []" (Empty Array)

**Cause:** No companies in database at all

**Fix:**
```sql
-- Check if any companies exist
SELECT COUNT(*) FROM "Company";

-- If 0, create one for your user
INSERT INTO "Company" (id, "userId", name, description, industry, size, website, location, "createdAt", "updatedAt")
SELECT 
  gen_random_uuid(),
  u.id,
  'My Company',
  'Description',
  'Technology',
  '1-10',
  '',
  'Location',
  NOW(),
  NOW()
FROM "User" u
WHERE u.role = 'COMPANY_ADMIN'
LIMIT 1;
```

### Issue 2: "Found company: undefined" but companies exist

**Cause:** userId mismatch

**Fix:**
```sql
-- Check userId mismatch
SELECT 
  u.id as user_id,
  u.email,
  c.id as company_id,
  c."userId" as company_user_id,
  (u.id = c."userId") as match
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.role = 'COMPANY_ADMIN';

-- If match is false, update company userId
UPDATE "Company" c
SET "userId" = u.id
FROM "User" u
WHERE u.role = 'COMPANY_ADMIN'
  AND c.name LIKE u.name || '%'
  AND c."userId" != u.id;
```

### Issue 3: Multiple companies for same user

**Cause:** Company created multiple times

**Fix:**
```sql
-- Find duplicates
SELECT "userId", COUNT(*) as count
FROM "Company"
GROUP BY "userId"
HAVING COUNT(*) > 1;

-- Keep only the latest one
DELETE FROM "Company" c1
WHERE EXISTS (
  SELECT 1 FROM "Company" c2
  WHERE c2."userId" = c1."userId"
  AND c2."createdAt" > c1."createdAt"
);
```

---

## Prevention

### For Future Registrations:

1. **Always restart backend before testing registration**
```powershell
cd backend
npm run start:dev
```

2. **Verify company created after registration**
```sql
SELECT u.email, c.name
FROM "User" u
JOIN "Company" c ON c."userId" = u.id
WHERE u.email = 'new@user.com';
```

3. **Check browser console during registration**
   - Should see no errors
   - Company should be created

---

## Quick Fix Script

Save this as `fix-my-company.sql`:

```sql
-- Fix company for current COMPANY_ADMIN user
-- Replace 'your@email.com' with your email

BEGIN;

-- Delete any existing company for this user
DELETE FROM "Company"
WHERE "userId" IN (
  SELECT id FROM "User" WHERE email = 'your@email.com'
);

-- Create new company
INSERT INTO "Company" (id, "userId", name, description, industry, size, website, location, "createdAt", "updatedAt")
SELECT 
  gen_random_uuid(),
  u.id,
  u.name || '''s Company',
  'Company description to be updated',
  'Technology',
  '1-10',
  'https://example.com',
  'Bangalore, India',
  NOW(),
  NOW()
FROM "User" u
WHERE u.email = 'your@email.com';

COMMIT;

-- Verify
SELECT u.email, c.id, c.name
FROM "User" u
JOIN "Company" c ON c."userId" = u.id
WHERE u.email = 'your@email.com';
```

Run it:
```powershell
psql -U postgres -d joblomo -f fix-my-company.sql
```

---

## Summary

### Registration Flow:
1. User registers → User + Company created
2. User logs in → Can access company profile
3. User edits profile → Company updated

### If "Company Not Found":
1. Check browser console
2. Check database with SQL
3. Create company manually if missing
4. Or delete user and re-register

### Always:
- Restart backend before testing
- Check browser console for errors
- Verify in database

---

**Check the browser console now and tell me what you see!**
