# 🧪 Complete Testing Guide - Joblomo Platform

## 🚀 Quick Start

### Step 1: Start Both Servers

**Terminal 1 - Backend:**
```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
npm run dev
```

### Step 2: Create Test Data

Run the test data script:
```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
.\CREATE_TEST_JOBS.ps1
```

---

## 📋 Complete Testing Workflow

### 🎯 Scenario 1: Candidate Journey

#### 1. **Register as Candidate**
- Go to: http://localhost:3000/register
- Fill in:
  - Email: `candidate@test.com`
  - Password: `Test123!`
  - Name: `John Candidate`
  - Role: `CANDIDATE`
- Click **Register**
- Should auto-login and redirect to dashboard

#### 2. **Browse Jobs**
- Click **"Browse Jobs"** in header
- Should see: http://localhost:3000/jobs
- Test:
  - ✅ Search by job title
  - ✅ Filter by location
  - ✅ Filter by job type
  - ✅ Click on a job card

#### 3. **View Job Details**
- Click on any job
- Should see: http://localhost:3000/jobs/[id]
- Verify:
  - ✅ Job title and description
  - ✅ Company information
  - ✅ Skills and benefits
  - ✅ Apply button

#### 4. **Apply for Job**
- Click **"Apply Now"**
- Fill in:
  - Cover Letter: "I am very interested..."
  - Resume URL: "https://example.com/resume.pdf"
- Click **"Submit Application"**
- Should see success message

#### 5. **Check Dashboard**
- Go to: http://localhost:3000/candidate/dashboard
- Verify:
  - ✅ Application appears in "My Applications"
  - ✅ Status shows "PENDING"
  - ✅ Stats are updated

#### 6. **Browse Companies**
- Go to: http://localhost:3000/companies
- Test:
  - ✅ Search companies
  - ✅ Click on company
  - ✅ View company jobs

---

### 💼 Scenario 2: HR Journey

#### 1. **Register as HR/Company Admin**
- Go to: http://localhost:3000/register
- Fill in:
  - Email: `hr@company.com`
  - Password: `Test123!`
  - Name: `HR Manager`
  - Role: `COMPANY_ADMIN`
- Click **Register**

#### 2. **Create Company Profile**
Via API (PowerShell):
```powershell
# Login first
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"hr@company.com","password":"Test123!"}'
$token = $response.access_token

# Create company
Invoke-RestMethod -Uri "http://localhost:4000/api/companies" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"name":"My Tech Company","description":"We build amazing products","industry":"Technology","size":"51-200","location":"Bangalore, India","website":"https://mytech.com"}'
```

#### 3. **Post a Job**
- Go to: http://localhost:3000/hr/dashboard
- Click **"Post New Job"**
- Should redirect to: http://localhost:3000/hr/post-job
- Fill in:
  - Title: `Frontend Developer`
  - Description: `We need a React expert...`
  - Location: `Mumbai, India`
  - Salary: `₹10-15 LPA`
  - Experience: `2-4 years`
  - Type: `Full Time`
  - Skills: Add `React`, `TypeScript`, `CSS`
  - Benefits: Add `Health Insurance`, `WFH`
- Click **"Post Job"**
- Should redirect to dashboard

#### 4. **Manage Applications**
- Go to: http://localhost:3000/hr/dashboard
- View applications
- Test actions:
  - ✅ Mark as Reviewed
  - ✅ Shortlist candidate
  - ✅ Reject candidate
- Verify status updates

---

## 🧪 Feature Testing Checklist

### Jobs Feature
- [ ] Jobs listing loads from API
- [ ] Search by title works
- [ ] Search by company works
- [ ] Location filter works
- [ ] Job type filter works
- [ ] Job cards display correctly
- [ ] Click navigates to details
- [ ] Job details show all info
- [ ] Skills display as badges
- [ ] Benefits list appears
- [ ] Apply modal opens
- [ ] Application submits successfully
- [ ] Success message shows

### Companies Feature
- [ ] Companies listing loads
- [ ] Search by name works
- [ ] Search by industry works
- [ ] Company cards show stats
- [ ] Click navigates to details
- [ ] Company details load
- [ ] Company jobs display
- [ ] Website link works

### Authentication
- [ ] Register form validates
- [ ] Register creates user
- [ ] Auto-login after register
- [ ] Login form validates
- [ ] Login authenticates
- [ ] Token stored in localStorage
- [ ] Role-based redirect works
- [ ] Logout clears token
- [ ] Protected routes work

### Candidate Dashboard
- [ ] Stats display correctly
- [ ] Applications list loads
- [ ] Application status shows
- [ ] Application details visible
- [ ] HR notes display
- [ ] Empty state shows
- [ ] Recommended jobs load

