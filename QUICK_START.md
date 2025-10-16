# 🚀 Quick Start Guide

## ✅ What's Already Done

- ✅ All dependencies installed
- ✅ Environment variables configured (`.env` file created)
- ✅ Database scripts ready
- ✅ Project structure complete

## 📋 Next Steps

### 1. Start MongoDB

You need MongoDB running. Choose one option:

#### Option A: Local MongoDB (Easiest)
```bash
# If MongoDB is installed as a service
net start MongoDB

# Or run mongod directly
mongod
```

**Don't have MongoDB?** Install it:
- Download: https://www.mongodb.com/try/download/community
- Or with Chocolatey: `choco install mongodb`

#### Option B: MongoDB Atlas (Cloud - No Installation)
1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a free cluster (M0)
3. Get connection string
4. Update `server/.env` with your Atlas connection string

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed instructions.

### 2. Check MongoDB Connection

```bash
cd server
npm run check-db
```

This will verify MongoDB is accessible.

### 3. Seed Sample Data (Recommended)

```bash
cd server
npm run seed
```

This creates:
- **Employer**: employer@techcorp.com / password123
- **Job Seeker**: john@example.com / password123
- **4 Sample Jobs**

### 4. Start the Application

```bash
# From the root Jobsootra directory
cd ..
npm run dev
```

This starts:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

### 5. Test the Application

1. Open http://localhost:3000
2. Click "Sign Up" or "Login"
3. Use sample credentials:
   - Employer: `employer@techcorp.com` / `password123`
   - Job Seeker: `john@example.com` / `password123`

## 🎯 Available Commands

### Root Directory
```bash
npm run dev          # Start both frontend and backend
npm run client       # Start frontend only
npm run server       # Start backend only
npm run install-all  # Install all dependencies
```

### Server Directory
```bash
npm run dev          # Start backend with nodemon
npm run seed         # Seed database with sample data
npm run check-db     # Check MongoDB connection
```

### Client Directory
```bash
npm run dev          # Start frontend dev server
npm run build        # Build for production
```

## 🔧 Troubleshooting

### MongoDB Connection Failed
- Make sure MongoDB is running
- Check `server/.env` has correct connection string
- Try `npm run check-db` to diagnose

### Port Already in Use
- Frontend (3000) or Backend (5000) port busy
- Change ports in:
  - Backend: `server/.env` (PORT variable)
  - Frontend: `client/vite.config.ts` (server.port)

### TypeScript Errors in IDE
- Restart TypeScript server in your IDE
- Or reload the window
- Dependencies are installed, IDE just needs to refresh

## 📚 Documentation

- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Detailed database configuration
- [README.md](./README.md) - Full project documentation

## 🎉 You're Ready!

Once MongoDB is running, just execute:
```bash
cd server
npm run seed
cd ..
npm run dev
```

Then visit http://localhost:3000 and start exploring!
