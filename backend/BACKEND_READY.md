# 🎉 Backend is Running Successfully!

Your Joblomo backend is now running on: **http://localhost:4000**

## ✅ What's Working

- ✅ PostgreSQL database connected
- ✅ Database migrations completed
- ✅ NestJS server running on port 4000
- ✅ CORS enabled for frontend (http://localhost:3000)
- ✅ All API endpoints ready

---

## 🧪 Test Your Backend

### Health Check
```bash
# Browser or PowerShell
http://localhost:4000/api
```

### Test Authentication Endpoints

#### 1. Register a New User
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"email":"test@example.com","password":"Test123!","name":"Test User","role":"CANDIDATE"}'
```

#### 2. Login
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"test@example.com","password":"Test123!"}'
```

---

## 📋 Available API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires auth)

### Users (`/api/users`)
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Companies (`/api/companies`)
- `GET /api/companies` - Get all companies
- `POST /api/companies` - Create company (Company Admin only)
- `GET /api/companies/:id` - Get company by ID
- `PATCH /api/companies/:id` - Update company

### Jobs (`/api/jobs`)
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create job (Company/HR/Advisor)
- `GET /api/jobs/:id` - Get job by ID
- `PATCH /api/jobs/:id` - Update job

### Applications (`/api/applications`)
- `POST /api/applications` - Apply for job (Candidate)
- `GET /api/applications/my-applications` - Get my applications
- `GET /api/applications/job/:jobId` - Get applications for job
- `PATCH /api/applications/:id` - Update application status

### Career Advisors (`/api/career-advisors`)
- `GET /api/career-advisors` - Get all advisors
- `GET /api/career-advisors/:id` - Get advisor by ID

---

## 🔗 Connect Frontend to Backend

Your frontend should now be able to connect! The backend is configured to accept requests from:
- `http://localhost:3000`

Make sure your frontend API calls point to:
```javascript
const API_URL = 'http://localhost:4000/api';
```

---

## 🛠️ Useful Commands

### View Database in Prisma Studio
```bash
npm run prisma:studio
```
Opens at: http://localhost:5555

### Restart Backend
```bash
npm run start:dev
```

### Check Logs
The backend terminal will show all requests and errors in real-time.

---

## 🎯 Next Steps

1. ✅ Backend is running
2. ✅ Frontend is running (http://localhost:3000)
3. 🔄 Try signing up from your frontend
4. 🔄 Test login functionality
5. 🔄 Create jobs and applications

---

## 📝 Database Credentials

- **Host**: localhost
- **Port**: 5432
- **Database**: joblomo
- **Username**: postgres
- **Password**: Salesforce6363

---

## 🚨 Troubleshooting

### If backend stops working:
```bash
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npm run start:dev
```

### If database connection fails:
Check that PostgreSQL service is running:
```powershell
Get-Service postgresql-x64-17
```

---

**Happy Coding! 🚀**