### HR Dashboard
- [ ] Stats display correctly
- [ ] Applications list loads
- [ ] Candidate info shows
- [ ] Status update works
- [ ] Action buttons work
- [ ] Post job link works

### Job Posting
- [ ] Form loads correctly
- [ ] All fields work
- [ ] Skills can be added
- [ ] Skills can be removed
- [ ] Benefits can be added
- [ ] Benefits can be removed
- [ ] Form validates
- [ ] Job posts successfully
- [ ] Redirects to dashboard

---

## 🐛 Common Issues & Solutions

### Issue 1: "Failed to fetch" error
**Cause:** Backend not running
**Solution:**
```powershell
cd backend
npm run start:dev
```

### Issue 2: No jobs showing
**Cause:** No jobs in database
**Solution:**
```powershell
.\CREATE_TEST_JOBS.ps1
```

### Issue 3: Application fails
**Cause:** Not logged in as CANDIDATE
**Solution:** Login with candidate account

### Issue 4: Can't post job
**Cause:** Not logged in as HR/COMPANY_ADMIN
**Solution:** Login with HR account

### Issue 5: Token expired
**Cause:** JWT token expired
**Solution:** Logout and login again

### Issue 6: Database error
**Cause:** PostgreSQL not running
**Solution:**
```powershell
Get-Service postgresql-x64-17
Start-Service postgresql-x64-17
```

---

## 📊 API Testing (PowerShell)

### Test Jobs API
```powershell
# Get all jobs
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method GET

# Get single job
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs/JOB_ID" -Method GET
```

### Test Companies API
```powershell
# Get all companies
Invoke-RestMethod -Uri "http://localhost:4000/api/companies" -Method GET

# Get single company
Invoke-RestMethod -Uri "http://localhost:4000/api/companies/COMPANY_ID" -Method GET
```

### Test Auth API
```powershell
# Register
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"test@test.com","password":"Test123!","name":"Test User","role":"CANDIDATE"}'

# Login
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"test@test.com","password":"Test123!"}'
$token = $response.access_token

# Get profile
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/profile" -Method GET -Headers @{Authorization="Bearer $token"}
```

---

## 🎯 Success Criteria

Your platform is working correctly if:

### ✅ Frontend
1. All pages load without errors
2. Navigation works smoothly
3. Forms submit successfully
4. Data displays correctly
5. Responsive on mobile/tablet/desktop
6. No console errors

### ✅ Backend
1. API responds on port 4000
2. All endpoints work
3. Authentication works
4. Database operations succeed
5. CORS allows frontend requests

### ✅ Integration
1. Frontend fetches data from backend
2. Forms submit to backend
3. Real-time updates work
4. Role-based access works
5. File uploads work (if implemented)

---

## 📱 Browser Testing

Test on:
- [ ] Chrome
- [ ] Firefox
- [ ] Edge
- [ ] Safari (if available)
- [ ] Mobile Chrome
- [ ] Mobile Safari

---

## 🚀 Performance Testing

### Check:
- [ ] Page load time < 3 seconds
- [ ] API response time < 500ms
- [ ] No memory leaks
- [ ] Images optimized
- [ ] Bundle size reasonable

---

## 🔐 Security Testing

### Verify:
- [ ] Passwords are hashed
- [ ] JWT tokens expire
- [ ] Protected routes work
- [ ] SQL injection prevented
- [ ] XSS prevented
- [ ] CORS configured correctly

---

## 📝 Test Data Summary

### Users Created:
1. **Candidate**: `candidate@test.com` / `Test123!`
2. **HR/Company Admin**: `company@joblomo.com` / `Test123!`
3. **Custom users**: As needed

### Jobs Created:
1. Senior Full Stack Developer
2. Product Designer
3. Backend Engineer
4. DevOps Engineer
5. Frontend Developer

### Companies Created:
1. Tech Innovations Inc

---

## 🎉 Final Checklist

Before considering testing complete:

- [ ] All 10+ pages tested
- [ ] All user roles tested
- [ ] All CRUD operations work
- [ ] No critical bugs
- [ ] Responsive design verified
- [ ] API integration verified
- [ ] Authentication works
- [ ] Error handling works
- [ ] Loading states work
- [ ] Empty states work

---

## 🚀 Next Steps After Testing

1. **Fix any bugs** found during testing
2. **Add more test data** for realistic testing
3. **Optimize performance** if needed
4. **Deploy to production** (Vercel/Netlify + Railway/Render)
5. **Set up monitoring** (Sentry, LogRocket)
6. **Add analytics** (Google Analytics, Mixpanel)

---

**Happy Testing! 🎊**

Your Joblomo platform is production-ready!
