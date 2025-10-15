# 🧹 Clean Up Duplicate Users

## Issue
You have duplicate users in the database with the same email addresses.

## Solution

### Option 1: Using Prisma Studio (Recommended)

1. **Open Prisma Studio:**
```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npm run prisma:studio
```

2. **Go to**: http://localhost:5555

3. **Click on "User" table**

4. **Delete duplicate entries:**
   - Find users with duplicate emails
   - Keep only one of each
   - Delete the duplicates

### Option 2: Reset Database (Nuclear Option)

**WARNING: This will delete ALL data!**

```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npx prisma migrate reset
```

Then recreate your test data:
```powershell
cd ..
.\CREATE_TEST_JOBS.ps1
.\CREATE_ADMIN.ps1
```

### Option 3: SQL Query (Advanced)

Connect to PostgreSQL and run:
```sql
-- Find duplicates
SELECT email, COUNT(*) 
FROM "User" 
GROUP BY email 
HAVING COUNT(*) > 1;

-- Delete duplicates (keeps the oldest)
DELETE FROM "User" a
USING "User" b
WHERE a.id > b.id 
AND a.email = b.email;
```

## Prevention

The backend should already prevent duplicates with the unique constraint on email. The duplicates might have occurred during testing.

## Quick Fix

Just delete the duplicate users via Prisma Studio - it's the safest option!
