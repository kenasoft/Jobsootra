# ✅ Candidate Features - Implementation Status

## 🎉 Quick Fixes - COMPLETED ✅

### Fixed Navigation (Just Now)
- ✅ **Browse Jobs button** → Now links to `/jobs`
- ✅ **Apply Now buttons** → Now link to `/jobs/[id]`

**Files Modified:**
- `pages/candidate/dashboard.tsx` (Lines 115-117, 163-168)

---

## 📊 Current Backend Status

### ✅ Already Available:
1. **User Update Endpoint** - `PATCH /api/users/:id`
   - Can update: name, phone, avatar
   - Located: `backend/src/users/users.controller.ts`

2. **User Get Endpoint** - `GET /api/users/:id`
   - Returns user with candidate profile
   - Includes all candidate fields

3. **Database Schema** - Complete ✅
   - `Candidate` model has all fields (resume, skills, experience, etc.)
   - `SavedJob` model exists
   - All relationships defined

### ⚠️ Missing Backend Features:

1. **Candidate Profile Update** - Need dedicated endpoint
   - Endpoint: `PATCH /api/users/:id/candidate`
   - Update candidate-specific fields

2. **Resume File Upload** - Need implementation
   - Endpoint: `POST /api/users/:id/resume`
   - Use `multer` for file handling
   - Store in `/uploads/resumes/`

3. **Saved Jobs Module** - Need complete module
   - Endpoints: POST, GET, DELETE `/api/saved-jobs`
   - Controller, Service, DTOs

4. **Skills Suggestions** - Need endpoint
   - Endpoint: `GET /api/skills/suggestions`
   - Return predefined skills list

---

## 📋 Implementation Roadmap

### **Phase 1: Backend Development** ⏳

#### Step 1.1: Candidate Profile Endpoints (1 hour)
**Create:** `backend/src/candidates/` module

Files to create:
```
src/candidates/
├── candidates.module.ts
├── candidates.controller.ts
├── candidates.service.ts
└── dto/
    └── update-candidate.dto.ts
```

**Endpoints:**
- `GET /api/candidates/me` - Get my candidate profile
- `PATCH /api/candidates/me` - Update my candidate profile

#### Step 1.2: Resume Upload (1 hour)
**Add to candidates module**

Files to create:
```
src/candidates/
└── multer.config.ts
```

**Install:**
```bash
npm install --save multer
npm install --save-dev @types/multer
```

**Endpoint:**
- `POST /api/candidates/resume` - Upload resume file

#### Step 1.3: Saved Jobs Module (1.5 hours)
**Create:** `backend/src/saved-jobs/` module

Files to create:
```
src/saved-jobs/
├── saved-jobs.module.ts
├── saved-jobs.controller.ts
├── saved-jobs.service.ts
└── dto/
    └── create-saved-job.dto.ts
```

**Endpoints:**
- `POST /api/saved-jobs` - Save a job
- `GET /api/saved-jobs` - Get my saved jobs
- `DELETE /api/saved-jobs/:id` - Unsave a job

#### Step 1.4: Skills Suggestions (30 min)
**Add to candidates module**

**Endpoint:**
- `GET /api/candidates/skills/suggestions?q={query}`

---

### **Phase 2: Frontend Development** ⏳

#### Step 2.1: Profile Edit Page (3 hours)
**Create:** `pages/candidate/profile.tsx`

**Features:**
- Tab navigation (5 tabs)
- Form validation
- API integration
- Loading/Error states

**Tabs:**
1. Basic Info
2. Professional Details
3. Skills & Expertise
4. Resume
5. Saved Jobs

#### Step 2.2: Reusable Components (2 hours)
**Create components:**

```
components/candidate/
├── ProfileCompletionBar.tsx
├── SkillsInput.tsx
├── ResumeUpload.tsx
└── SavedJobCard.tsx
```

#### Step 2.3: Update Dashboard (1 hour)
**Modify:** `pages/candidate/dashboard.tsx`

**Add:**
- Edit Profile button in header
- Profile completion widget
- Link to profile page

