# JobSootra (naukri-clone) - Hostinger Deployment Guide

Complete guide to deploy your JobSootra application to Hostinger.

## Prerequisites

1. Hostinger hosting account with Node.js support
2. Cloud PostgreSQL database (Neon recommended - free tier)
3. Git repository (GitHub)
4. Domain name (optional)

---

## Step 1: Set Up Cloud PostgreSQL Database (Neon - FREE)

### Why Neon?
- ✅ **100% FREE tier** (no credit card required)
- ✅ Serverless PostgreSQL
- ✅ 3 GB storage (plenty for your app)
- ✅ Works perfectly with Hostinger
- ✅ Auto-scaling and backups

### Create Neon Database:

1. **Go to:** https://neon.tech
2. **Sign up** with GitHub or Google (fastest)
3. **Create New Project:**
   - Project name: `jobsootra`
   - PostgreSQL version: 15 or 16
   - Region: Choose closest to your Hostinger server
4. **Get Connection String:**
   - Click "Connection Details"
   - Copy the connection string (looks like):
   ```
   postgresql://username:password@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```
5. **Save this connection string!** You'll need it for deployment.

---

## Step 2: Prepare Your Code for Deployment

### A. Update Backend Environment Variables

Create `backend/.env.production` file:

```env
# Database - Your Neon PostgreSQL connection string
DATABASE_URL="postgresql://username:password@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require"

# JWT Secret - Generate a strong random string
# Run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET="your_generated_super_secure_jwt_secret_key_here"

# App Configuration
PORT=4000
NODE_ENV=production

# Frontend URL - Your production domain
FRONTEND_URL="https://yourdomain.com"

# File Upload (Cloudinary) - Optional
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Email (Resend) - Optional
RESEND_API_KEY="your-resend-api-key"
```

### B. Update Frontend Environment Variables

Create `.env.production` in root:

```env
# Backend API URL - Your production backend URL
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

### C. Add Production Scripts

Update root `package.json` to add deployment scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "backend:build": "cd backend && npm run build",
    "backend:start": "cd backend && npm run start:prod",
    "install:all": "npm install && cd backend && npm install",
    "deploy:build": "npm run install:all && npm run build && npm run backend:build"
  }
}
```

---

## Step 3: Push to GitHub

### A. Create .gitignore (if not exists)

```
# Dependencies
node_modules/
backend/node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Next.js
.next/
out/
build/
dist/

# Production
backend/dist/

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env
.env*.local
backend/.env
.env.production

# Vercel
.vercel

# Uploads
backend/uploads/*
!backend/uploads/.gitkeep
```

### B. Git Commands

```powershell
cd C:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Initialize git if not already done
git init

# Add all files
git add .

# Commit
git commit -m "Production ready: JobSootra with Neon PostgreSQL"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/jobsootra.git

# Push
git branch -M main
git push -u origin main
```

---

## Step 4: Deploy to Hostinger

### Option A: Deploy via SSH (Recommended)

1. **Access Hostinger via SSH:**
   - Go to Hostinger control panel
   - Find SSH access details
   - Connect using terminal or PuTTY

2. **Clone Repository:**
   ```bash
   cd ~/public_html  # or your web root
   git clone https://github.com/YOUR_USERNAME/jobsootra.git
   cd jobsootra
   ```

3. **Install Dependencies:**
   ```bash
   npm run install:all
   ```

4. **Set Up Environment Variables:**
   ```bash
   # Backend
   cd backend
   cp .env.example .env
   nano .env  # Edit with your production values
   
   # Frontend
   cd ..
   cp .env.local.example .env.production
   nano .env.production  # Edit with your production values
   ```

5. **Run Database Migrations:**
   ```bash
   cd backend
   npx prisma migrate deploy
   npx prisma generate
   ```

6. **Build the Application:**
   ```bash
   cd ..
   npm run deploy:build
   ```

7. **Start the Application:**
   
   **Backend:**
   ```bash
   cd backend
   npm run start:prod &
   ```
   
   **Frontend:**
   ```bash
   cd ..
   npm start &
   ```

