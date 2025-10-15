# 🔍 Troubleshooting: Company Admin Job Posting

## Quick Diagnosis

### Step 1: Check if Company Profile Exists

Run this SQL command:
```powershell
psql -U postgres -d joblomo -f CHECK_USER_COMPANY.sql
```

Or manually:
```sql
SELECT 
  u.id as user_id,
  u.name,
  u.email,
  u.role,
  c.id as company_id,
  c.name as company_name
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.role = 'COMPANY_ADMIN';
```

**Expected Result:**
- ✅ `company_id` should NOT be NULL
- ✅ `company_name` should show "[Your Name]'s Company"

**If company_id is NULL:**
- ❌ Company profile was NOT created
- 🔧 **Solution:** Run Option A below

---

## Solutions

### Option A: Create Company Profile Manually (If Missing)

```sql
-- Replace YOUR_USER_ID with your actual user ID from the query above
INSERT INTO "Company" (id, "userId", name, description, industry, size, website, location, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'YOUR_USER_ID',  -- Replace this!
  'My Company',
  'Company description',
  'Technology',
  '1-10',
  '',
  'Location',
  NOW(),
  NOW()
);
```

### Option B: Check Backend Logs

1. **Restart backend with logs:**
```powershell
cd backend
npm run start:dev
```

2. **Try posting a job again**

3. **Check the console output** - You'll see:
```
Company Admin Debug: {
  userId: '...',
  companyId: '...',
  requestedCompanyId: '...',
  match: true/false
}
```

4. **If match is false:**
   - The companyId you're sending doesn't match your company
   - You need to select the correct company in the form

---

## Common Issues & Fixes

### Issue 1: "Company profile not found"
**Cause:** No Company record exists for your user

**Fix:**
```sql
-- Create company profile
INSERT INTO "Company" (id, "userId", name, description, industry, size, website, location, "createdAt", "updatedAt")
SELECT 
  gen_random_uuid(),
  u.id,
  u.name || '''s Company',
  'Company description',
  'Technology',
  '1-10',
  '',
  'Location',
  NOW(),
  NOW()
FROM "User" u
WHERE u.role = 'COMPANY_ADMIN'
  AND NOT EXISTS (SELECT 1 FROM "Company" c WHERE c."userId" = u.id);
```

### Issue 2: "Cannot post job for another company"
**Cause:** The companyId in the form doesn't match your company's ID

**Fix:**
1. Get your company ID:
```sql
SELECT c.id, c.name 
FROM "Company" c 
JOIN "User" u ON c."userId" = u.id 
WHERE u.email = 'your@email.com';
```

2. When posting a job, make sure you select YOUR company from the dropdown

### Issue 3: Backend not updated
**Cause:** Backend still running old code

**Fix:**
```powershell
# Stop backend (Ctrl+C)
cd backend
npm run start:dev
```

---

## Step-by-Step Fix (Complete)

### 1. Verify Backend is Updated
```powershell
cd backend
npm run start:dev
```

### 2. Check Company Profile
```powershell
psql -U postgres -d joblomo
```

```sql
SELECT u.email, u.role, c.id as company_id, c.name as company_name
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.email = 'your@email.com';
```

### 3. If company_id is NULL, Create It
```sql
INSERT INTO "Company" (id, "userId", name, description, industry, size, website, location, "createdAt", "updatedAt")
SELECT 
  gen_random_uuid(),
  u.id,
  'My Company Name',
  'Company description',
  'Technology',
  '1-10',
  'https://example.com',
  'Your Location',
  NOW(),
  NOW()
FROM "User" u
WHERE u.email = 'your@email.com';
```

### 4. Get Your Company ID
```sql
SELECT c.id, c.name 
FROM "Company" c 
JOIN "User" u ON c."userId" = u.id 
WHERE u.email = 'your@email.com';
```

**Copy this ID!** You'll need it.

### 5. Post Job with Correct Company ID
- Go to post job form
- Select YOUR company from dropdown
- The dropdown should show your company name
- Submit the form

---

## Alternative: Fresh Start

If nothing works, do a complete reset:

### 1. Delete Your User
```sql
DELETE FROM "User" WHERE email = 'your@email.com';
```

### 2. Restart Backend
```powershell
cd backend
npm run start:dev
```

### 3. Register Again
- Go to http://localhost:3000/register
- Fill in details
- Select "Employer/Company" role
- Submit

### 4. Verify Company Created
```sql
SELECT u.email, c.id, c.name 
FROM "User" u 
JOIN "Company" c ON c."userId" = u.id 
WHERE u.email = 'your@email.com';
```

Should show your company!

### 5. Try Posting Job
Should work now!

---

## Need More Help?

**Share these details:**
1. Output of CHECK_USER_COMPANY.sql
2. Backend console logs when you try to post
3. The exact error message you see

---

## Quick Test

After fixing, test with this:
1. Login as your COMPANY_ADMIN user
2. Go to post job page
3. Fill in job details
4. Select YOUR company from dropdown
5. Click "Post Job"
6. Should succeed! ✅

---

**Let me know what you see when you run CHECK_USER_COMPANY.sql!**
