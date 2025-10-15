# Debug Steps for Avatar Upload Issue

## Current Issue
Image shows "review" text instead of the actual uploaded image.

## Steps to Debug

### 1. Check Browser Console
Open DevTools (F12) and check for errors:
- Look for 404 errors on image URLs
- Check for CORS errors
- Look for any JavaScript errors during upload

### 2. Check Network Tab
1. Open DevTools → Network tab
2. Try uploading an image
3. Look for these requests:
   - `POST /api/users/avatar` - Should return 200 with URL
   - `PATCH /api/users/me` - Should return 200
   - `GET /api/candidates/me` - Should return profile with avatar URL

### 3. Verify Backend Endpoint
Check if the new endpoint exists:
```bash
# In backend directory
npm run start:dev
```

Look for this in the startup logs:
```
[Nest] Mapped {/users/me, PATCH} route
```

### 4. Test Upload Manually
```bash
# Get your auth token from localStorage in browser console
localStorage.getItem('token')

# Test avatar upload (replace TOKEN and FILE_PATH)
curl -X POST http://localhost:4000/api/users/avatar \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@path/to/image.jpg"

# Should return something like:
# {"url":"/uploads/avatars/user123_1234567890.jpg","filename":"..."}
```

### 5. Check Upload Directory
```bash
cd backend/uploads/avatars
ls
```
Should see uploaded files with pattern: `{userId}_{timestamp}.{ext}`

### 6. Test the /users/me endpoint
```bash
# Update user profile (replace TOKEN)
curl -X PATCH http://localhost:4000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"avatar":"/uploads/avatars/test.jpg"}'
```

## Common Issues

### Issue 1: Backend Not Restarted
**Solution:** Stop and restart the backend server
```bash
cd backend
# Press Ctrl+C to stop
npm run start:dev
```

### Issue 2: CORS Error
**Solution:** Check backend/.env has correct FRONTEND_URL
```
FRONTEND_URL=http://localhost:3000
```

### Issue 3: Upload Directory Missing
**Solution:** Run the setup script
```bash
cd backend
node scripts/create-upload-dirs.js
```

### Issue 4: Image Path Wrong
**Solution:** Check if image URL starts with `/uploads/` and backend is serving static files

### Issue 5: Token Expired
**Solution:** Logout and login again to get a fresh token

## Expected Behavior

1. User clicks upload button
2. Selects an image
3. Image preview shows immediately (base64)
4. POST to `/api/users/avatar` uploads file
5. PATCH to `/api/users/me` saves URL to database
6. GET to `/api/candidates/me` refreshes profile
7. Image displays from `http://localhost:4000/uploads/avatars/...`

## If Still Not Working

Please provide:
1. Browser console errors (screenshot or text)
2. Network tab showing the failed requests
3. Backend terminal output showing any errors
