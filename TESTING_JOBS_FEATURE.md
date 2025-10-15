# 🧪 Testing Jobs Feature - Complete Guide

## ✅ What We Just Built

### 1. **Jobs Listing Page** (`/jobs`)
- Display all jobs from API
- Search by job title or company
- Filter by location
- Filter by job type (Full Time, Part Time, Remote, Contract)
- Responsive job cards
- Click to view details

### 2. **Job Details Page** (`/jobs/[id]`)
- Full job description
- Company information
- Required skills
- Benefits & perks
- Apply button with modal
- Save/Share functionality

### 3. **Job Application Flow**
- Application modal
- Cover letter input
- Resume URL input
- Submit to backend API
- Success/Error handling

---

## 🚀 How to Test

### Step 1: Start Both Servers

**Terminal 1 - Backend:**
```bash
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
npm run dev
```

---

### Step 2: Create Test Data

Since your database is fresh, you need to create some jobs first.

#### Option A: Create Jobs via API (Recommended)

1. **First, register and login as Company Admin:**

```powershell
# Register Company Admin
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"company@test.com","password":"Test123!","name":"Tech Corp Admin","role":"COMPANY_ADMIN"}'

# Login to get token
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"company@test.com","password":"Test123!"}'
$token = $response.access_token
```

2. **Create a company profile:**

```powershell
$companyResponse = Invoke-RestMethod -Uri "http://localhost:4000/api/companies" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"name":"Tech Innovations Inc","description":"Leading technology company","industry":"Technology","size":"51-200","location":"Bangalore, India","website":"https://techinnovations.com"}'
```

3. **Post some jobs:**

```powershell
# Job 1
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Senior Full Stack Developer","description":"We are looking for an experienced full stack developer to join our team. You will work on cutting-edge projects using modern technologies.","location":"Bangalore, India","salary":"₹15-25 LPA","experience":"4-7 years","type":"Full Time","skills":["React","Node.js","TypeScript","PostgreSQL","AWS"],"benefits":["Health Insurance","Work from Home","Flexible Hours","Learning Budget"]}'

# Job 2
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Product Designer","description":"Join our design team to create beautiful and intuitive user experiences.","location":"Mumbai, India","salary":"₹12-20 LPA","experience":"3-5 years","type":"Full Time","skills":["Figma","UI/UX","Prototyping","Design Systems"],"benefits":["Health Insurance","Creative Freedom","Mac Book Pro"]}'

# Job 3
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Backend Engineer","description":"Build scalable backend systems and APIs.","location":"Remote","salary":"₹18-30 LPA","experience":"5-8 years","type":"Remote","skills":["Node.js","Python","Docker","Kubernetes","Microservices"],"benefits":["Remote Work","Equity","Health Insurance"]}'
```

#### Option B: Use Prisma Studio

```bash
cd backend
npm run prisma:studio
```
Then manually create jobs in the UI at http://localhost:5555

---

### Step 3: Test the Jobs Listing Page

1. **Open browser:** http://localhost:3000
2. **Click "Browse Jobs"** in the header
3. **You should see:**
   - All jobs displayed in cards
   - Search bar at the top
   - Filter options
   - Job count

4. **Test Search:**
   - Type "Developer" in search
   - Should filter jobs by title

5. **Test Location Filter:**
   - Type "Bangalore" in location
   - Should show only Bangalore jobs

6. **Test Job Type Filter:**
   - Click "Filters" button
   - Select "Remote"
   - Should show only remote jobs

---

### Step 4: Test Job Details Page

1. **Click on any job card**
2. **You should see:**
   - Full job description
   - Company information
   - Required skills as badges
   - Benefits list
   - Apply button

3. **Test Apply Button:**
   - Click "Apply Now"
   - Modal should open
   - Fill in cover letter
   - Add resume URL
   - Click "Submit Application"

---

### Step 5: Test Application Submission

**First, register as a Candidate:**

```powershell
# Register Candidate
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"candidate@test.com","password":"Test123!","name":"John Doe","role":"CANDIDATE"}'

# Login
$candidateResponse = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"candidate@test.com","password":"Test123!"}'
$candidateToken = $candidateResponse.access_token
```

**Then test application:**
1. Login to frontend with candidate credentials
2. Go to a job details page
3. Click "Apply Now"
4. Fill the form and submit
5. Should see success message

---

## 🎯 Testing Checklist

### Jobs Listing Page
- [ ] Jobs load from API
- [ ] Search works
- [ ] Location filter works
- [ ] Job type filter works
- [ ] Job cards display correctly
- [ ] Click navigates to details
- [ ] Responsive on mobile

### Job Details Page
- [ ] Job details load correctly
- [ ] Company info displays
- [ ] Skills show as badges
- [ ] Benefits list appears
- [ ] Apply button works
- [ ] Modal opens/closes
- [ ] Back button works

### Application Flow
- [ ] Cover letter input works
- [ ] Resume URL input works
- [ ] Validation works (required fields)
- [ ] Submit button disabled when invalid
- [ ] API call succeeds
- [ ] Success message shows
- [ ] Modal closes after submit

---

## 🐛 Common Issues & Solutions

### Issue 1: No jobs showing
**Solution:** Create jobs using the PowerShell commands above

### Issue 2: "Failed to fetch" error
**Solution:** Make sure backend is running on port 4000

### Issue 3: Application fails
**Solution:** Make sure you're logged in as a CANDIDATE

### Issue 4: Token expired
**Solution:** Login again to get a fresh token

---

## 📊 API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/jobs` | GET | Get all jobs |
| `/api/jobs/:id` | GET | Get single job |
| `/api/jobs` | POST | Create job (Company/HR) |
| `/api/applications` | POST | Apply to job (Candidate) |
| `/api/auth/register` | POST | Register user |
| `/api/auth/login` | POST | Login user |

---

## 🎉 Success Criteria

Your feature is working if:
1. ✅ Jobs listing page loads with jobs from API
2. ✅ Search and filters work correctly
3. ✅ Job details page shows complete information
4. ✅ Application can be submitted successfully
5. ✅ UI is responsive and looks good
6. ✅ No console errors

---

## 🚀 Next Steps

After testing, you can:
1. Add more jobs via API
2. Test with different user roles
3. Build the candidate dashboard to view applications
4. Add saved jobs feature
5. Implement job recommendations

**Happy Testing! 🎊**
