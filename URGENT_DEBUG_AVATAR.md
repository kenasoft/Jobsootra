# URGENT: Avatar Upload Debug Steps

## Current Issue
- Image uploads but disappears immediately
- Shows "review" text instead of image

## CRITICAL FIRST STEP: Restart Backend

**You MUST restart the backend server for the fix to work!**

### How to Restart:
1. Find the terminal running the backend
2. Press `Ctrl + C` to stop it
3. Run: `npm run start:dev`
4. Wait for: `🚀 Joblomo API running on: http://localhost:4000/api`

## Debug in Browser Console

### Step 1: Open DevTools
Press `F12` → Go to **Console** tab

### Step 2: Try Upload
1. Go to Profile → Basic Info
2. Click avatar upload area
3. Select an image
4. **Watch the console logs**

You should see:
```
Starting upload...
Upload result: {url: "/uploads/avatars/..."}
Saving to database...
Update result: {id: "...", avatar: "/uploads/avatars/..."}
Updating local state with avatar: /uploads/avatars/...
```

### Step 3: Check for Errors

**If you see:**
- `404 Not Found` on `/api/users/me` → **Backend not restarted!**
- `401 Unauthorized` → Token expired, logout and login again
- `Failed to fetch` → Backend not running
- `CORS error` → Check backend CORS settings

## Test Backend Endpoint Manually

Open browser console and run:

```javascript
// Test if the endpoint exists
fetch('http://localhost:4000/api/users/me', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ name: 'Test' })
})
.then(r => {
  console.log('Status:', r.status);
  return r.json();
})
.then(data => console.log('Response:', data))
.catch(err => console.error('Error:', err))
```

**Expected:** Status 200, returns user object
**If 404:** Backend not restarted or endpoint missing

## Check Network Tab

1. Open DevTools → **Network** tab
2. Try uploading image
3. Look for these requests:

### Request 1: POST /api/users/avatar
- **Status should be:** 200
- **Response should have:** `{url: "/uploads/avatars/..."}`
- **If fails:** Check backend logs for errors

### Request 2: PATCH /api/users/me
- **Status should be:** 200
- **Response should have:** User object with updated avatar
- **If 404:** **BACKEND NOT RESTARTED!**
- **If 401:** Token expired

## Quick Checklist

- [ ] Backend server is running on port 4000
- [ ] Backend was **RESTARTED** after code changes (CRITICAL!)
- [ ] You're logged in (check `localStorage.getItem('token')`)
- [ ] Browser console shows no errors before upload
- [ ] Network tab shows 200 responses for both requests
- [ ] Console logs show "Updating local state with avatar: ..."

## If Still Not Working

### Option 1: Force Restart Everything
```bash
# Stop backend (Ctrl+C in backend terminal)
# Stop frontend (Ctrl+C in frontend terminal)

# Restart backend
cd backend
npm run start:dev

# Restart frontend (in new terminal)
cd ..
npm run dev
```

### Option 2: Clear Everything
1. Clear browser cache: `Ctrl + Shift + Delete`
2. Logout and login again
3. Try upload again

### Option 3: Check Backend Logs
Look at the backend terminal for errors when uploading:
- File system errors
- Database errors
- Missing directories

## Most Common Issue

**90% of the time it's:** Backend not restarted after adding the `@Patch('me')` endpoint!

**Solution:** Stop backend (Ctrl+C) and run `npm run start:dev` again.

## After Restart

1. Refresh browser page (`Ctrl + F5`)
2. Open Console (F12)
3. Try upload
4. Check console logs
5. Share any error messages you see
