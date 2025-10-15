# 👑 Joblomo Admin & Career Advisor Guide

## 🎯 Overview

As a **Super Admin**, you have full control over the Joblomo platform. You can:
- ✅ View all users, jobs, and companies
- ✅ Create and manage Career Advisors (agents)
- ✅ Monitor platform statistics
- ✅ Manage all system resources

**Career Advisors** are agents who help:
- ✅ Companies post jobs
- ✅ Candidates find suitable positions
- ✅ Manage company relationships
- ✅ Track placement success

---

## 🚀 Quick Start for Admin

### Step 1: Create Super Admin Account

Run this PowerShell command:
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"admin@joblomo.com","password":"Admin123!","name":"Super Admin","role":"SUPER_ADMIN"}'
```

### Step 2: Login as Admin

1. Go to: http://localhost:3000/login
2. Login with:
   - Email: `admin@joblomo.com`
   - Password: `Admin123!`
3. You'll be redirected to: http://localhost:3000/admin/dashboard

---

## 📊 Admin Dashboard Features

### Overview Stats
- **Total Users** - All registered users (Candidates, HR, Advisors)
- **Total Jobs** - All job postings
- **Total Companies** - All registered companies
- **Career Advisors** - Number of active advisors

### Tabs

#### 1. **All Users Tab**
- View all registered users
- See user roles and status
- Filter by role
- View join dates

#### 2. **All Jobs Tab**
- View every job on the platform
- See job status (Active, Draft, Paused, Closed)
- Click to view job details
- Monitor all postings

#### 3. **All Companies Tab**
- View all registered companies
- See company details
- Click to view company profile
- Monitor company activity

#### 4. **Career Advisors Tab**
- View all career advisors
- See advisor status
- Create new advisors
- Monitor advisor performance

---

## 👥 Creating Career Advisors

### Method 1: Via Admin Dashboard (Recommended)

1. Go to: http://localhost:3000/admin/dashboard
2. Click **"Create Career Advisor"** button
3. Fill in the form:
   - **Name**: Full name of the advisor
   - **Email**: Their login email
   - **Password**: Their login password
   - **Phone**: Contact number (optional)
   - **Specialization**: e.g., "Tech Hiring", "Sales Recruitment"
   - **Bio**: Brief description
4. Click **"Create Career Advisor"**
5. Advisor can now login!

### Method 2: Via API

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"advisor@joblomo.com","password":"Advisor123!","name":"Career Advisor","role":"CAREER_ADVISOR","phone":"+1234567890"}'
```

---

## 🎓 Career Advisor Dashboard

### Access
- URL: http://localhost:3000/advisor/dashboard
- Login with advisor credentials

### Features

#### Stats Overview
- Total jobs on platform
- Companies they can help
- Successful placements
- Candidates helped

#### Capabilities
1. **Post Jobs for Companies**
   - Click "Post Job for Company"
   - Fill in job details
   - Select company (if assigned)
   - Submit

2. **View All Jobs**
   - Browse all platform jobs
   - Monitor job status
   - Help candidates find matches

3. **View Companies**
   - See all registered companies
   - Understand company needs
   - Build relationships

4. **Help Candidates**
   - View candidate profiles
   - Recommend suitable jobs
   - Track placement success

---

## 🔐 Role-Based Access

### Super Admin
- **Access**: Everything
- **Dashboard**: `/admin/dashboard`
- **Can**:
  - View all users, jobs, companies
  - Create career advisors
  - Manage system settings
  - Monitor platform health

### Career Advisor
- **Access**: Jobs, Companies, Candidates
- **Dashboard**: `/advisor/dashboard`
- **Can**:
  - Post jobs for companies
  - Help candidates
  - View all jobs and companies
  - Track placements

### Company Admin
- **Access**: Own company data
- **Dashboard**: `/company/dashboard`
- **Can**:
  - Manage company profile
  - Post jobs
  - Add HR team members
  - View applications

### HR
- **Access**: Company jobs and applications
- **Dashboard**: `/hr/dashboard`
- **Can**:
  - Post jobs for their company
  - Manage applications
  - Shortlist/Reject candidates

### Candidate
- **Access**: Jobs, Applications
- **Dashboard**: `/candidate/dashboard`
- **Can**:
  - Browse jobs
  - Apply to jobs
  - Track applications
  - Save jobs

---

## 🧪 Testing Admin Features

### Test 1: Create Super Admin
```powershell
# Register admin
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"admin@joblomo.com","password":"Admin123!","name":"Super Admin","role":"SUPER_ADMIN"}'

# Login
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"admin@joblomo.com","password":"Admin123!"}'
$adminToken = $response.access_token
```

