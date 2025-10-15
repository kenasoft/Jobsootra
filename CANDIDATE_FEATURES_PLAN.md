# 🎯 Candidate Features Implementation Plan

## ✅ Quick Fixes - COMPLETED

### Navigation Buttons Fixed
- ✅ "Browse Jobs" button now links to `/jobs`
- ✅ "Apply Now" buttons now link to `/jobs/[id]`

---

## 📋 Features to Implement

### **1. Profile Edit Page with Tabs** 🎯 HIGH PRIORITY

**Page:** `/candidate/profile`

**Tab Structure:**
1. **Basic Info Tab**
   - Name (mandatory)
   - Email (mandatory, read-only)
   - Phone (mandatory)
   - Location (mandatory)
   - Avatar URL (optional)
   - Profile Picture Upload (optional)

2. **Professional Details Tab**
   - Current Role (mandatory)
   - Current Company (optional)
   - Experience (years) (mandatory)
   - Expected CTC (mandatory)
   - Current CTC (optional)
   - Notice Period (mandatory)
   - Education (mandatory)

3. **Skills & Expertise Tab**
   - Skills array with autocomplete
   - Add/Remove skills
   - Predefined skill suggestions
   - Free text input option

4. **Resume Tab**
   - Upload resume (PDF/DOCX)
   - View current resume
   - Download resume
   - Replace resume

5. **Saved Jobs Tab**
   - List of saved jobs
   - Job details (title, company, location, expiry)
   - Quick unsave option
   - Apply from saved jobs

**Profile Completion Progress Bar:**
- Show percentage at top of page
- Calculate based on mandatory fields:
  - Basic: Name, Email, Phone, Location (25%)
  - Professional: Role, Experience, CTC, Notice Period, Education (25%)
  - Skills: At least 3 skills (25%)
  - Resume: Uploaded (25%)

---

## 🔧 Backend Requirements

### **1. Candidate Profile Endpoints**

#### Update Candidate Profile
```
PATCH /api/users/:id/candidate
Body: {
  resume: string (URL after upload),
  skills: string[],
  experience: number,
  currentRole: string,
  currentCompany: string,
  education: string,
  location: string,
  expectedSalary: string,
  noticePeriod: string
}
```

#### Get Candidate Profile
```
GET /api/users/:id/candidate
Response: Full candidate profile with user details
```

### **2. Resume Upload Endpoint**

```
POST /api/users/:id/resume
Content-Type: multipart/form-data
Body: file (PDF/DOCX)
Response: { url: string, filename: string }
```

**Implementation:**
- Use `multer` for file upload
- Store files in `/uploads/resumes/` directory
- Validate file type (PDF, DOCX only)
- Max file size: 5MB
- Generate unique filename: `{userId}_{timestamp}_{originalname}`

### **3. Saved Jobs Endpoints**

```
POST /api/saved-jobs
Body: { jobId: string }

GET /api/saved-jobs
Response: SavedJob[] with job details

DELETE /api/saved-jobs/:id
```

### **4. Skills Autocomplete Endpoint**

```
GET /api/skills/suggestions?q={query}
Response: string[] (predefined skills matching query)
```

**Predefined Skills List:**
- Frontend: React, Angular, Vue, Next.js, TypeScript, JavaScript, HTML, CSS, TailwindCSS
- Backend: Node.js, Python, Java, .NET, PHP, Ruby, Go
- Database: PostgreSQL, MySQL, MongoDB, Redis
- DevOps: Docker, Kubernetes, AWS, Azure, CI/CD
- Mobile: React Native, Flutter, iOS, Android
- Other: Git, Agile, REST API, GraphQL, Testing

---

## 🎨 Frontend Implementation

### **1. Create Profile Page** (`/pages/candidate/profile.tsx`)

**Features:**
- Tab navigation (Basic, Professional, Skills, Resume, Saved Jobs)
- Profile completion progress bar at top
- Form validation
- Loading states
- Success/Error notifications
- Auto-save on field blur (optional)

### **2. Components to Create**

#### `ProfileCompletionBar.tsx`
```tsx
interface Props {
  percentage: number;
}
// Circular or linear progress bar
```

#### `SkillsInput.tsx`
```tsx
interface Props {
  skills: string[];
  onChange: (skills: string[]) => void;
}
// Autocomplete input with tag display
```

#### `ResumeUpload.tsx`
```tsx
interface Props {
  currentResume?: string;
  onUpload: (file: File) => void;
}
// Drag-drop or click to upload
```

#### `SavedJobCard.tsx`
```tsx
interface Props {
  job: Job;
  onUnsave: (id: string) => void;
  onApply: (id: string) => void;
}
// Display saved job with actions
```

### **3. Update Dashboard**

Add "Edit Profile" button in header:
```tsx
<button onClick={() => router.push('/candidate/profile')}>
  Edit Profile
</button>
```

Add profile completion widget:
```tsx
{profileCompletion < 100 && (
  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
    <p>Complete your profile to get better job matches!</p>
    <ProfileCompletionBar percentage={profileCompletion} />
  </div>
)}
```

### **4. Add Save/Unsave to Job Cards**

Update job cards in:
- `/pages/jobs/index.tsx`
- `/pages/jobs/[id].tsx`
- Candidate dashboard recommended jobs

Add heart icon button:
```tsx
<button onClick={() => handleSaveJob(job.id)}>
  <FiHeart className={saved ? "fill-red-500" : ""} />
</button>
```