#### Step 2.4: Add Save/Unsave to Jobs (1 hour)
**Modify:**
- `pages/jobs/index.tsx`
- `pages/jobs/[id].tsx`

**Add:**
- Heart icon button
- Save/Unsave functionality
- Visual feedback

#### Step 2.5: Update API Client (30 min)
**Modify:** `lib/api.ts`

**Add methods:**
- `updateCandidateProfile()`
- `uploadResume()`
- `saveJob()`
- `unsaveJob()`
- `getSavedJobs()`
- `getSkillsSuggestions()`

---

## 🎯 Detailed Feature Specs

### **1. Profile Completion Progress**

**Calculation:**
```typescript
const calculateCompletion = (user, candidate) => {
  let score = 0;
  
  // Basic Info (25%)
  if (user.name) score += 6.25;
  if (user.email) score += 6.25;
  if (user.phone) score += 6.25;
  if (candidate.location) score += 6.25;
  
  // Professional (25%)
  if (candidate.currentRole) score += 5;
  if (candidate.experience) score += 5;
  if (candidate.expectedSalary) score += 5;
  if (candidate.noticePeriod) score += 5;
  if (candidate.education) score += 5;
  
  // Skills (25%)
  if (candidate.skills?.length >= 3) score += 25;
  
  // Resume (25%)
  if (candidate.resume) score += 25;
  
  return Math.round(score);
};
```

### **2. Mandatory Fields**

**User Table:**
- ✅ email (already required)
- ✅ name (already required)
- 🔧 phone (make required)

**Candidate Table:**
- 🔧 location (required)
- 🔧 currentRole (required)
- 🔧 experience (required)
- 🔧 expectedSalary (required)
- 🔧 noticePeriod (required)
- 🔧 education (required)
- 🔧 skills (min 3 required)
- 🔧 resume (required for 100%)

### **3. Resume Upload Specs**

**Allowed Types:**
- PDF (`.pdf`)
- Word (`.doc`, `.docx`)

**Validation:**
- Max size: 5MB
- File type check
- Virus scan (optional, future)

**Storage:**
- Path: `backend/uploads/resumes/`
- Filename: `{userId}_{timestamp}_{original}.pdf`
- URL: `http://localhost:4000/uploads/resumes/{filename}`

**Serve Files:**
```typescript
// In main.ts
app.useStaticAssets(join(__dirname, '..', 'uploads'), {
  prefix: '/uploads/',
});
```

### **4. Skills Autocomplete**

**Predefined Skills (100+):**

**Frontend:**
- React, Angular, Vue.js, Next.js, Nuxt.js
- TypeScript, JavaScript, HTML5, CSS3
- TailwindCSS, Bootstrap, Material-UI, Sass
- Redux, MobX, Context API, Zustand

**Backend:**
- Node.js, Express.js, NestJS
- Python, Django, Flask, FastAPI
- Java, Spring Boot
- .NET, C#, ASP.NET
- PHP, Laravel
- Ruby, Rails
- Go, Gin

**Database:**
- PostgreSQL, MySQL, MongoDB
- Redis, Elasticsearch
- Prisma, TypeORM, Sequelize

**Cloud & DevOps:**
- AWS, Azure, Google Cloud
- Docker, Kubernetes
- CI/CD, Jenkins, GitHub Actions
- Terraform, Ansible

**Mobile:**
- React Native, Flutter
- iOS (Swift), Android (Kotlin)

**Other:**
- Git, REST API, GraphQL
- Microservices, System Design
- Agile, Scrum, Testing

### **5. Saved Jobs Display**

**Card Layout:**
```
┌─────────────────────────────────────┐
│ [Heart Icon] Software Engineer      │
│ TechCorp Inc.                       │
│                                     │
│ 📍 Bangalore  💰 10-15 LPA         │
│ ⏰ Expires: Dec 31, 2025           │
│                                     │
│ [Apply Now]  [Remove]               │
└─────────────────────────────────────┘
```

**Features:**
- Show expiry date (if available)
- Highlight if expiring soon (< 7 days)
- Quick apply button
- Remove from saved
- Click to view full details