### Test 2: View All Users (Admin Only)
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/users" -Method GET -Headers @{Authorization="Bearer $adminToken"}
```

### Test 3: Create Career Advisor
```powershell
# Via API
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"advisor1@joblomo.com","password":"Advisor123!","name":"John Advisor","role":"CAREER_ADVISOR","phone":"+1234567890"}'

# Or use the UI at /admin/create-advisor
```

### Test 4: Login as Career Advisor
```powershell
# Login
$advisorResponse = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"advisor1@joblomo.com","password":"Advisor123!"}'
$advisorToken = $advisorResponse.access_token
```

### Test 5: Advisor Posts Job
```powershell
# Post job as advisor
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $advisorToken"} -Body '{"title":"Marketing Manager","description":"Great opportunity","location":"Delhi, India","salary":"₹12-18 LPA","experience":"3-5 years","type":"Full Time","skills":["Marketing","SEO","Content"],"benefits":["Health Insurance"]}'
```

---

## 📋 Admin Workflows

### Workflow 1: Onboard New Company

1. **Company registers** as COMPANY_ADMIN
2. **Admin reviews** company in dashboard
3. **Assign Career Advisor** (optional)
4. **Company posts jobs** or advisor helps them
5. **Monitor applications**

### Workflow 2: Create Career Advisor Team

1. **Admin creates advisors** via `/admin/create-advisor`
2. **Advisors login** to their dashboard
3. **Advisors help companies** post jobs
4. **Advisors help candidates** find jobs
5. **Track success metrics**

### Workflow 3: Monitor Platform Health

1. **Check admin dashboard** daily
2. **Review user growth**
3. **Monitor job postings**
4. **Track application rates**
5. **Identify issues early**

---

## 🎯 Career Advisor Best Practices

### For Advisors:

1. **Understand Company Needs**
   - Review company profiles
   - Understand their culture
   - Know their hiring goals

2. **Help Candidates**
   - Review candidate profiles
   - Match skills to jobs
   - Provide career guidance

3. **Post Quality Jobs**
   - Write clear descriptions
   - Set realistic requirements
   - Include benefits

4. **Track Success**
   - Monitor applications
   - Follow up on placements
   - Build relationships

---

## 📊 Admin Analytics (Future)

Coming soon:
- User growth charts
- Job posting trends
- Application conversion rates
- Advisor performance metrics
- Company engagement stats

---

## 🔧 Admin API Endpoints

### Users Management
```
GET /api/users - List all users (Admin only)
GET /api/users?role=CANDIDATE - Filter by role
PATCH /api/users/:id - Update user
DELETE /api/users/:id - Delete user (Admin only)
```

### System Stats
```
GET /api/stats - Platform statistics (Admin only)
GET /api/career-advisors - List all advisors
GET /api/career-advisors/:id/stats - Advisor performance
```

---

## 🚀 Quick Commands

### Create Admin
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"admin@joblomo.com","password":"Admin123!","name":"Super Admin","role":"SUPER_ADMIN"}'
```

### Create Advisor
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"advisor@joblomo.com","password":"Advisor123!","name":"Career Advisor","role":"CAREER_ADVISOR"}'
```

### View All Users (Admin)
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"admin@joblomo.com","password":"Admin123!"}'
$token = $response.access_token
Invoke-RestMethod -Uri "http://localhost:4000/api/users" -Method GET -Headers @{Authorization="Bearer $token"}
```

---

## 📱 Dashboard URLs

| Role | Dashboard URL |
|------|---------------|
| Super Admin | `/admin/dashboard` |
| Career Advisor | `/advisor/dashboard` |
| Company Admin | `/company/dashboard` |
| HR | `/hr/dashboard` |
| Candidate | `/candidate/dashboard` |

---

## ✅ Admin Checklist

### Initial Setup
- [ ] Create super admin account
- [ ] Login and verify dashboard access
- [ ] Create first career advisor
- [ ] Test advisor login
- [ ] Verify advisor can post jobs

### Daily Tasks
- [ ] Review new user registrations
- [ ] Monitor job postings
- [ ] Check application activity
- [ ] Review advisor performance
- [ ] Address any issues

### Weekly Tasks
- [ ] Analyze platform growth
- [ ] Review company feedback
- [ ] Optimize advisor assignments
- [ ] Plan improvements

---

## 🎉 Summary

You now have:
- ✅ **Super Admin Dashboard** - Full platform control
- ✅ **Career Advisor Creation** - Build your agent team
- ✅ **Career Advisor Dashboard** - Help users succeed
- ✅ **Company Admin Dashboard** - Company management
- ✅ **Role-based access** - Secure and organized

**All dashboards are production-ready!** 🚀

---

## 📞 Need Help?

- Check `COMPLETE_TESTING_GUIDE.md` for testing
- Review `PROJECT_SUMMARY.md` for overview
- See `QUICK_REFERENCE.md` for commands

**Happy Managing! 👑**