---

## 📊 Database Schema Updates

### Already Exists in Schema ✅
- `Candidate` model has all required fields
- `SavedJob` model exists
- User model has avatar field

### No Changes Needed! ✅

---

## 🔐 Validation Rules

### Mandatory Fields:
- **Email**: Valid email format
- **Phone**: 10 digits, numeric
- **Name**: Min 2 characters
- **Current Role**: Min 2 characters
- **Experience**: 0-50 years
- **Expected CTC**: Format: "10-15 LPA" or "10 LPA"
- **Notice Period**: Options: "Immediate", "15 days", "1 month", "2 months", "3 months"
- **Education**: Min 2 characters
- **Location**: Min 2 characters

### Optional Fields:
- Current Company
- Current CTC
- Avatar URL

### Resume:
- File types: PDF, DOCX only
- Max size: 5MB
- Required for 100% profile completion

### Skills:
- Minimum 3 skills required
- Maximum 20 skills
- Each skill: 2-30 characters

---

## 🚀 Implementation Order

### Phase 1: Backend Setup (2-3 hours)
1. ✅ Create candidate profile endpoints
2. ✅ Implement resume upload with multer
3. ✅ Create saved jobs CRUD endpoints
4. ✅ Add skills suggestions endpoint
5. ✅ Test all endpoints

### Phase 2: Profile Page (3-4 hours)
1. ✅ Create profile page with tab structure
2. ✅ Implement Basic Info tab
3. ✅ Implement Professional Details tab
4. ✅ Add form validation
5. ✅ Connect to backend APIs

### Phase 3: Skills & Resume (2-3 hours)
1. ✅ Create SkillsInput component with autocomplete
2. ✅ Create ResumeUpload component
3. ✅ Implement file upload functionality
4. ✅ Add resume download/view

### Phase 4: Saved Jobs (2-3 hours)
1. ✅ Create SavedJobCard component
2. ✅ Implement saved jobs tab
3. ✅ Add save/unsave buttons to job cards
4. ✅ Update job listing pages

### Phase 5: Profile Completion (1-2 hours)
1. ✅ Create ProfileCompletionBar component
2. ✅ Calculate completion percentage
3. ✅ Add to dashboard
4. ✅ Add to profile page

### Phase 6: Testing & Polish (1-2 hours)
1. ✅ Test all forms
2. ✅ Test file upload
3. ✅ Test saved jobs
4. ✅ Responsive design check
5. ✅ Error handling

**Total Estimated Time: 11-17 hours**

---

## 📱 UI/UX Considerations

### Profile Page Design:
- Clean, modern tab interface
- Progress bar prominently displayed
- Clear section headers
- Helpful placeholder text
- Inline validation messages
- Success notifications on save

### Resume Upload:
- Drag-and-drop area
- File type/size indicators
- Upload progress bar
- Preview option (if possible)
- Clear error messages

### Skills Input:
- Tag-style display
- Easy add/remove
- Dropdown suggestions
- Search as you type
- Visual feedback

### Saved Jobs:
- Card layout similar to job listings
- Quick actions (unsave, apply)
- Expiry date highlighted if close
- Empty state with CTA

---

## 🎯 Success Metrics

### Profile Completion:
- Track % of users with complete profiles
- Monitor time to complete profile
- Identify drop-off points

### Feature Usage:
- Saved jobs count per user
- Resume upload rate
- Skills added per user
- Profile edit frequency

---

## 🔮 Future Enhancements (Post-MVP)

1. **Profile Visibility Settings**
   - Public/Private profile toggle
   - Control what recruiters see

2. **Profile Strength Score**
   - Beyond completion %
   - Quality indicators
   - Suggestions for improvement

3. **Resume Parsing**
   - Auto-extract info from resume
   - Pre-fill profile fields

4. **Skill Endorsements**
   - Validate skills
   - Skill level (Beginner/Expert)

5. **Profile Preview**
   - See how recruiters view profile
   - Public profile URL

6. **Job Alerts**
   - Based on skills/preferences
   - Email/Push notifications

---

## 📝 Testing Checklist

### Profile Management:
- [ ] Can update basic info
- [ ] Can update professional details
- [ ] Validation works correctly
- [ ] Data persists after save
- [ ] Error handling works

### Resume Upload:
- [ ] Can upload PDF
- [ ] Can upload DOCX
- [ ] Rejects invalid file types
- [ ] Rejects oversized files
- [ ] Can download resume
- [ ] Can replace resume

### Skills Management:
- [ ] Can add skills
- [ ] Can remove skills
- [ ] Autocomplete works
- [ ] Free text input works
- [ ] Skills persist

### Saved Jobs:
- [ ] Can save job
- [ ] Can unsave job
- [ ] Saved jobs display correctly
- [ ] Can apply from saved jobs
- [ ] Empty state shows

### Profile Completion:
- [ ] Progress bar calculates correctly
- [ ] Updates in real-time
- [ ] Shows on dashboard
- [ ] Shows on profile page

---

## 🚀 Ready to Start!

**Next Steps:**
1. Confirm this plan looks good
2. Start with Phase 1 (Backend Setup)
3. Move through phases sequentially
4. Test after each phase

**Estimated Timeline:**
- Backend: 1 day
- Frontend: 2-3 days
- Testing & Polish: 0.5 day
- **Total: 3-4 days of focused work**

---

**Let me know when you're ready to start implementation!** 🎉