### Option B: Deploy via File Manager

1. **Build Locally:**
   ```powershell
   npm run deploy:build
   ```

2. **Upload via FTP:**
   - Upload entire project to Hostinger
   - Exclude: `node_modules/`, `.git/`, `.env`

3. **On Hostinger, install dependencies:**
   ```bash
   npm run install:all
   ```

4. **Configure and start**

---

## Step 5: Configure Hostinger Node.js Application

1. **In Hostinger Control Panel:**
   - Go to "Node.js" section
   - Create two Node.js applications:

### Backend Application:
- **Application root:** `/public_html/jobsootra/backend`
- **Application URL:** `api.yourdomain.com` or `/api`
- **Application startup file:** `dist/main.js`
- **Node.js version:** 18.x or higher
- **Port:** 4000 (or as assigned by Hostinger)

### Frontend Application:
- **Application root:** `/public_html/jobsootra`
- **Application URL:** `yourdomain.com`
- **Application startup file:** `.next/standalone/server.js`
- **Node.js version:** 18.x or higher
- **Port:** 3000 (or as assigned by Hostinger)

2. **Set Environment Variables** in Hostinger's Node.js app settings

3. **Start both applications**

---

## Step 6: Configure Domain & SSL

1. **Point Domain to Hostinger:**
   - Update DNS records
   - Add A record pointing to Hostinger IP

2. **Enable SSL:**
   - In Hostinger panel, go to SSL
   - Enable free Let's Encrypt SSL

3. **Configure Reverse Proxy** (if needed):
   - Frontend: Port 3000 → yourdomain.com
   - Backend: Port 4000 → yourdomain.com/api

---

## Step 7: Test Your Deployment

1. **Test Backend API:**
   ```bash
   curl https://yourdomain.com/api/health
   ```

2. **Test Frontend:**
   - Visit your domain in browser
   - Try registering/logging in
   - Test job posting and applications

---

## Troubleshooting

### Database Connection Issues
- Verify Neon connection string is correct
- Check if SSL mode is set to `require`
- Ensure Neon database is active

### Node.js Application Won't Start
- Check Node.js version (must be 18+)
- Verify all environment variables are set
- Check application logs in Hostinger panel
- Ensure Prisma migrations ran successfully

### Frontend Not Loading
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check if backend is running
- Clear browser cache

### Port Issues
- Hostinger may assign specific ports
- Update environment variables accordingly
- Check Hostinger documentation

---

## Maintenance

### Update Application
```bash
cd ~/public_html/jobsootra
git pull origin main
npm run install:all
npm run deploy:build
# Restart applications in Hostinger panel
```

### Database Backups
- Neon provides automatic backups
- Configure backup schedule in Neon dashboard

### View Logs
- Check Hostinger Node.js application logs
- Add logging to your application for debugging

---

## Cost Breakdown

| Service | Plan | Monthly Cost |
|---------|------|--------------|
| **Neon PostgreSQL** | Free Tier | $0 |
| **Hostinger** | Your plan | Varies |
| **Cloudinary** (Optional) | Free Tier | $0 |
| **Resend** (Optional) | Free Tier | $0 |

**Total:** Just your Hostinger hosting cost!

---

## Security Checklist

- [ ] Changed JWT_SECRET to a strong random value
- [ ] Database connection uses SSL
- [ ] Environment variables not committed to Git
- [ ] HTTPS enabled on domain
- [ ] CORS configured for production domain
- [ ] File upload limits configured
- [ ] Rate limiting enabled (if applicable)

---

## Support Resources

- **Neon Docs:** https://neon.tech/docs
- **Hostinger Support:** https://www.hostinger.com/tutorials
- **NestJS Docs:** https://docs.nestjs.com
- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs

---

## Need Help?

Check the following files in your project:
- `backend/README.md` - Backend setup guide
- `SETUP_GUIDE.md` - Local development setup
- `HOW_TO_START.md` - Quick start guide

---

**Good luck with your deployment!** 🚀
