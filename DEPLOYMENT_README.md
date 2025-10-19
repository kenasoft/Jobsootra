# JobSootra - Modern Job Portal Platform

A full-stack job portal application with beautiful UI, built with Next.js, NestJS, and PostgreSQL.

![JobSootra](https://img.shields.io/badge/Status-Production%20Ready-success)
![Next.js](https://img.shields.io/badge/Next.js-13-black)
![NestJS](https://img.shields.io/badge/NestJS-10-red)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)

---

## 🌟 Features

### For Job Seekers:
- ✅ Browse and search jobs with advanced filters
- ✅ Apply for positions with resume upload
- ✅ Track application status
- ✅ Save favorite jobs
- ✅ Build comprehensive profile
- ✅ Get job recommendations

### For Employers:
- ✅ Post job listings
- ✅ Manage applications
- ✅ Review candidates
- ✅ Company profile management
- ✅ Analytics dashboard

### General:
- ✅ User authentication (JWT + OAuth)
- ✅ Role-based access control
- ✅ Modern, responsive dark theme UI
- ✅ Real-time notifications
- ✅ File uploads (Cloudinary)
- ✅ Email notifications

---

## 🚀 Tech Stack

### Frontend
- **Next.js 13** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **React Icons** - Icon library

### Backend
- **NestJS** - Node.js framework
- **PostgreSQL** - Database
- **Prisma** - ORM
- **JWT** - Authentication
- **Passport** - Auth strategies
- **Bcrypt** - Password hashing

### Infrastructure
- **Neon** - Serverless PostgreSQL (Free tier)
- **Hostinger** - Web hosting
- **Cloudinary** - File storage (Optional)
- **Resend** - Email service (Optional)

---

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL (local) OR Neon account (cloud - recommended)
- npm or yarn
- Git

---

## 🛠️ Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/jobsootra.git
cd jobsootra
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Set Up Database

**Option A: Use Neon (Recommended)**
- Follow `NEON_SETUP_GUIDE.md`
- Get your connection string
- Skip to step 4

**Option B: Local PostgreSQL**
```bash
# Create database
createdb joblomo

# Or using psql
psql -U postgres
CREATE DATABASE joblomo;
```

### 4. Configure Environment Variables

**Backend** (`backend/.env`):
```env
DATABASE_URL="postgresql://username:password@localhost:5432/joblomo?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
PORT=4000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

**Frontend** (`.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 5. Run Database Migrations

```bash
cd backend
npx prisma generate
npx prisma migrate dev
cd ..
```

### 6. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 7. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:4000/api
- **Prisma Studio:** `cd backend && npx prisma studio`

---

## 🚀 Production Deployment

### Quick Deployment Guide

1. **Set up Neon PostgreSQL** (5 minutes)
   - See `NEON_SETUP_GUIDE.md`

2. **Configure for production**
   - Update environment variables
   - See `HOSTINGER_DEPLOYMENT.md`

3. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Production ready"
   git push origin main
   ```

4. **Deploy to Hostinger**
   - Follow `HOSTINGER_DEPLOYMENT.md`

### Detailed Guides

- 📘 **[HOSTINGER_DEPLOYMENT.md](./HOSTINGER_DEPLOYMENT.md)** - Complete Hostinger deployment guide
- 📗 **[NEON_SETUP_GUIDE.md](./NEON_SETUP_GUIDE.md)** - Neon PostgreSQL setup

---

## 📁 Project Structure

```
jobsootra/
├── pages/                  # Next.js pages
│   ├── index.tsx          # Homepage
│   ├── jobs/              # Job listings
│   ├── login.tsx          # Authentication
│   └── ...
├── components/            # React components
├── backend/               # NestJS backend
│   ├── src/
│   │   ├── auth/         # Authentication module
│   │   ├── jobs/         # Jobs module
│   │   ├── users/        # Users module
│   │   └── ...
│   ├── prisma/           # Database schema
│   └── uploads/          # File uploads
├── public/               # Static assets
└── styles/               # Global styles
```

---

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user
- `POST /api/auth/logout` - Logout user

### Jobs
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (employer only)
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Applications
- `POST /api/applications` - Apply for job
- `GET /api/applications/my` - Get user's applications
- `GET /api/applications/job/:jobId` - Get job applications
- `PUT /api/applications/:id/status` - Update status

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar

---

## 🧪 Testing

### Run Tests

```bash
# Backend tests
cd backend
npm run test

# E2E tests
npm run test:e2e
```

---

## 📊 Database Schema

See `backend/prisma/schema.prisma` for the complete database schema.

**Main Models:**
- User (job seekers & employers)
- Job (job postings)
- Application (job applications)
- Company (employer profiles)
- Resume (job seeker resumes)

---

## 🔒 Security

- ✅ JWT authentication
- ✅ Password hashing with bcrypt
- ✅ CORS configuration
- ✅ Input validation
- ✅ SQL injection protection (Prisma)
- ✅ XSS protection
- ✅ Rate limiting (recommended for production)

---

## 🎨 UI/UX Features

- 🌙 Beautiful dark theme
- 🎨 Teal/cyan gradient accents
- 📱 Fully responsive design
- ⚡ Fast page loads
- 🔍 Advanced search and filters
- 💫 Smooth animations
- ♿ Accessible components

---

## 📈 Performance

- ⚡ Next.js optimizations
- 🗜️ Image optimization
- 📦 Code splitting
- 🚀 Fast API responses
- 💾 Database indexing
- 🔄 Connection pooling

---

## 🛠️ Development Tools

- **Prisma Studio** - Visual database editor
- **ESLint** - Code linting
- **Prettier** - Code formatting (recommended)
- **TypeScript** - Type checking

---

## 📝 Scripts Reference

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
```

### Backend
```bash
npm run start:dev    # Start development server
npm run build        # Build for production
npm run start:prod   # Start production server
npx prisma studio    # Open Prisma Studio
npx prisma migrate dev  # Run migrations
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🆘 Support

Need help? Check these resources:

- 📘 [Hostinger Deployment Guide](./HOSTINGER_DEPLOYMENT.md)
- 📗 [Neon Setup Guide](./NEON_SETUP_GUIDE.md)
- 📙 [Backend README](./backend/README.md)
- 💬 [Open an Issue](https://github.com/YOUR_USERNAME/jobsootra/issues)

---

## 🎯 Roadmap

- [ ] Advanced job recommendations (AI-powered)
- [ ] Video interviews
- [ ] Skill assessments
- [ ] Company reviews
- [ ] Salary insights
- [ ] Mobile app (React Native)

---

## 👏 Acknowledgments

Built with ❤️ using modern web technologies.

---

**Ready to deploy?** Follow the [Hostinger Deployment Guide](./HOSTINGER_DEPLOYMENT.md)! 🚀
