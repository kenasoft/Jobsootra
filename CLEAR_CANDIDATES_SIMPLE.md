# 🗑️ Clear Candidates from Database

## Option 1: Using Prisma Studio (Recommended - Easiest)

### Steps:
1. **Open Prisma Studio:**
```powershell
cd backend
npm run prisma:studio
```

2. **Open in browser:** http://localhost:5555

3. **Delete Candidates:**
   - Click on **"User"** table
   - Find users with `role = "CANDIDATE"`
   - Select them and click **Delete**
   - Confirm deletion

4. **Done!** All candidates and their related data will be automatically deleted (applications, saved jobs, etc.)

---

## Option 2: Using PowerShell Script

### Run the script:
```powershell
.\CLEAR_CANDIDATES.ps1
```

This will:
- Delete all saved jobs for candidates
- Delete all applications for candidates
- Delete all candidate profiles
- Delete all users with CANDIDATE role

---

## Option 3: Using SQL Directly

### Connect to PostgreSQL:
```powershell
psql -U postgres -d joblomo
```

### Run these commands:
```sql
-- Delete all candidates and related data
BEGIN;

-- Delete saved jobs for candidates
DELETE FROM "SavedJob" WHERE "candidateId" IN (
  SELECT id FROM "Candidate"
);

-- Delete applications for candidates
DELETE FROM "Application" WHERE "candidateId" IN (
  SELECT id FROM "Candidate"
);

-- Delete candidate profiles
DELETE FROM "Candidate";

-- Delete users with CANDIDATE role
DELETE FROM "User" WHERE role = 'CANDIDATE';

COMMIT;

-- Verify deletion
SELECT role, COUNT(*) as count FROM "User" GROUP BY role;
```

---

## Option 4: Reset Entire Database (Nuclear Option)

⚠️ **WARNING: This will delete ALL data!**

```powershell
cd backend
npx prisma migrate reset
```

Then recreate test data:
```powershell
cd ..
.\CREATE_TEST_JOBS.ps1
.\CREATE_ADMIN.ps1
```

---

## What Gets Deleted

When you delete candidates:
- ✅ Candidate user accounts
- ✅ Candidate profiles
- ✅ Job applications
- ✅ Saved jobs
- ✅ All related data

**Other data is preserved:**
- ✅ Companies
- ✅ Jobs
- ✅ HR users
- ✅ Admin users
- ✅ Career advisors

---

## After Clearing

You can now:
1. Register new candidates at: http://localhost:3000/register
2. Select "Candidate" role
3. Complete profile
4. Apply to jobs

---

## Recommended: Use Prisma Studio

**Why?**
- ✅ Visual interface
- ✅ Easy to use
- ✅ Safe (you can see what you're deleting)
- ✅ No SQL knowledge needed
- ✅ Automatic cascade deletion

**How:**
```powershell
cd backend
npm run prisma:studio
```

Then go to http://localhost:5555 and delete candidates from the User table.

---

**Ready to clear candidates? Use Prisma Studio - it's the easiest way!** 🚀
