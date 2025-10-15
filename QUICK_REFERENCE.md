# 🚀 Joblomo - Quick Reference Card

## ⚡ Quick Start Commands

### Start Everything
```powershell
# Terminal 1 - Backend
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npm run start:dev

# Terminal 2 - Frontend
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
npm run dev

# Terminal 3 - Create Test Data (optional)
.\CREATE_TEST_JOBS.ps1
```

### Access URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api
- **Prisma Studio**: http://localhost:5555 (run `npm run prisma:studio` in backend)

---

## 📱 All Pages

| Page | URL | Access |
|------|-----|--------|
| Landing | `/` | Public |
| Jobs Listing | `/jobs` | Public |
| Job Details | `/jobs/[id]` | Public |
| Companies | `/companies` | Public |
| Company Details | `/companies/[id]` | Public |
| Login | `/login` | Public |
| Register | `/register` | Public |
| Candidate Dashboard | `/candidate/dashboard` | Candidate only |
| HR Dashboard | `/hr/dashboard` | HR only |
| Post Job | `/hr/post-job` | HR/Company Admin |

---

## 👥 User Roles & Credentials

### Test Accounts
```
Candidate:
  Email: candidate@test.com
  Password: Test123!

HR/Company Admin:
  Email: company@joblomo.com
  Password: Test123!
```

### Role Capabilities
- **CANDIDATE**: Browse jobs, apply, track applications
- **HR**: Post jobs, manage applications
- **COMPANY_ADMIN**: Full company management
- **CAREER_ADVISOR**: Help candidates, post jobs
- **SUPER_ADMIN**: Full system access

---

## 🔧 Common Commands

### Backend
```powershell
cd backend

# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start dev server
npm run start:dev

# Open Prisma Studio
npm run prisma:studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Frontend
```powershell
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

---

## 🌐 API Endpoints Cheat Sheet

### Auth
```
POST /api/auth/register - Register
POST /api/auth/login - Login
GET  /api/auth/profile - Get profile (auth required)
```

### Jobs
```
GET    /api/jobs - List jobs
GET    /api/jobs/:id - Get job
POST   /api/jobs - Create job (HR/Admin)
PATCH  /api/jobs/:id - Update job
DELETE /api/jobs/:id - Delete job
```

### Companies
```
GET   /api/companies - List companies
GET   /api/companies/:id - Get company
POST  /api/companies - Create company
PATCH /api/companies/:id - Update company
```

### Applications
```
GET   /api/applications - My applications
POST  /api/applications - Apply to job
PATCH /api/applications/:id - Update status
```

---

## 🧪 Quick API Tests (PowerShell)

### Register User
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"test@test.com","password":"Test123!","name":"Test User","role":"CANDIDATE"}'
```

### Login & Get Token
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"test@test.com","password":"Test123!"}'
$token = $response.access_token
```

### Get Jobs
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method GET
```

### Create Job (with auth)
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/jobs" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Developer","description":"Great job","location":"Remote","salary":"₹10-15 LPA","experience":"2-4 years","type":"Full Time","skills":["React"],"benefits":["WFH"]}'
```

---

## 🐛 Troubleshooting

### Backend won't start
```powershell
# Check PostgreSQL
Get-Service postgresql-x64-17

# Start if stopped
Start-Service postgresql-x64-17

# Check .env file
cat backend\.env
```

### Frontend errors
```powershell
# Clear cache
rm -r .next
rm -r node_modules
npm install
npm run dev
```

### Database issues
```powershell
cd backend

# Reset database
npx prisma migrate reset

# Regenerate client
npm run prisma:generate
```

### Port already in use
```powershell
# Find process on port 4000
netstat -ano | findstr :4000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

---

## 📊 Database Quick Access

### Prisma Studio
```powershell
cd backend
npm run prisma:studio
# Opens http://localhost:5555
```

### Direct SQL
```powershell
# Connect to database
psql -U postgres -d joblomo

# List tables
\dt

# View users
SELECT * FROM "User";

# Exit
\q
```

---

## 🎨 UI Components Used

- **Layout**: Bento grids, flexbox, grid
- **Colors**: Teal, Cyan, Slate
- **Effects**: Gradients, glassmorphism, shadows
- **Animations**: Hover, scale, translate
- **Icons**: React Icons (Feather)
- **Forms**: Input, textarea, select, button
- **Feedback**: Loading, empty states, modals

---

## 🔐 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/joblomo?schema=public"
JWT_SECRET="joblomo-secret-key-2024"
PORT=4000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:4000/api"
```

---

## 📝 File Locations

### Important Files
```
backend/.env - Backend config
backend/prisma/schema.prisma - Database schema
lib/api.ts - API client
context/AuthContext.tsx - Auth context
pages/ - All pages
```

### Documentation
```
PROJECT_SUMMARY.md - Complete overview
PAGES_BUILT.md - All pages list
COMPLETE_TESTING_GUIDE.md - Testing guide
HOW_TO_START.md - Setup guide
CREATE_TEST_JOBS.ps1 - Test data script
```

---

## ✅ Pre-Deployment Checklist

- [ ] All features tested
- [ ] No console errors
- [ ] Environment variables set
- [ ] Database migrated
- [ ] Build succeeds
- [ ] API endpoints work
- [ ] Authentication works
- [ ] Responsive design verified

---

## 🚀 Deployment Commands

### Vercel (Frontend)
```bash
npm run build
vercel deploy --prod
```

### Railway (Backend)
```bash
railway login
railway init
railway up
```

---

## 📞 Quick Help

**Issue**: Can't login
**Fix**: Check credentials, verify backend is running

**Issue**: No jobs showing
**Fix**: Run `.\CREATE_TEST_JOBS.ps1`

**Issue**: Application fails
**Fix**: Ensure logged in as CANDIDATE

**Issue**: Can't post job
**Fix**: Ensure logged in as HR/COMPANY_ADMIN

---

## 🎯 Testing Workflow

1. Start backend & frontend
2. Create test data
3. Register as candidate
4. Browse and apply to jobs
5. Register as HR
6. Create company
7. Post jobs
8. Manage applications

---

**Keep this card handy for quick reference! 📌**
