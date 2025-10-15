# Joblomo Platform - Complete Setup Guide

## 🎯 Project Overview

Joblomo is a comprehensive job platform with:
- **5 User Roles:** Super Admin, Career Advisors, Company Admins, HRs, Candidates
- **Modern UI:** Bento-style design with Deep Navy & Teal theme
- **Full-Stack:** NestJS backend + Next.js frontend
- **Scalable:** Ready for Hostinger deployment

---

## 📁 Project Structure

```
naukri-clone/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── auth/        # Authentication
│   │   ├── users/       # User management
│   │   ├── companies/   # Company module
│   │   ├── jobs/        # Job listings
│   │   ├── applications/# Applications
│   │   └── career-advisors/ # Advisor features
│   ├── prisma/          # Database schema
│   └── package.json
│
├── pages/               # Next.js frontend
├── components/          # React components
├── styles/              # Tailwind CSS
└── package.json
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or Supabase)
- Command Prompt (not PowerShell on Windows)

### Step 1: Backend Setup

```bash
cd backend
npm install
```

### Step 2: Database Configuration

1. Create a PostgreSQL database
2. Copy `.env.example` to `.env`
3. Update `DATABASE_URL` in `.env`:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/joblomo"
```

### Step 3: Run Database Migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

### Step 4: Start Backend

```bash
npm run start:dev
```

Backend will run on: `http://localhost:4000/api`

### Step 5: Frontend Setup

Open a new terminal:

```bash
cd ..
npm install
npm run dev
```

Frontend will run on: `http://localhost:3000`

---

## 👥 User Roles & Features

### 1. Super Admin (You)
- ✅ Manage all Career Advisors
- ✅ View platform analytics
- ✅ Manage all companies and users
- ✅ Platform settings

### 2. Career Advisor (Joblomo Agents)
- ✅ Assist companies with job postings
- ✅ Help candidates with resumes
- ✅ Advanced candidate search
- ✅ Performance tracking
- ✅ Assigned companies management

### 3. Company Admin
- ✅ Manage company profile
- ✅ Invite/manage HRs
- ✅ View all company jobs
- ✅ Company analytics

### 4. HR (Company Employee)
- ✅ Post jobs for their company
- ✅ View/manage applications
- ✅ Search candidates
- ✅ Interview scheduling

### 5. Candidate (Job Seeker)
- ✅ Create profile/resume
- ✅ Search & apply for jobs
- ✅ Track applications
- ✅ Save jobs
- ✅ Get job alerts

---

## 🗄️ Database Schema

### Key Models:
- **User** - Base user with role
- **CareerAdvisor** - Joblomo agents
- **Company** - Company profiles
- **HR** - Company HR managers
- **Candidate** - Job seekers
- **Job** - Job listings
- **Application** - Job applications
- **AdvisorActivity** - Advisor action logs

---

## 🔐 API Authentication

### Register
```bash
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "CANDIDATE"
}
```

### Login
```bash
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

Returns JWT token - use in headers:
```
Authorization: Bearer <token>
```

---

## 🎨 Frontend Pages (To Be Built)

### Public Pages
- ✅ Homepage (Done - Bento design)
- ⏳ Browse Jobs
- ⏳ Job Detail
- ⏳ Company Listings
- ⏳ Login/Register

### Candidate Dashboard
- ⏳ Profile Management
- ⏳ My Applications
- ⏳ Saved Jobs
- ⏳ Job Recommendations

### HR Dashboard
- ⏳ Post Job
- ⏳ Manage Jobs
- ⏳ View Applications
- ⏳ Candidate Search

### Company Admin Dashboard
- ⏳ Company Profile
- ⏳ Manage HRs
- ⏳ All Jobs
- ⏳ Analytics

### Career Advisor Dashboard
- ⏳ Assigned Companies
- ⏳ Post Jobs (for clients)
- ⏳ Candidate Database
- ⏳ Performance Metrics

### Super Admin Dashboard
- ⏳ Manage Advisors
- ⏳ Platform Analytics
- ⏳ User Management
- ⏳ System Settings

---

## 🚀 Deployment to Hostinger

### Backend Deployment

1. **Build the backend:**
```bash
cd backend
npm run build
```

2. **Upload to Hostinger:**
- Upload `dist/` folder
- Upload `node_modules/`
- Upload `.env` (with production values)
- Upload `package.json`

3. **Install PM2:**
```bash
npm install -g pm2
pm2 start dist/main.js --name joblomo-api
pm2 save
pm2 startup
```

4. **Set up database:**
- Use Hostinger's PostgreSQL
- Run migrations on production

### Frontend Deployment

1. **Build frontend:**
```bash
npm run build
```

2. **Upload to Hostinger:**
- Upload `.next/` folder
- Upload `public/` folder
- Upload `package.json`
- Set up Node.js app in Hostinger panel

---

## 📧 Email Configuration (Resend)

1. Sign up at resend.com
2. Get API key
3. Add to `.env`:
```env
RESEND_API_KEY="re_xxxxx"
```

---

## 📁 File Upload (Cloudinary)

1. Sign up at cloudinary.com
2. Get credentials
3. Add to `.env`:
```env
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

---

## 🔧 Development Commands

### Backend
```bash
npm run start:dev      # Start dev server
npm run build          # Build for production
npm run prisma:studio  # Open database GUI
npm run prisma:migrate # Run migrations
```

### Frontend
```bash
npm run dev            # Start dev server
npm run build          # Build for production
npm run start          # Start production server
```

---

## 📱 Future: Mobile App

### React Native Setup (Phase 2)
```bash
npx create-expo-app joblomo-mobile
cd joblomo-mobile
npm install
```

Mobile app will use the same NestJS API.

---

## 🎯 Next Steps

1. ✅ Backend structure created
2. ⏳ Complete authentication module
3. ⏳ Build all API endpoints
4. ⏳ Create frontend pages
5. ⏳ Integrate frontend with API
6. ⏳ Add file uploads
7. ⏳ Implement search & filters
8. ⏳ Testing
9. ⏳ Deploy to Hostinger

---

## 🆘 Troubleshooting

### PowerShell Script Errors
Use Command Prompt (cmd) instead of PowerShell.

### Database Connection Issues
Check your `DATABASE_URL` in `.env` file.

### Port Already in Use
```bash
# Kill process on port 4000
netstat -ano | findstr :4000
taskkill /PID <PID> /F
```

---

## 📞 Support

For issues or questions, refer to:
- NestJS Docs: https://docs.nestjs.com
- Prisma Docs: https://www.prisma.io/docs
- Next.js Docs: https://nextjs.org/docs

---

**Built with ❤️ for Joblomo - Jobs You Love More**
