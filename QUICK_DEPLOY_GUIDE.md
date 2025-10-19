# 🚀 Quick Deployment Guide - Naukri Clone to Hostinger

**Time Required:** ~45 minutes  
**Cost:** $0 (using free tiers)

---

## 📋 What You Need

- ✅ Hostinger account with Node.js support
- ✅ GitHub account
- ✅ Your domain name (or use Hostinger subdomain)
- ✅ 45 minutes of your time

---

## 🎯 Step-by-Step Guide

### **Step 1: Create FREE Database (5 min)**

1. Open browser → https://neon.tech
2. Click "**Sign Up**" → Choose **GitHub** (fastest)
3. Click "**Create a project**"
   - Name: `naukri-clone`
   - PostgreSQL: `16`
   - Region: Choose closest (Mumbai for India)
4. **COPY** the connection string (looks like):
   ```
   postgresql://username:password@ep-xxx.neon.tech/neondb?sslmode=require
   ```
5. **SAVE IT** - You'll need this!

---

### **Step 2: Configure Environment (10 min)**

1. **Open Terminal** in your project:
   ```powershell
   cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
   ```

2. **Run setup script:**
   ```powershell
   .\deploy-setup.ps1
   ```
   - This will generate a JWT secret
   - **COPY** the JWT secret shown

3. **Create backend production file:**
   ```powershell
   cd backend
   copy .env.production.example .env.production
   notepad .env.production
   ```

4. **Edit `backend\.env.production`:**
   ```env
   DATABASE_URL="<PASTE YOUR NEON CONNECTION STRING HERE>"
   JWT_SECRET="<PASTE THE GENERATED JWT SECRET HERE>"
   PORT=4000
   NODE_ENV=production
   FRONTEND_URL="https://yourdomain.com"
   ```
   Save and close.

5. **Create frontend production file:**
   ```powershell
   cd ..
   copy .env.production.example .env.production
   notepad .env.production
   ```

6. **Edit `.env.production`:**
   ```env
   NEXT_PUBLIC_API_URL=https://yourdomain.com/api
   ```
   Save and close.

---

### **Step 3: Push to GitHub (5 min)**

1. **Initialize Git** (if not done):
   ```powershell
   git init
   git add .
   git commit -m "Initial commit - Production ready"
   ```

2. **Create GitHub repository:**
   - Go to https://github.com/new
   - Name: `naukri-clone`
   - Click "Create repository"

3. **Push code:**
   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/naukri-clone.git
   git branch -M main
   git push -u origin main
   ```

---

### **Step 4: Deploy to Hostinger (20 min)**

1. **Login to Hostinger** → Access **SSH**

2. **Connect via SSH:**
   ```bash
   ssh your-username@your-server.hostinger.com
   ```

3. **Clone your repository:**
   ```bash
   cd ~/public_html
   git clone https://github.com/YOUR_USERNAME/naukri-clone.git
   cd naukri-clone
   ```

4. **Install dependencies:**
   ```bash
   npm install
   cd backend
   npm install
   cd ..
   ```

5. **Copy environment files:**
   ```bash
   # Backend
   cd backend
   cp .env.production.example .env.production
   nano .env.production
   # Paste your DATABASE_URL, JWT_SECRET, etc.
   # Press Ctrl+X, then Y, then Enter to save

   # Frontend
   cd ..
   cp .env.production.example .env.production
   nano .env.production
   # Paste your NEXT_PUBLIC_API_URL
   # Press Ctrl+X, then Y, then Enter to save
   ```

6. **Run database migrations:**
   ```bash
   cd backend
   npx prisma generate
   npx prisma migrate deploy
   cd ..
   ```

7. **Build applications:**
   ```bash
   # Build frontend
   npm run build

   # Build backend
   cd backend
   npm run build
   cd ..
   ```

---

### **Step 5: Configure Hostinger Panel (10 min)**

1. **Go to Hostinger Control Panel** → **Node.js**

2. **Create Backend App:**
   - Click "**Create Application**"
   - **Application root:** `/public_html/naukri-clone/backend`
   - **Startup file:** `dist/main.js`
   - **Node.js version:** `18.x` or higher
   - **Port:** `4000`
   - **Environment variables:** Add from `backend/.env.production`
   - Click "**Create**"

3. **Create Frontend App:**
   - Click "**Create Application**"
   - **Application root:** `/public_html/naukri-clone`
   - **Startup file:** `.next/standalone/server.js`
   - **Node.js version:** `18.x` or higher
   - **Port:** `3000`
   - **Environment variables:** Add from `.env.production`
   - Click "**Create**"

4. **Start both applications** in Hostinger panel

---

### **Step 6: Setup Domain & SSL (5 min)**

1. **Point your domain:**
   - In domain registrar, update DNS
   - Add A record → Hostinger IP
   - Wait 5-30 minutes for propagation

2. **Enable SSL:**
   - Hostinger panel → **SSL**
   - Enable **Let's Encrypt** (FREE)

3. **Configure reverse proxy** (if needed):
   - Frontend: `yourdomain.com` → Port 3000
   - Backend: `yourdomain.com/api` → Port 4000

---

## ✅ Test Your Deployment

### **Backend Test:**
```bash
curl https://yourdomain.com/api/health
# Should return: {"status":"ok"}
```

### **Frontend Test:**
1. Visit: `https://yourdomain.com`
2. Homepage should load
3. Try registering a new account
4. Try logging in
5. Test job browsing

---

## 🎉 You're Live!

Your Naukri Clone is now deployed and accessible at:
- **Frontend:** https://yourdomain.com
- **Backend API:** https://yourdomain.com/api
- **Admin Panel:** https://yourdomain.com/admin/dashboard-unified

---

## 🆘 Troubleshooting

### Database Connection Error
- Check Neon connection string is correct
- Ensure `?sslmode=require` is at the end
- Verify Neon database is active

### Application Won't Start
- Check Node.js version (must be 18+)
- Verify environment variables in Hostinger panel
- Check application logs

### 502 Bad Gateway
- Backend might not be running
- Restart applications in Hostinger panel
- Check port configuration

---

## 📞 Need Help?

- Check: `DEPLOYMENT_CHECKLIST.md` (detailed checklist)
- Check: `HOSTINGER_DEPLOYMENT.md` (full guide)
- Check: `NEON_SETUP_GUIDE.md` (database help)

---

## 💰 Cost Breakdown

| Service | Cost |
|---------|------|
| Neon PostgreSQL | **FREE** (3GB) |
| Hostinger | Your plan |
| SSL Certificate | **FREE** |
| **Total Extra Cost** | **$0** |

---

**Congratulations! Your job portal is live!** 🚀
