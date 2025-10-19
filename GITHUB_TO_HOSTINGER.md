# 🚀 GitHub → Hostinger Deployment Workflow

**Complete guide for deploying JobSootra.com using GitHub for version control**

---

## ✅ Benefits of This Workflow:

1. ✅ **Version Control** - Track all changes
2. ✅ **Easy Updates** - Just `git pull` on Hostinger
3. ✅ **Rollback** - Revert to previous versions easily
4. ✅ **Team Collaboration** - Multiple developers can work
5. ✅ **Backup** - Code is safe on GitHub

---

## 🔒 Step 1: Make Repository Private (2 min)

1. Go to your GitHub repository
2. Click **Settings** tab
3. Scroll to **Danger Zone**
4. Click **Change visibility** → **Make private**
5. Confirm

**Why Private?**
- Protects your business logic
- Keeps deployment configs secure
- Professional for production apps

---

## 📤 Step 2: Push to GitHub (3 min)

### **Option A: Using PowerShell Script**

```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Run the push script
.\push-to-github.ps1
```

### **Option B: Manual Commands**

```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Check if remote exists
git remote -v

# If no remote, add it (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Commit changes
git commit -m "Production ready for JobSootra.com"

# Push to GitHub
git push origin main
# Or if your branch is 'master':
git push origin master
```

---

## 🌐 Step 3: Deploy to Hostinger (30 min)

### **A. Connect to Hostinger via SSH**

```powershell
# Replace with your Hostinger details
ssh your-username@your-server.hostinger.com -p 65002
```

### **B. Clone Repository**

```bash
# Navigate to web root
cd ~/public_html

# Clone your PRIVATE repository
# GitHub will ask for authentication
git clone https://github.com/YOUR_USERNAME/REPO_NAME.git

# If private, you'll need a Personal Access Token:
# 1. Go to GitHub → Settings → Developer settings → Personal access tokens
# 2. Generate new token (classic)
# 3. Select 'repo' scope
# 4. Copy the token
# 5. Use it as password when cloning

# Rename folder if needed
mv REPO_NAME naukri-clone
cd naukri-clone
```

### **C. Install Dependencies**

```bash
# Root dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

### **D. Create Environment Files**

**Backend:**
```bash
cd backend
nano .env.production
```

Paste:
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

Save: `Ctrl+X`, `Y`, `Enter`

**Frontend:**
```bash
cd ..
nano .env.production
```

Paste:
```env
NEXT_PUBLIC_API_URL=https://www.jobsootra.com/api
```

Save: `Ctrl+X`, `Y`, `Enter`

### **E. Setup Database**

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

cd ..
```

### **F. Build Applications**

```bash
# Build frontend
npm run build

# Build backend
cd backend
npm run build
cd ..
```

### **G. Configure Hostinger Panel**

1. **Login to Hostinger Panel**
2. **Go to Node.js section**

**Backend App:**
- Application root: `/public_html/naukri-clone/backend`
- Startup file: `dist/main.js`
- Node.js: 18.x or 20.x
- Port: 4000
- Add environment variables

**Frontend App:**
- Application root: `/public_html/naukri-clone`
- Startup file: `.next/standalone/server.js`
- Node.js: 18.x or 20.x
- Port: 3000
- Add environment variables

3. **Start both applications**

---

## 🔄 Step 4: Future Updates (2 min)

When you make changes:

### **On Your Local Machine:**

```powershell
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Make your changes...

# Commit and push
git add .
git commit -m "Description of changes"
git push origin main
```

### **On Hostinger:**

```bash
# SSH into Hostinger
ssh your-username@your-server.hostinger.com -p 65002

# Navigate to project
cd ~/public_html/naukri-clone

# Pull latest changes
git pull origin main

# If dependencies changed
npm install
cd backend && npm install && cd ..

# If database schema changed
cd backend && npx prisma migrate deploy && cd ..

# Rebuild if needed
npm run build
cd backend && npm run build && cd ..

# Restart applications in Hostinger panel
```

---

## 🎯 Version Control Best Practices

### **Branching Strategy:**

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes...

# Commit
git add .
git commit -m "Add new feature"

# Push feature branch
git push origin feature/new-feature

# Merge to main (after testing)
git checkout main
git merge feature/new-feature
git push origin main
```

### **Useful Git Commands:**

```bash
# Check status
git status

# View commit history
git log --oneline

# Revert to previous commit
git revert HEAD

# View differences
git diff

# Create tag for releases
git tag -a v1.0.0 -m "Version 1.0.0"
git push origin v1.0.0
```

---

## 🔐 GitHub Personal Access Token Setup

For private repositories:

1. **Go to GitHub:** https://github.com/settings/tokens
2. **Click:** "Generate new token (classic)"
3. **Note:** "Hostinger deployment"
4. **Expiration:** 90 days or No expiration
5. **Select scopes:** Check `repo` (full control)
6. **Generate token**
7. **Copy token** (you won't see it again!)
8. **Use as password** when cloning on Hostinger

---

## 📊 Deployment Checklist

- [ ] Repository made private on GitHub
- [ ] All changes committed
- [ ] Pushed to GitHub successfully
- [ ] SSH access to Hostinger configured
- [ ] Repository cloned on Hostinger
- [ ] Dependencies installed
- [ ] Environment files created
- [ ] Database migrations run
- [ ] Applications built
- [ ] Hostinger panel configured
- [ ] Applications started
- [ ] Domain configured
- [ ] SSL enabled
- [ ] Deployment tested

---

## 🆘 Troubleshooting

### **Git Push Fails**

```bash
# Check remote
git remote -v

# Update remote URL
git remote set-url origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Try push again
git push origin main
```

### **Authentication Failed on Hostinger**

- Use Personal Access Token instead of password
- Make sure token has 'repo' scope
- Check if repository is truly private

### **Git Pull Fails**

```bash
# Stash local changes
git stash

# Pull
git pull origin main

# Reapply changes
git stash pop
```

---

## 🎉 You're All Set!

Your workflow is now:

1. **Develop locally** → Make changes
2. **Commit & push** → `git push origin main`
3. **Deploy to Hostinger** → `git pull origin main`
4. **Restart apps** → In Hostinger panel

**Simple, professional, and scalable!** 🚀

---

## 📞 Quick Reference

**Local:**
```powershell
git add .
git commit -m "Your message"
git push origin main
```

**Hostinger:**
```bash
cd ~/public_html/naukri-clone
git pull origin main
# Restart apps in panel
```

---

**Time to deploy: ~35 minutes**
**Future updates: ~2 minutes**
