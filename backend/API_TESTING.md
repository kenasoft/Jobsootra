# Joblomo API Testing Guide

## Prerequisites
- Backend server running on `http://localhost:4000`
- Frontend running on `http://localhost:3000`

## Quick Start Commands

### 1. Setup Backend
```bash
# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Run migrations (creates database and tables)
npm run prisma:migrate

# Start development server
npm run start:dev
```

### 2. Verify Backend is Running
Open browser: `http://localhost:4000/api`

---

## API Endpoints Testing

### Authentication

#### 1. Register a New User (Candidate)
```bash
POST http://localhost:4000/api/auth/register
Content-Type: application/json

{
  "email": "candidate@test.com",
  "password": "Test123!",
  "name": "John Doe",
  "role": "CANDIDATE",
  "phone": "+1234567890"
}
```

#### 2. Register Company Admin
```bash
POST http://localhost:4000/api/auth/register
Content-Type: application/json

{
  "email": "company@test.com",
  "password": "Test123!",
  "name": "Tech Corp Admin",
  "role": "COMPANY_ADMIN"
}
```

#### 3. Login
```bash
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "candidate@test.com",
  "password": "Test123!"
}
```

**Response:** You'll get an `access_token`. Copy this for authenticated requests.

#### 4. Get Profile (Requires Authentication)
```bash
GET http://localhost:4000/api/auth/profile
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

### Users Management

#### 1. Get All Users (Admin only)
```bash
GET http://localhost:4000/api/users
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### 2. Get User by ID
```bash
GET http://localhost:4000/api/users/:userId
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### 3. Update User
```bash
PATCH http://localhost:4000/api/users/:userId
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+9876543210"
}
```

---

### Companies

#### 1. Create Company Profile (Company Admin only)
```bash
POST http://localhost:4000/api/companies
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "name": "Tech Innovations Inc",
  "description": "Leading technology company",
  "industry": "Technology",
  "size": "51-200",
  "location": "San Francisco, CA",
  "website": "https://techinnovations.com"
}
```

#### 2. Get All Companies
```bash
GET http://localhost:4000/api/companies
```

#### 3. Get Company by ID
```bash
GET http://localhost:4000/api/companies/:companyId
```

#### 4. Update Company
```bash
PATCH http://localhost:4000/api/companies/:companyId
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "description": "Updated company description",
  "size": "201-500"
}
```

---

### Jobs

#### 1. Create Job (Company Admin/HR/Career Advisor)
```bash
POST http://localhost:4000/api/jobs
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "title": "Senior Full Stack Developer",
  "description": "We are looking for an experienced full stack developer...",
  "location": "Remote",
  "salary": "$120,000 - $150,000",
  "experience": "5+ years",
  "type": "Full Time",
  "skills": ["React", "Node.js", "TypeScript", "PostgreSQL"],
  "benefits": ["Health Insurance", "401k", "Remote Work"]
}
```

#### 2. Get All Jobs
```bash
GET http://localhost:4000/api/jobs
```

#### 3. Get Job by ID
```bash
GET http://localhost:4000/api/jobs/:jobId
```

#### 4. Update Job Status
```bash
PATCH http://localhost:4000/api/jobs/:jobId
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "status": "PAUSED"
}
```

---

### Applications

#### 1. Apply for Job (Candidate only)
```bash
POST http://localhost:4000/api/applications
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "jobId": "job-id-here",
  "coverLetter": "I am very interested in this position...",
  "resumeUrl": "https://example.com/resume.pdf"
}
```

#### 2. Get My Applications (Candidate)
```bash
GET http://localhost:4000/api/applications/my-applications
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### 3. Get Applications for a Job (Company/HR)
```bash
GET http://localhost:4000/api/applications/job/:jobId
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### 4. Update Application Status (Company/HR)
```bash
PATCH http://localhost:4000/api/applications/:applicationId
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "status": "SHORTLISTED",
  "notes": "Great candidate, schedule interview"
}
```

---

## Testing with cURL (Windows PowerShell)

### Register User
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"test@test.com","password":"Test123!","name":"Test User","role":"CANDIDATE"}'
```

### Login
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"test@test.com","password":"Test123!"}'
$token = $response.access_token
```

### Get Profile
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/profile" -Method GET -Headers @{Authorization="Bearer $token"}
```

---

## Testing with Browser Extensions

### Recommended Tools:
1. **Postman** - Full-featured API testing
2. **Thunder Client** (VS Code Extension) - Lightweight API client
3. **REST Client** (VS Code Extension) - Test APIs directly in VS Code

---

## Common Issues & Solutions

### 1. Database Connection Error
- Ensure PostgreSQL is running
- Check `.env` file has correct credentials
- Verify database `joblomo` exists

### 2. Port Already in Use
```bash
# Check what's using port 4000
netstat -ano | findstr :4000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### 3. CORS Errors
- Backend CORS is configured for `http://localhost:3000`
- If frontend runs on different port, update `.env` FRONTEND_URL

### 4. Authentication Errors
- Ensure you're including the Bearer token in Authorization header
- Token format: `Authorization: Bearer YOUR_ACCESS_TOKEN`

---

## User Roles & Permissions

| Role | Can Do |
|------|--------|
| **SUPER_ADMIN** | Full system access |
| **CAREER_ADVISOR** | Post jobs, manage companies, help candidates |
| **COMPANY_ADMIN** | Create company, post jobs, manage applications |
| **HR** | Post jobs for their company, manage applications |
| **CANDIDATE** | Apply for jobs, save jobs, manage profile |

---

## Database Management

### View Database in Prisma Studio
```bash
npm run prisma:studio
```
Opens GUI at `http://localhost:5555`

### Reset Database (WARNING: Deletes all data)
```bash
npx prisma migrate reset
```

---

## Next Steps

1. ✅ Start backend server
2. ✅ Register test users with different roles
3. ✅ Create company profiles
4. ✅ Post some jobs
5. ✅ Apply for jobs as candidate
6. ✅ Test application management

Happy Testing! 🚀
