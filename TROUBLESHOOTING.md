# Troubleshooting "Failed to Fetch" Error

## Quick Checklist

### 1. Is PostgreSQL Running?
The backend needs PostgreSQL database to be running.

**Check if PostgreSQL is running:**
```powershell
# Check if PostgreSQL service is running
Get-Service -Name postgresql*
```

**Start PostgreSQL if not running:**
```powershell
# Start PostgreSQL service
Start-Service -Name postgresql-x64-14  # Adjust version number
```

### 2. Is the Backend Running?
**Check your backend terminal:**
- You should see: `🚀 Joblomo API running on: http://localhost:4000/api`
- If you see database connection errors, PostgreSQL isn't running

**Start the backend:**
```bash
cd backend
npm run start:dev
```

### 3. Test Backend Connection
**Open browser and go to:**
```
http://localhost:4000/api
```

You should see:
```json
{
  "status": "ok",
  "message": "Joblomo API is running",
  "timestamp": "..."
}
```

### 4. Common Errors

#### Error: "connect ECONNREFUSED"
**Cause:** Backend isn't running
**Fix:** Start backend with `npm run start:dev` in backend folder

#### Error: "Can't reach database server"
**Cause:** PostgreSQL isn't running
**Fix:** Start PostgreSQL service

#### Error: "Failed to fetch"
**Cause:** Either backend or database isn't running
**Fix:** Follow steps 1 and 2 above

### 5. Complete Startup Sequence

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```
Wait for: `🚀 Joblomo API running on: http://localhost:4000/api`

**Terminal 2 - Frontend:**
```bash
npm run dev
```
Wait for: `Ready in ...ms`

**Browser:**
```
http://localhost:3000
```

### 6. Test the Fix

1. **Test backend health:**
   - Open: `http://localhost:4000/api`
   - Should return JSON with status "ok"

2. **Test registration:**
   - Go to: `http://localhost:3000/register`
   - Create a Company / Employer account
   - Should redirect to company dashboard

3. **Test company profile:**
   - Click "Edit Company Profile"
   - Should load company data successfully
   - Make changes and save

## Still Having Issues?

### Check Browser Console (F12)
Look for specific error messages in:
- **Console tab:** JavaScript errors
- **Network tab:** Failed API requests (shows exact endpoint and error)

### Check Backend Terminal
Look for error messages about:
- Database connection
- Port already in use
- Missing dependencies

### Database Connection Test
```bash
cd backend
npm run prisma:studio
```
This should open Prisma Studio. If it fails, database isn't accessible.
