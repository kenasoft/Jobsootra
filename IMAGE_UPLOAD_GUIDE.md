# Image Upload Feature Guide

## Overview
The Joblomo platform now supports image uploads for:
- **User Avatars** - Profile pictures for all users (Candidates, HR, Company Admins)
- **Company Logos** - Company branding images

## Features

### 1. User Avatar Upload
- **Location**: Candidate Profile → Basic Info tab
- **Supported Formats**: JPG, JPEG, PNG, GIF, WEBP
- **Max Size**: 5MB
- **Endpoint**: `POST /api/users/avatar`

### 2. Company Logo Upload
- **Location**: Company Profile page
- **Supported Formats**: JPG, JPEG, PNG, GIF, WEBP
- **Max Size**: 5MB
- **Endpoint**: `POST /api/companies/logo`

## Setup Instructions

### Backend Setup

1. **Create Upload Directories**
   ```bash
   cd backend
   node scripts/create-upload-dirs.js
   ```

   This creates:
   - `backend/uploads/avatars/` - User profile pictures
   - `backend/uploads/logos/` - Company logos
   - `backend/uploads/resumes/` - Resume files (already exists)

2. **Verify Static File Serving**
   The backend is already configured to serve uploaded files at `/uploads/*`

### Frontend Usage

#### For Candidates (Profile Picture)
1. Navigate to **Candidate Dashboard** → **My Profile**
2. Go to **Basic Info** tab
3. Click on the avatar placeholder or "Upload Image" button
4. Select an image file (max 5MB)
5. Image uploads automatically and updates your profile

#### For Companies (Logo)
1. Navigate to **Company Dashboard** → **Edit Profile**
2. Scroll to **Company Logo** section
3. Click on the logo placeholder or "Upload Image" button
4. Select an image file (max 5MB)
5. Logo uploads automatically and updates company profile

## Technical Implementation

### Backend

#### Multer Configuration (`backend/src/common/config/multer.config.ts`)
```typescript
- Handles file upload with disk storage
- Validates file types (images only)
- Limits file size to 5MB
- Generates unique filenames using userId + timestamp
```

#### Upload Endpoints

**Avatar Upload** (`POST /api/users/avatar`)
- Requires: JWT authentication
- Accepts: `multipart/form-data` with `file` field
- Returns: `{ url, filename, originalName, size }`

**Logo Upload** (`POST /api/companies/logo`)
- Requires: JWT authentication + COMPANY_ADMIN role
- Accepts: `multipart/form-data` with `file` field
- Returns: `{ url, filename, originalName, size }`

### Frontend

#### ImageUpload Component (`components/ImageUpload.tsx`)
- Reusable component for both avatars and logos
- Features:
  - Drag-and-drop support
  - Image preview before upload
  - Loading state during upload
  - Error handling
  - Remove/change image functionality
  - Responsive design

#### API Client Methods (`lib/api.ts`)
```typescript
api.uploadAvatar(file: File)
api.uploadCompanyLogo(file: File)
```

## File Storage Structure

```
backend/
└── uploads/
    ├── avatars/
    │   └── {userId}_{timestamp}.{ext}
    ├── logos/
    │   └── {userId}_{timestamp}.{ext}
    └── resumes/
        └── {userId}_{timestamp}.{ext}
```

## Security Features

1. **File Type Validation**: Only image files allowed
2. **Size Limits**: Maximum 5MB per file
3. **Authentication Required**: All uploads require valid JWT token
4. **Role-Based Access**: Logo uploads restricted to COMPANY_ADMIN
5. **Unique Filenames**: Prevents file overwrites and conflicts

## Database Schema

Images are stored as URL strings in the database:

```prisma
model User {
  avatar String? // e.g., "/uploads/avatars/user123_1234567890.jpg"
}

model Company {
  logo String? // e.g., "/uploads/logos/user456_1234567890.png"
}
```

## Displaying Images

Images are served via the backend static file server:

```typescript
// Frontend
<img src={`http://localhost:4000${user.avatar}`} alt="Avatar" />
<img src={`http://localhost:4000${company.logo}`} alt="Logo" />
```

The `ImageUpload` component handles this automatically.

## Troubleshooting

### Upload Fails
1. Check file size (must be < 5MB)
2. Verify file format (must be image)
3. Ensure backend is running
4. Check browser console for errors

### Images Not Displaying
1. Verify upload directories exist
2. Check file permissions
3. Ensure backend static file serving is configured
4. Check image URL in database

### CORS Issues
1. Verify CORS is enabled in `backend/src/main.ts`
2. Check frontend URL matches CORS origin

## Future Enhancements

- [ ] Image compression before upload
- [ ] Crop/resize functionality
- [ ] Cloud storage integration (AWS S3, Cloudinary)
- [ ] Multiple image uploads
- [ ] Image optimization
- [ ] CDN integration

## Support

For issues or questions, contact the development team.
