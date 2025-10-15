# ✅ FINAL FIX: Company Admin Job Posting

## Issues Fixed

### 1. Missing companyId in Job Posting Form ✅
**Problem:** The post-job form wasn't sending `companyId`, causing "Forbidden resource" error

**Solution:**
- Added company dropdown to post-job form
- Auto-selects company for COMPANY_ADMIN users
- Shows company name (read-only) for COMPANY_ADMIN
- Allows HR/Advisors to select from dropdown

### 2. Wrong Dashboard Redirect ✅
**Problem:** "Back to Dashboard" button redirected to `/hr/dashboard`, causing logout for COMPANY_ADMIN

**Solution:**
- Dynamic redirect based on user role
- COMPANY_ADMIN → `/company/dashboard`
- HR → `/hr/dashboard`

### 3. Auto-logout Issue ✅
**Problem:** Clicking "Back to Dashboard" logged out COMPANY_ADMIN users

**Root Cause:** Redirecting to wrong dashboard that tried to fetch candidate profile

**Solution:** Fixed redirect logic in post-job page

---

## What's Been Fixed

### Files Modified:
1. **`backend/src/auth/auth.service.ts`** ✅
   - Auto-creates Company profile on COMPANY_ADMIN registration

2. **`backend/src/jobs/jobs.service.ts`** ✅
   - Added COMPANY_ADMIN support
   - Added debug logging
   - Better error messages

3. **`pages/hr/post-job.tsx`** ✅
   - Added company dropdown
   - Auto-selects company for COMPANY_ADMIN
   - Dynamic dashboard redirect
   - Includes companyId in form submission

---

## How It Works Now

### For COMPANY_ADMIN Users:

1. **Registration:**
   - Register as "Employer/Company"
   - Company profile auto-created
   - Company name: "[Your Name]'s Company"

2. **Post Job:**
   - Go to post job page
   - Company is pre-selected (your company)
   - Fill in job details
   - Submit
   - ✅ Job posts successfully!

3. **Navigation:**
   - "Back to Dashboard" → `/company/dashboard`
   - No more auto-logout

### For HR Users:

1. **Post Job:**
   - Go to post job page
   - Select company from dropdown
   - Fill in job details
   - Submit

2. **Navigation:**
   - "Back to Dashboard" → `/hr/dashboard`

---

## Testing Steps

### 1. Restart Backend
```powershell
cd backend
npm run start:dev
```

### 2. Delete Old User (if exists)
- Go to Admin Dashboard
- Delete your COMPANY_ADMIN user
- This ensures clean start

### 3. Register New User
- Go to: http://localhost:3000/register
- Fill in details
- Select "Employer/Company" role
- Submit

### 4. Verify Company Created
Check backend logs - you should see your company created

### 5. Post a Job
- Login as your COMPANY_ADMIN user
- Go to post job page
- You'll see your company name (pre-selected)
- Fill in job details:
  - Title
  - Description
  - Location
  - Salary
  - Experience
  - Type
  - Skills
  - Benefits
- Click "Post Job"
- ✅ Should succeed!

### 6. Verify Job Posted
- Go to `/jobs` page
- Your job should appear
- Click to view details

---

## Expected Behavior

### Company Dropdown:
- **COMPANY_ADMIN:** Shows company name (read-only), cannot change
- **HR:** Dropdown to select company
- **CAREER_ADVISOR:** Dropdown to select any company

### Form Submission:
- Includes `companyId` in request
- Backend validates:
  - COMPANY_ADMIN can only post for their company
  - HR can only post for their assigned company
  - CAREER_ADVISOR can post for any company

### Navigation:
- **COMPANY_ADMIN:** Redirects to `/company/dashboard`
- **HR:** Redirects to `/hr/dashboard`
- **No more auto-logout!**

---

## Troubleshooting

### If Still Getting "Forbidden":

1. **Check Backend Logs:**
```
Company Admin Debug: {
  userId: '...',
  companyId: '...',
  requestedCompanyId: '...',
  match: true/false
}
```

2. **If match is false:**
   - Company wasn't created properly
   - Run: `psql -U postgres -d joblomo -f FIX_COMPANY_ADMIN.sql`

3. **If "Company profile not found":**
   - Company wasn't created during registration
   - Delete user and re-register
   - OR run SQL to create company manually

### If Auto-logout Still Happens:

1. **Clear browser cache**
2. **Restart frontend:**
```powershell
npm run dev
```

3. **Check which dashboard you're on:**
   - COMPANY_ADMIN should be on `/company/dashboard`
   - Not `/candidate/dashboard` or `/hr/dashboard`

---

## Summary

✅ **Registration:** Auto-creates Company profile
✅ **Post Job:** Includes companyId, pre-selects company
✅ **Navigation:** Redirects to correct dashboard
✅ **No Logout:** Fixed redirect logic

**Everything should work now!** 🎉

---

## Quick Test

1. Delete old COMPANY_ADMIN user
2. Register new COMPANY_ADMIN user
3. Restart backend
4. Try posting a job
5. Should work! ✅

**Let me know if you still have issues!**
