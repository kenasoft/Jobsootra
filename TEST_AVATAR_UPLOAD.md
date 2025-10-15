# Test Avatar Upload - Step by Step

## ⚠️ CRITICAL: Did you restart the backend?

The backend MUST be restarted after the code changes. If you haven't done this:

```bash
# Go to the terminal running the backend
# Press Ctrl+C to stop it
# Then restart:
cd backend
npm run start:dev
```

## Test in Browser Console

### Step 1: Check if token exists
```javascript
localStorage.getItem('token')
```
Should return a JWT token. If null, login first.

### Step 2: Test the new endpoint manually
```javascript
// Test if /users/me endpoint works
fetch('http://localhost:4000/api/users/me', {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ name: 'Test Update' })
})
.then(r => r.json())
.then(console.log)
.catch(console.error)
```

Expected: Should return updated user object
If error: Backend not restarted or endpoint missing

### Step 3: Check current avatar value
```javascript
fetch('http://localhost:4000/api/candidates/me', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => r.json())
.then(data => {
  console.log('Current avatar:', data.avatar);
  console.log('User avatar:', data.user?.avatar);
})
```

### Step 4: Test avatar upload
1. Go to Profile → Basic Info
2. Open DevTools → Network tab
3. Click on avatar upload area
4. Select an image
5. Watch the Network tab for these requests:
   - `POST /api/users/avatar` - Should return 200
   - `PATCH /api/users/me` - Should return 200
   - `GET /api/candidates/me` - Should return 200

### Step 5: Check for errors
In Console tab, look for:
- Red error messages
- Failed fetch requests
- CORS errors
- 404 or 500 errors

## Common Error Messages

### "Failed to fetch"
- Backend is not running
- Wrong port (should be 4000)
- CORS issue

### "401 Unauthorized"
- Token expired - logout and login again
- Token not being sent - check localStorage

### "404 Not Found" on /users/me
- **Backend not restarted!** ← Most likely cause
- Endpoint not properly added

### "500 Internal Server Error"
- Check backend terminal for error details
- Database connection issue
- Missing fields in request

## Quick Fix Checklist

- [ ] Backend server is running on port 4000
- [ ] Backend was restarted after code changes
- [ ] You're logged in (token exists in localStorage)
- [ ] Browser cache cleared (Ctrl+Shift+Delete)
- [ ] No console errors before attempting upload
- [ ] Upload directory exists: `backend/uploads/avatars/`

## Still Not Working?

Please provide:
1. Screenshot of browser console (F12 → Console tab)
2. Screenshot of Network tab during upload attempt
3. Backend terminal output (any errors?)
4. Result of Step 2 test above
