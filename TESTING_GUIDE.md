# 🧪 Joblomo - Complete Testing Guide

## 🎯 Overview

This guide will help you test the complete Joblomo platform (Backend + Frontend).

---

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or Supabase)
- Command Prompt (not PowerShell on Windows)

---

## 🚀 Step-by-Step Setup

### **Step 1: Setup Backend**

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your database URL
# DATABASE_URL="postgresql://username:password@localhost:5432/joblomo"
# JWT_SECRET="your-secret-key"

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start backend server
npm run start:dev
```

**Backend should now be running on:** `http://localhost:4000/api`

---

### **Step 2: Setup Frontend**

Open a **new terminal** (keep backend running):

```bash
# Navigate to project root
cd ..

# Create frontend environment file
cp .env.local.example .env.local

# Install dependencies (if not already done)
npm install

# Start frontend
npm run dev
```

**Frontend should now be running on:** `http://localhost:3000`

---

## ✅ Testing Checklist

### **1. Test Homepage**

1. Open `http://localhost:3000`
2. ✅ Check if Bento design loads
3. ✅ Verify "Login" and "Get Started" buttons work
4. ✅ Check responsive design (resize browser)

---

### **2. Test Registration**

1. Click "Get Started" or go to `http://localhost:3000/register`
2. Fill in the form:
   - **Name:** Test User
   - **Email:** test@example.com
   - **Password:** password123
   - **Role:** Job Seeker
3. Click "Create Account"
4. ✅ Should redirect to Candidate Dashboard
5. ✅ Check if token is saved (open DevTools > Application > Local Storage)

---

### **3. Test Login**

1. Logout (if logged in)
2. Go to `http://localhost:3000/login`
3. Enter credentials:
   - **Email:** test@example.com
   - **Password:** password123
4. Click "Sign In"
5. ✅ Should redirect to appropriate dashboard based on role

---

### **4. Test API Endpoints (Using Browser DevTools)**

Open DevTools Console and run:

```javascript
// Test registration
fetch('http://localhost:4000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'newuser@example.com',
    password: 'password123',
    name: 'New User',
    role: 'CANDIDATE'
  })
}).then(r => r.json()).then(console.log);

// Test login
fetch('http://localhost:4000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'password123'
  })
}).then(r => r.json()).then(console.log);

// Test get jobs (no auth required)
fetch('http://localhost:4000/api/jobs')
  .then(r => r.json())
  .then(console.log);
```

---

### **5. Test Different User Roles**

Create users with different roles to test dashboards:

#### **A. Candidate (Job Seeker)**
- Register as "Job Seeker"
- Should see: Job search, applications, saved jobs

#### **B. Company Admin**
- Register as "Company / Employer"
- Should see: Company profile, invite HRs, manage jobs

#### **C. HR (Manually create via API)**
```javascript
// First create a company, then invite HR
// This requires Company Admin authentication
```

#### **D. Career Advisor (Super Admin only)**
- Only Super Admin can create Career Advisors
- Requires database access to manually set role

#### **E. Super Admin (Manually set in database)**
```sql
-- Connect to your database and run:
UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = 'admin@joblomo.com';
```

---

## 🔍 Testing Scenarios

### **Scenario 1: Job Seeker Journey**

1. ✅ Register as Candidate
2. ✅ Browse jobs on homepage
3. ✅ Search for jobs
4. ✅ View job details
5. ✅ Apply to a job
6. ✅ Track application status
7. ✅ Save jobs for later

### **Scenario 2: Company Journey**

1. ✅ Register as Company Admin
2. ✅ Complete company profile
3. ✅ Invite HR team members
4. ✅ Post a job
5. ✅ View applications
6. ✅ Update application status

### **Scenario 3: HR Journey**

1. ✅ Login as HR (invited by company)
2. ✅ Post jobs for company
3. ✅ Review applications
4. ✅ Shortlist candidates
5. ✅ Schedule interviews

### **Scenario 4: Career Advisor Journey**

1. ✅ Login as Career Advisor
2. ✅ View assigned companies
3. ✅ Post jobs on behalf of companies
4. ✅ Search candidates
5. ✅ Track performance metrics

### **Scenario 5: Super Admin Journey**

1. ✅ Login as Super Admin
2. ✅ View all users
3. ✅ Manage Career Advisors
4. ✅ Assign advisors to companies
5. ✅ Platform analytics

---

## 🐛 Common Issues & Solutions

### **Issue 1: Backend won't start**
**Error:** `Cannot find module '@nestjs/common'`

**Solution:**
```bash
cd backend
npm install
```

---

### **Issue 2: Database connection error**
**Error:** `Can't reach database server`

**Solution:**
- Check if PostgreSQL is running
- Verify `DATABASE_URL` in `backend/.env`
- Test connection: `npm run prisma:studio`

---

### **Issue 3: Frontend can't connect to backend**
**Error:** `Failed to fetch` or CORS error

**Solution:**
- Ensure backend is running on port 4000
- Check `.env.local` has correct `NEXT_PUBLIC_API_URL`
- Verify CORS is enabled in backend (already configured)

---

### **Issue 4: PowerShell script errors**
**Error:** `running scripts is disabled`

**Solution:**
Use Command Prompt (cmd) instead of PowerShell

---

### **Issue 5: Port already in use**
**Error:** `Port 3000 is already in use`

**Solution:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
npm run dev -- -p 3001
```

---

## 📊 API Testing with Postman

### **Import this collection:**

1. Create new request: `POST http://localhost:4000/api/auth/register`
2. Body (JSON):
```json
{
  "email": "test@example.com",
  "password": "password123",
  "name": "Test User",
  "role": "CANDIDATE"
}
```

3. Save the returned `token`
4. Use token in headers for protected routes:
```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## ✅ Success Criteria

### **Backend:**
- ✅ Server starts without errors
- ✅ Database migrations run successfully
- ✅ API endpoints respond correctly
- ✅ Authentication works (register/login)
- ✅ Role-based access control works

### **Frontend:**
- ✅ Homepage loads with Bento design
- ✅ Login/Register pages work
- ✅ Authentication flow works
- ✅ Redirects to correct dashboard by role
- ✅ API calls work from frontend

---

## 🎉 Next Steps After Testing

Once everything works:

1. **Add More Features:**
   - Job search filters
   - File uploads (resumes)
   - Email notifications
   - Real-time updates

2. **Deploy to Hostinger:**
   - Follow `FINAL_STATUS.md` deployment guide
   - Set up production database
   - Configure environment variables

3. **Mobile App:**
   - Use same backend API
   - Build with React Native

---

## 📞 Quick Reference

### **URLs:**
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000/api`
- Prisma Studio: `http://localhost:5555` (run `npm run prisma:studio`)

### **Default Test Credentials:**
Create these during testing:
- **Candidate:** candidate@test.com / password123
- **Company:** company@test.com / password123
- **HR:** hr@test.com / password123

### **API Endpoints:**
- Auth: `/api/auth/register`, `/api/auth/login`
- Jobs: `/api/jobs` (GET, POST, PATCH, DELETE)
- Applications: `/api/applications`
- Companies: `/api/companies`
- Users: `/api/users`

---

## 🎯 Testing Complete!

If all tests pass, your Joblomo platform is ready for:
- ✅ Production deployment
- ✅ Adding more features
- ✅ Mobile app development
- ✅ Real users!

**Congratulations! 🎉**
