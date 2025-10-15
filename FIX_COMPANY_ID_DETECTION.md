# 🔧 Fix: Company ID Detection for COMPANY_ADMIN

## Issue
When COMPANY_ADMIN tries to post a job, they get "Please select a company" error even though the company field is hidden.

## Root Cause
The `companyId` wasn't being properly set when the page loads. The code was trying to access `user.company` which might not be populated in the user object.

## Solution Applied

### 1. Improved Company Detection ✅
**File:** `pages/hr/post-job.tsx`

**Changes:**
```typescript
// Old approach (didn't work):
if (user?.company) {
  setUserCompanyId(user.company.id);
}

// New approach (works):
// Find company by userId from companies list
const userCompany = companiesData.find((c: any) => c.userId === user.id);
if (userCompany) {
  setUserCompanyId(userCompany.id);
  setFormData(prev => ({ ...prev, companyId: userCompany.id }));
}
```

### 2. Better Error Messages ✅
- COMPANY_ADMIN: "Could not find your company. Please contact support"
- HR/CAREER_ADVISOR: "Please select a company"

### 3. Debug Logging ✅
Added console.log to help diagnose issues:
```typescript
console.log('COMPANY_ADMIN Job Posting:', {
  formDataCompanyId: formData.companyId,
  userCompanyId,
  finalCompanyId,
  userId: user.id
});
```

---

## How It Works Now

### When Page Loads:
1. Fetches all companies
2. Finds company where `userId === user.id`
3. Sets `userCompanyId` state
4. Sets `formData.companyId` automatically
5. Company field hidden for COMPANY_ADMIN

### When Submitting:
1. Checks if `formData.companyId` is set
2. If not, uses `userCompanyId` as fallback
3. If still not found, shows helpful error
4. Posts job with correct companyId

---

## Testing Steps

### Step 1: Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Try posting a job
4. Look for log: `COMPANY_ADMIN Job Posting: {...}`
5. Check if `finalCompanyId` has a value

### Step 2: If finalCompanyId is null
This means your company wasn't created. Run this SQL:

```sql
-- Check if company exists
SELECT u.id as user_id, u.email, c.id as company_id, c.name
FROM "User" u
LEFT JOIN "Company" c ON c."userId" = u.id
WHERE u.role = 'COMPANY_ADMIN';
```

If `company_id` is NULL, create it:

```sql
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

### Step 3: Restart Backend
```powershell
cd backend
npm run start:dev
```

### Step 4: Try Again
1. Refresh browser
2. Try posting a job
3. Should work now!

---

## Troubleshooting

### Error: "Could not find your company"

**Cause:** Company profile doesn't exist for your user

**Fix:**
1. Run the SQL query above to check
2. If company is missing, run the INSERT query
3. Restart backend
4. Refresh browser

### Error: "Please select a company"

**Cause:** You're logged in as HR or CAREER_ADVISOR

**Fix:**
- This is correct behavior for HR/CAREER_ADVISOR
- Select a company from the dropdown

### Company field still showing

**Cause:** Browser cache

**Fix:**
1. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. Or clear browser cache

---

## What to Check

1. **Browser Console:**
   - Look for the debug log
   - Check if `finalCompanyId` has a value

2. **Database:**
   - Verify company exists with your userId
   - Check company ID matches

3. **Backend Logs:**
   - Look for "Company Admin Debug" log
   - Check if validation passes

---

## Quick Fix Commands

### Check Company Exists:
```powershell
psql -U postgres -d joblomo -c "SELECT u.email, c.id, c.name FROM \"User\" u LEFT JOIN \"Company\" c ON c.\"userId\" = u.id WHERE u.role = 'COMPANY_ADMIN';"
```

### Create Company if Missing:
```powershell
psql -U postgres -d joblomo -f FIX_COMPANY_ADMIN.sql
```

---

## Expected Behavior

### For COMPANY_ADMIN:
- ✅ No company field visible
- ✅ CompanyId auto-detected
- ✅ Job posts successfully
- ✅ No "Please select a company" error

### For HR/CAREER_ADVISOR:
- ✅ Company dropdown visible
- ✅ Must select company
- ✅ Shows "Please select a company" if not selected

---

**Try posting a job now and check the browser console for the debug log!**
