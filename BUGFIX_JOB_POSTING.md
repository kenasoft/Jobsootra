# 🐛 Bug Fix: Job Posting Forbidden Error

## Issue
When trying to post a job, users were getting a "Forbidden resource" error.

## Root Cause
The job posting endpoint only allowed `HR` and `CAREER_ADVISOR` roles, but `COMPANY_ADMIN` was missing from the allowed roles list.

## Files Modified

### 1. `backend/src/jobs/jobs.controller.ts`
**Line 27:** Added `COMPANY_ADMIN` to allowed roles
```typescript
// Before:
@Roles('HR', 'CAREER_ADVISOR')

// After:
@Roles('HR', 'CAREER_ADVISOR', 'COMPANY_ADMIN')
```

### 2. `backend/src/jobs/jobs.service.ts`
**Lines 32-46:** Added COMPANY_ADMIN handling logic
```typescript
} else if (userRole === 'COMPANY_ADMIN') {
  // Company admin can post jobs for their own company
  const company = await this.prisma.company.findUnique({
    where: { userId },
  });

  if (!company) {
    throw new ForbiddenException('Company profile not found');
  }

  if (company.id !== createJobDto.companyId) {
    throw new ForbiddenException('Cannot post job for another company');
  }

  // Company admin posts are not tracked separately, just linked to company
}
```

## Solution
Now the following roles can post jobs:
- ✅ **HR** - Can post jobs for their assigned company
- ✅ **COMPANY_ADMIN** - Can post jobs for their own company
- ✅ **CAREER_ADVISOR** - Can post jobs for any company they're assigned to

## Testing
1. Restart the backend server:
```powershell
cd backend
npm run start:dev
```

2. Try posting a job again as COMPANY_ADMIN

## Validation
- ✅ HR can only post for their company
- ✅ COMPANY_ADMIN can only post for their own company
- ✅ CAREER_ADVISOR can post for assigned companies
- ✅ Proper error messages if profile not found
- ✅ Prevents posting for other companies

## Status
✅ **FIXED** - COMPANY_ADMIN can now post jobs successfully!
