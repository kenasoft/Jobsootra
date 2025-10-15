# Avatar Upload Fix - Candidate Profile Images

## Issue
Candidate profile images were not getting uploaded in the dashboard. Images would upload but disappear immediately or show "review" text after page refresh.

## Root Causes

### 1. Missing Backend Endpoint
The frontend was calling `PATCH /api/users/me` to update user profile (including avatar), but this endpoint didn't exist in the backend. The users controller only had `@Patch(':id')` which required an ID parameter.

### 2. Wrong Static File Path
The backend was serving static files from the wrong directory. After compilation, `join(__dirname, '..', 'uploads')` resolved to `dist/uploads` instead of the root `uploads` folder, causing 404 errors when loading images.

## Solution

### 1. Backend Fix - Added Missing Endpoint
**File:** `backend/src/users/users.controller.ts`

Added a new `@Patch('me')` endpoint to allow users to update their own profile:

```typescript
@Patch('me')
updateMe(@Request() req, @Body() updateUserDto: UpdateUserDto) {
  return this.usersService.update(req.user.id, updateUserDto);
}
```

### 2. Backend Fix - Fixed Static File Serving Path
**File:** `backend/src/main.ts`

Changed the static file serving path to correctly point to the uploads directory:

```typescript
// Before (WRONG - pointed to dist/uploads):
app.useStaticAssets(join(__dirname, '..', 'uploads'), {
  prefix: '/uploads/',
});

// After (CORRECT - points to root uploads):
app.useStaticAssets(join(__dirname, '..', '..', 'uploads'), {
  prefix: '/uploads/',
});
```

This fix ensures that when the compiled code runs from `dist/src/main.js`, it correctly resolves to the root `uploads` folder instead of looking for a non-existent `dist/uploads` folder.

### 3. Frontend Enhancement - Avatar Display
**File:** `pages/hr/dashboard-unified.tsx`

Added avatar display in two locations:

#### Applications Tab
- Shows candidate avatar (56x56px) next to application details
- Falls back to a gradient circle with the candidate's initial if no avatar is uploaded
- Properly handles both absolute and relative avatar URLs

#### Candidates Tab
- Shows candidate avatar (64x64px) in the candidate search results
- Same fallback behavior as Applications tab
- Enhances visual identification of candidates

## How It Works

### Upload Flow
1. **Candidate Profile Page** (`pages/candidate/profile.tsx`)
   - Uses `ImageUpload` component in the "Basic Info" tab
   - When user selects an image, it calls `api.uploadAvatar(file)`

2. **API Call** (`lib/api.ts`)
   - `uploadAvatar()` sends a POST request to `/api/users/avatar`
   - Uses FormData to upload the file
   - Returns the uploaded file URL

3. **Backend Processing** (`backend/src/users/users.controller.ts`)
   - `@Post('avatar')` endpoint receives the file
   - Multer saves it to `uploads/avatars/` directory
   - Returns the file URL: `/uploads/avatars/{userId}_{timestamp}.{ext}`

4. **Profile Update**
   - Frontend calls `api.updateUser({ avatar: url })`
   - Sends PATCH request to `/api/users/me` (now fixed!)
   - Backend updates the user's avatar field in the database

5. **Display**
   - Avatar URLs are served as static files from `/uploads/avatars/`
   - Frontend prepends `http://localhost:4000` for relative URLs
   - Images are displayed in candidate profile and HR dashboard

## Files Modified

1. **Backend:**
   - `backend/src/users/users.controller.ts` - Added `@Patch('me')` endpoint

2. **Frontend:**
   - `pages/hr/dashboard-unified.tsx` - Added avatar display in Applications and Candidates tabs
   - `pages/candidate/profile.tsx` - Fixed avatar upload flow:
     - Auto-save avatar immediately after upload
     - Fixed race condition causing image to disappear
     - Delayed profile refresh to prevent state overwrite
     - Simplified avatar URL resolution

## Testing Steps

1. **Test Upload:**
   - Login as a candidate
   - Go to Profile → Basic Info tab
   - Click on the avatar upload area
   - Select an image (JPG, PNG, GIF, or WEBP, max 5MB)
   - Image uploads and saves automatically (no need to click "Save Changes")
   - Verify success message appears
   - Avatar should display immediately

2. **Test Display in HR Dashboard:**
   - Login as HR
   - Go to Applications tab
   - Verify candidate avatars appear next to application details
   - Go to Candidates tab
   - Verify candidate avatars appear in search results

3. **Test Fallback:**
   - For candidates without avatars, verify a colored circle with their initial appears

## Technical Details

- **Upload Directory:** `backend/uploads/avatars/`
- **File Naming:** `{userId}_{timestamp}.{extension}`
- **Max File Size:** 5MB
- **Allowed Formats:** JPEG, JPG, PNG, GIF, WEBP
- **Static File Serving:** Configured in `backend/src/main.ts`
- **Multer Config:** `backend/src/common/config/multer.config.ts`

## Notes

- The backend must be restarted for the new endpoint to take effect
- Upload directories are created automatically by `backend/scripts/create-upload-dirs.js`
- Avatar URLs are stored in the database as relative paths (e.g., `/uploads/avatars/...`)
- The frontend converts relative URLs to absolute URLs when displaying images
