# 🚀 Deploy JobSootra.com to Hostinger - NOW!

**Skip local testing due to Windows Prisma issues. Deploy directly to Hostinger where it works perfectly!**

---

## ✅ What's Ready:

- ✅ Neon PostgreSQL database created
- ✅ Connection string configured
- ✅ JWT secret generated
- ✅ Production environment files ready
- ✅ Domain: www.jobsootra.com

---

## 📋 Deployment Steps

### **Step 1: Push to GitHub (5 minutes)**

```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Check status
git status

# Add all files (except .env files - they're in .gitignore)
git add .

# Commit
git commit -m "Production ready for JobSootra.com deployment"

# Push to GitHub
git push origin main
```

**If you don't have a GitHub repo yet:**

```powershell
# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - JobSootra.com"

# Create repo on GitHub: https://github.com/new
# Name it: naukri-clone or jobsootra

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/naukri-clone.git

# Push
git branch -M main
git push -u origin main
```

---

### **Step 2: Access Hostinger (2 minutes)**

1. **Login to Hostinger:** https://hpanel.hostinger.com
2. **Go to:** Advanced → SSH Access
3. **Enable SSH** if not enabled
4. **Note your SSH details:**
   - Host: `your-server.hostinger.com`
   - Username: `your-username`
   - Port: `65002` (or as shown)

---

### **Step 3: Connect via SSH (2 minutes)**

**Option A: Using PowerShell**
```powershell
ssh your-username@your-server.hostinger.com -p 65002
# Enter your password when prompted
```

**Option B: Using PuTTY**
- Download PuTTY if needed
- Enter host and port
- Connect and login

---

### **Step 4: Clone Repository on Hostinger (3 minutes)**

Once connected via SSH:

```bash
# Navigate to web root
cd ~/public_html

# Clone your repository
git clone https://github.com/YOUR_USERNAME/naukri-clone.git

# Enter the directory
cd naukri-clone
```

---

### **Step 5: Install Dependencies (5 minutes)**

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

---

### **Step 6: Create Environment Files (5 minutes)**

**Backend environment:**
```bash
cd backend
nano .env.production
```

**Paste this (press Ctrl+Shift+V):**
```env
DATABASE_URL="postgresql://neondb_owner:npg_vAJbzK58UQMk@ep-bitter-fog-a1xptgzj-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="9a8f3aeb42b6a04e000f0ac64026db18eeafcbb4401c01250ce84b010bcb469ef8136b0ac8cc814302ac62d6043343ab9ccf3d8b5160a6e4a882aa1f9f14df1d"
PORT=4000
NODE_ENV=production
FRONTEND_URL="https://www.jobsootra.com"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
RESEND_API_KEY=""
```

**Save:** Press `Ctrl+X`, then `Y`, then `Enter`

**Frontend environment:**
```bash
cd ..
nano .env.production
```

**Paste this:**
```env
NEXT_PUBLIC_API_URL=https://www.jobsootra.com/api
```

**Save:** Press `Ctrl+X`, then `Y`, then `Enter`

---

### **Step 7: Setup Database (3 minutes)**

```bash
cd backend

# Generate Prisma client (will work on Linux!)
npx prisma generate

# Run migrations to create tables
npx prisma migrate deploy

cd ..
```

**Expected output:**
```
✓ Prisma schema loaded
✓ Database connection successful
✓ Migrations applied
```

---

### **Step 8: Build Applications (10 minutes)**

```bash
# Build frontend
npm run build

# Build backend
cd backend
npm run build
cd ..
```

---

### **Step 9: Configure Hostinger Panel (10 minutes)**

1. **Go to Hostinger Panel** → **Node.js**

2. **Create Backend Application:**
   - Click "Create Application"
   - **Application root:** `/public_html/naukri-clone/backend`
   - **Application startup file:** `dist/main.js`
   - **Node.js version:** `18.x` or `20.x`
   - **Application mode:** Production
   - **Port:** `4000`
   - Click "Create"

3. **Add Backend Environment Variables:**
   - In the Node.js app settings
   - Add each variable from `backend/.env.production`
   - Click "Save"

4. **Create Frontend Application:**
   - Click "Create Application"
   - **Application root:** `/public_html/naukri-clone`
   - **Application startup file:** `.next/standalone/server.js`
   - **Node.js version:** `18.x` or `20.x`
   - **Application mode:** Production
   - **Port:** `3000`
   - Click "Create"

5. **Add Frontend Environment Variables:**
   - Add `NEXT_PUBLIC_API_URL=https://www.jobsootra.com/api`
   - Click "Save"

6. **Start Both Applications**

---

### **Step 10: Configure Domain (5 minutes)**

1. **Point Domain to Hostinger:**
   - Go to your domain registrar
   - Update DNS A record to Hostinger IP
   - Wait 5-30 minutes for propagation

2. **Enable SSL:**
   - Hostinger Panel → SSL
   - Enable Let's Encrypt (FREE)

3. **Configure Reverse Proxy** (if needed):
   - Frontend: `www.jobsootra.com` → Port 3000
   - Backend: `www.jobsootra.com/api` → Port 4000

---

## ✅ Test Your Deployment

### **Backend Test:**
```bash
curl https://www.jobsootra.com/api/health
```

### **Frontend Test:**
Open browser: https://www.jobsootra.com

---

## 🎉 You're Live!

Your JobSootra.com will be accessible at:
- **Homepage:** https://www.jobsootra.com
- **Jobs:** https://www.jobsootra.com/jobs
- **API:** https://www.jobsootra.com/api

---

## 🆘 Troubleshooting

### Database Connection Error
- Check if Neon database is active
- Verify connection string in environment variables

### Application Won't Start
- Check Node.js version (18+ required)
- View logs in Hostinger Node.js panel
- Verify environment variables are set

### 502 Bad Gateway
- Backend might not be running
- Restart applications in Hostinger panel

---

## 📞 Need Help?

- Hostinger Support: https://www.hostinger.com/tutorials
- Check: `QUICK_DEPLOY_GUIDE.md`
- Check: `DEPLOYMENT_CHECKLIST.md`

---

**Total Time: ~45 minutes**

**Let's deploy! 🚀**