---

## 🔧 Technical Implementation Details

### **Backend: Candidates Module**

**candidates.service.ts:**
```typescript
async updateProfile(userId: string, dto: UpdateCandidateDto) {
  // Check if candidate profile exists
  const existing = await this.prisma.candidate.findUnique({
    where: { userId }
  });
  
  if (existing) {
    // Update existing
    return this.prisma.candidate.update({
      where: { userId },
      data: dto
    });
  } else {
    // Create new
    return this.prisma.candidate.create({
      data: {
        userId,
        ...dto
      }
    });
  }
}
```

**Resume Upload:**
```typescript
@Post('resume')
@UseInterceptors(FileInterceptor('file', {
  storage: diskStorage({
    destination: './uploads/resumes',
    filename: (req, file, cb) => {
      const userId = req.user.id;
      const timestamp = Date.now();
      const ext = extname(file.originalname);
      cb(null, `${userId}_${timestamp}${ext}`);
    }
  }),
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.match(/\/(pdf|msword|vnd.openxmlformats)$/)) {
      return cb(new Error('Only PDF and DOCX allowed'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
}))
async uploadResume(@UploadedFile() file, @Request() req) {
  const url = `/uploads/resumes/${file.filename}`;
  
  // Update candidate profile with resume URL
  await this.candidatesService.updateProfile(req.user.id, {
    resume: url
  });
  
  return { url, filename: file.filename };
}
```

### **Frontend: Profile Page Structure**

```tsx
const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('basic');
  const [profile, setProfile] = useState(null);
  const [completion, setCompletion] = useState(0);
  
  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: FiUser },
    { id: 'professional', label: 'Professional', icon: FiBriefcase },
    { id: 'skills', label: 'Skills', icon: FiCode },
    { id: 'resume', label: 'Resume', icon: FiFileText },
    { id: 'saved', label: 'Saved Jobs', icon: FiHeart }
  ];
  
  return (
    <div>
      <ProfileCompletionBar percentage={completion} />
      
      <TabNavigation tabs={tabs} active={activeTab} onChange={setActiveTab} />
      
      {activeTab === 'basic' && <BasicInfoTab />}
      {activeTab === 'professional' && <ProfessionalTab />}
      {activeTab === 'skills' && <SkillsTab />}
      {activeTab === 'resume' && <ResumeTab />}
      {activeTab === 'saved' && <SavedJobsTab />}
    </div>
  );
};
```

---

## 📅 Timeline Estimate

### Backend (1 Day)
- ⏰ Candidates module: 1 hour
- ⏰ Resume upload: 1 hour
- ⏰ Saved jobs module: 1.5 hours
- ⏰ Skills suggestions: 30 min
- ⏰ Testing: 1 hour
- ⏰ Documentation: 30 min
**Total: ~5.5 hours**

### Frontend (2 Days)
- ⏰ Profile page structure: 2 hours
- ⏰ Basic Info tab: 1 hour
- ⏰ Professional tab: 1 hour
- ⏰ Skills tab: 2 hours
- ⏰ Resume tab: 2 hours
- ⏰ Saved Jobs tab: 2 hours
- ⏰ Components: 2 hours
- ⏰ Dashboard updates: 1 hour
- ⏰ Job cards updates: 1 hour
- ⏰ Testing: 2 hours
**Total: ~16 hours**

### **Grand Total: 3-4 days of focused work**

---

## 🚀 Ready to Start!

**Current Status:**
- ✅ Navigation buttons fixed
- ✅ Implementation plan created
- ✅ Technical specs defined
- ⏳ Ready to begin Phase 1 (Backend)

**Next Action:**
Choose one:
1. **Start Backend Implementation** - Build all APIs first
2. **Start Frontend First** - Mock APIs, build UI
3. **Parallel Development** - Backend + Frontend together

**Recommendation:** Start with Backend (Phase 1) so frontend has real APIs to work with.

---

**Let me know when you're ready to begin! Should I start with Phase 1 (Backend)?** 🚀
