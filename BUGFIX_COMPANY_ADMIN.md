# 🐛 Bug Fix: Company Admin Cannot Post Jobs

## Issue
When registering as "Employer/Company" (COMPANY_ADMIN role), users get "Forbidden resource" error when trying to post jobs.

## Root Cause
The registration process wasn't creating a Company profile for COMPANY_ADMIN users. The job posting service expects a Company profile to exist and validates that the user can only post jobs for their own company.

## Solution Applied

### 1. Fixed Registration (For New Users) ✅
**File:** `backend/src/auth/auth.service.ts`

Added automatic Company profile creation during registration:
```typescript
else if (user.role === 'COMPANY_ADMIN') {
  // Create a company profile for the company admin
  await this.prisma.company.create({
    data: {
      userId: user.id,
      name: `${name}'s Company`,
      description: 'Company description to be updated',
      industry: 'Technology',
      size: '1-10',
      website: '',
      location: 'Location to be updated',
    },
  });
}
```

### 2. Fix Existing Users (Your Current User) ⚠️

**Option A: Run SQL Script (Recommended)**
```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
psql -U postgres -d joblomo -f FIX_COMPANY_ADMIN.sql
```

**Option B: Manual SQL**
```sql
-- Create Company profile for your user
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
  AND NOT EXISTS (SELECT 1 FROM "Company" c WHERE c."userId" = u.id);
```

**Option C: Re-register**
1. Delete your current COMPANY_ADMIN user from admin dashboard
2. Register again as Employer/Company
3. Company profile will be created automatically

## How to Post Jobs After Fix

1. **Restart Backend:**
```powershell
cd backend
npm run start:dev
```

2. **Login Again:**
   - Your company profile is now created
   - You can post jobs for your company

3. **When Posting a Job:**
   - Select your company from the dropdown
   - The companyId will match your company profile
   - Job will post successfully

## What Gets Created

When you register as COMPANY_ADMIN:
- ✅ User account (role: COMPANY_ADMIN)
- ✅ Company profile (linked to your user)
- ✅ Default company details (you can update later)

## Validation

The job posting service now validates:
- ✅ COMPANY_ADMIN can post jobs
- ✅ Must have a Company profile
- ✅ Can only post for their own company
- ✅ Cannot post for other companies

## Files Modified

1. `backend/src/auth/auth.service.ts` - Added Company profile creation
2. `backend/src/jobs/jobs.controller.ts` - Already has COMPANY_ADMIN role
3. `backend/src/jobs/jobs.service.ts` - Already has COMPANY_ADMIN logic

## Status

✅ **FIXED** - New COMPANY_ADMIN users will work automatically
⚠️ **ACTION NEEDED** - Existing users need to run the SQL script or re-register

---

## Quick Fix for Your Current User

**Easiest way:**
```powershell
# Run this command
psql -U postgres -d joblomo -f FIX_COMPANY_ADMIN.sql
```

Then:
1. Restart backend
2. Refresh your browser
3. Try posting a job again

**It should work now!** 🚀
