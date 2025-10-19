# 🚀 Deployment Checklist for Hostinger

Follow this checklist step-by-step to deploy your Naukri Clone to Hostinger.

---

## ✅ Pre-Deployment Checklist

### 1. Database Setup (Neon PostgreSQL - FREE)
- [ ] Created Neon account at https://neon.tech
- [ ] Created new project named "jobsootra" or "naukri-clone"
- [ ] Selected PostgreSQL version 16
- [ ] Chose region closest to your location
- [ ] Copied connection string (starts with `postgresql://`)
- [ ] Saved connection string securely

### 2. Environment Variables
- [ ] Created `backend/.env.production` from template
- [ ] Added Neon DATABASE_URL
- [ ] Generated strong JWT_SECRET
- [ ] Updated FRONTEND_URL with your domain
- [ ] Created `.env.production` in root
- [ ] Updated NEXT_PUBLIC_API_URL

### 3. Code Preparation
- [ ] All code committed to Git
- [ ] Pushed to GitHub repository
- [ ] `.gitignore` excludes `.env` files
- [ ] No sensitive data in repository

---

## 🔧 Deployment Steps

### Step 1: Setup Neon Database (5 minutes)
```bash
# 1. Go to https://neon.tech and sign up
# 2. Create new project
# 3. Copy connection string
# 4. Save it for next steps
```

### Step 2: Configure Environment (10 minutes)

**Backend (.env.production):**
```env
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require"
JWT_SECRET="your-generated-secret-here"
PORT=4000
NODE_ENV=production
FRONTEND_URL="https://yourdomain.com"
```

**Frontend (.env.production):**
```env
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

### Step 3: Push to GitHub (5 minutes)
```bash
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
git add .
git commit -m "Production ready for Hostinger deployment"
git push origin main
```

### Step 4: Deploy to Hostinger (20 minutes)

**A. SSH into Hostinger:**
```bash
ssh your-username@your-hostinger-server.com
```

**B. Clone Repository:**
```bash
cd ~/public_html
git clone https://github.com/YOUR_USERNAME/naukri-clone.git
cd naukri-clone
```

**C. Install Dependencies:**
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

**D. Setup Environment Files:**
```bash
# Backend
cd backend
cp .env.production.example .env.production
nano .env.production  # Edit with your actual values

# Frontend
cd ..
cp .env.production.example .env.production
nano .env.production  # Edit with your actual values
```

**E. Run Database Migrations:**
```bash
cd backend
npx prisma generate
npx prisma migrate deploy
cd ..
```

**F. Build Applications:**
```bash
# Build frontend
npm run build

# Build backend
cd backend
npm run build
cd ..
```

**G. Start Applications:**
```bash
# Start backend (in background)
cd backend
npm run start:prod &

# Start frontend (in background)
cd ..
npm start &
```

### Step 5: Configure Hostinger Panel (10 minutes)

1. **Login to Hostinger Control Panel**

2. **Create Node.js Application for Backend:**
   - Go to "Node.js" section
   - Click "Create Application"
   - Application root: `/public_html/naukri-clone/backend`
   - Application startup file: `dist/main.js`
   - Node.js version: 18.x or higher
   - Port: 4000
   - Add environment variables from `.env.production`

3. **Create Node.js Application for Frontend:**
   - Click "Create Application"
   - Application root: `/public_html/naukri-clone`
   - Application startup file: `.next/standalone/server.js`
   - Node.js version: 18.x or higher
   - Port: 3000
   - Add environment variables from `.env.production`

4. **Start Both Applications**

### Step 6: Configure Domain & SSL (10 minutes)

1. **Point Domain:**
   - Update DNS A record to Hostinger IP
   - Wait for propagation (5-30 minutes)

2. **Enable SSL:**
   - In Hostinger panel → SSL
   - Enable Let's Encrypt SSL (FREE)

3. **Configure URLs:**
   - Frontend: `https://yourdomain.com`
   - Backend: `https://yourdomain.com/api`

---

## 🧪 Testing Checklist

### Backend API Tests
- [ ] Visit: `https://yourdomain.com/api/health`
- [ ] Should return: `{"status":"ok"}`
- [ ] Test login: POST to `/api/auth/login`
- [ ] Test registration: POST to `/api/auth/register`

### Frontend Tests
- [ ] Visit: `https://yourdomain.com`
- [ ] Homepage loads correctly
- [ ] Can navigate to Jobs page
- [ ] Can view job details
- [ ] Registration works
- [ ] Login works
- [ ] Dashboard loads after login

### Database Tests
- [ ] Login to Neon dashboard
- [ ] Check tables are created
- [ ] Verify data is being saved
- [ ] Test application submission

---

## 🔒 Security Checklist

- [ ] JWT_SECRET is strong and unique
- [ ] DATABASE_URL uses SSL (`?sslmode=require`)
- [ ] `.env` files are in `.gitignore`
- [ ] No sensitive data in Git repository
- [ ] HTTPS enabled on domain
- [ ] CORS configured for production domain only
- [ ] File upload limits configured
- [ ] Environment variables set in Hostinger panel

---

## 📊 Post-Deployment

### Monitor Your Application
- [ ] Check Hostinger application logs
- [ ] Monitor Neon database usage
- [ ] Test all features thoroughly
- [ ] Set up error monitoring (optional)

### Create Admin Account
```bash
# SSH into server
cd ~/public_html/naukri-clone
node backend/scripts/create-admin.js
```

### Seed Sample Data (Optional)
```bash
cd ~/public_html/naukri-clone/backend
npx prisma db seed
```

---

## 🆘 Troubleshooting

### Database Connection Failed
- Verify Neon connection string is correct
- Check if `?sslmode=require` is included
- Ensure Neon database is active
- Test connection from local machine first

### Application Won't Start
- Check Node.js version (must be 18+)
- Verify all dependencies installed
- Check application logs in Hostinger
- Ensure environment variables are set

### Frontend Not Loading
- Verify NEXT_PUBLIC_API_URL is correct
- Check if backend is running
- Clear browser cache
- Check browser console for errors

### 502 Bad Gateway
- Backend might not be running
- Check port configuration
- Restart applications in Hostinger panel

---

## 📞 Support Resources

- **Neon Docs:** https://neon.tech/docs
- **Hostinger Support:** https://www.hostinger.com/tutorials
- **NestJS Docs:** https://docs.nestjs.com
- **Next.js Docs:** https://nextjs.org/docs
- **Project Docs:** See `HOSTINGER_DEPLOYMENT.md`

---

## ✅ Deployment Complete!

Once all checkboxes are checked, your application is live! 🎉

**Your URLs:**
- Frontend: https://yourdomain.com
- Backend API: https://yourdomain.com/api
- Admin Panel: https://yourdomain.com/admin/dashboard-unified

---

**Need help? Check the detailed guide in `HOSTINGER_DEPLOYMENT.md`**
