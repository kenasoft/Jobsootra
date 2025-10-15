# Multiple Experience & Education Feature

## Overview
Added support for candidates to add multiple work experiences and education entries dynamically in their profile.

## Database Changes

### New Models Added:

#### 1. Experience Model
Stores multiple work experience entries for each candidate.

**Fields:**
- `title` - Job title (e.g., "Senior Software Engineer")
- `company` - Company name
- `location` - Work location (optional)
- `startDate` - Start date of employment
- `endDate` - End date (null if currently working)
- `isCurrent` - Boolean flag for current job
- `description` - Job responsibilities and achievements

#### 2. Education Model
Stores multiple education entries for each candidate.

**Fields:**
- `degree` - Degree name (e.g., "Bachelor of Technology", "High School")
- `field` - Field of study (e.g., "Computer Science")
- `institution` - School/College/University name
- `location` - Institution location (optional)
- `startYear` - Start year
- `endYear` - End year (null if currently studying)
- `isCurrent` - Boolean flag for ongoing education
- `grade` - Grade/CGPA (optional)
- `description` - Additional details (optional)

### Updated Models:

#### Candidate Model
- Added relations: `experiences Experience[]` and `educations Education[]`
- Kept existing `education` field for backward compatibility

## Migration Steps

### 1. Generate Migration
```bash
cd backend
npx prisma migrate dev --name add_experience_education_models
```

### 2. Apply Migration
The migration will:
- Create `Experience` table
- Create `Education` table
- Add foreign key relationships to `Candidate` table
- Create indexes for performance

## Backend Implementation

### Files to Create/Update:

1. **DTOs** (Data Transfer Objects)
   - `backend/src/candidates/dto/create-experience.dto.ts`
   - `backend/src/candidates/dto/update-experience.dto.ts`
   - `backend/src/candidates/dto/create-education.dto.ts`
   - `backend/src/candidates/dto/update-education.dto.ts`

2. **Controllers**
   - Update `backend/src/candidates/candidates.controller.ts`
   - Add endpoints for CRUD operations on experiences and education

3. **Services**
   - Update `backend/src/candidates/candidates.service.ts`
   - Add methods to manage experiences and education

### API Endpoints to Add:

#### Experience Endpoints:
- `POST /api/candidates/me/experiences` - Add new experience
- `GET /api/candidates/me/experiences` - Get all experiences
- `PATCH /api/candidates/me/experiences/:id` - Update experience
- `DELETE /api/candidates/me/experiences/:id` - Delete experience

#### Education Endpoints:
- `POST /api/candidates/me/educations` - Add new education
- `GET /api/candidates/me/educations` - Get all educations
- `PATCH /api/candidates/me/educations/:id` - Update education
- `DELETE /api/candidates/me/educations/:id` - Delete education

## Frontend Implementation

### Profile Page Updates:

#### New Tabs/Sections:
1. **Experience Tab** - Manage work experiences
2. **Education Tab** - Manage education entries

#### Features:
- Add multiple entries dynamically
- Edit existing entries
- Delete entries
- Mark current job/ongoing education
- Date pickers for start/end dates
- Rich text editor for descriptions
- Drag-and-drop to reorder (future enhancement)

### UI Components:
- Experience card with add/edit/delete buttons
- Education card with add/edit/delete buttons
- Modal forms for adding/editing entries
- Validation for required fields
- Date range validation

## Usage Example

### Adding Experience:
```typescript
const newExperience = {
  title: "Senior Software Engineer",
  company: "Tech Corp",
  location: "Bangalore, India",
  startDate: "2020-01-01",
  endDate: null,
  isCurrent: true,
  description: "Led development of microservices architecture..."
};
```

### Adding Education:
```typescript
const newEducation = {
  degree: "Bachelor of Technology",
  field: "Computer Science",
  institution: "IIT Delhi",
  location: "Delhi, India",
  startYear: 2015,
  endYear: 2019,
  isCurrent: false,
  grade: "8.5 CGPA",
  description: "Specialized in AI and Machine Learning"
};
```

## Benefits

1. **Better Profiles** - Candidates can showcase complete work history
2. **Multiple Degrees** - Support for schooling, graduation, post-graduation, certifications
3. **Career Timeline** - Clear progression of candidate's career
4. **Better Matching** - Employers can see detailed background
5. **Professional** - Matches industry-standard resume formats

## Next Steps

1. ✅ Update Prisma schema
2. ⏳ Run migration
3. ⏳ Create DTOs
4. ⏳ Update backend services
5. ⏳ Add API endpoints
6. ⏳ Update frontend profile page
7. ⏳ Add validation
8. ⏳ Test functionality

## Notes

- Existing `education` field in Candidate model is kept for backward compatibility
- Old profiles will continue to work
- Candidates can migrate data from old field to new structure
- Consider adding import from LinkedIn/resume parsing (future enhancement)
