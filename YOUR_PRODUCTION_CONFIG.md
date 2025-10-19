# 🔐 Your Production Configuration

**IMPORTANT:** Copy these values to your production environment files.

---

## ✅ Step 1: Create Backend Environment File

**File:** `backend\.env.production`

**Copy this content:**

```env
# Database - Neon PostgreSQL
DATABASE_URL="postgresql://neondb_owner:npg_vAJbzK58UQMk@ep-bitter-fog-a1xptgzj-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# JWT Secret - KEEP THIS SECURE!
JWT_SECRET="9a8f3aeb42b6a04e000f0ac64026db18eeafcbb4401c01250ce84b010bcb469ef8136b0ac8cc814302ac62d6043343ab9ccf3d8b5160a6e4a882aa1f9f14df1d"

# App Configuration
PORT=4000
NODE_ENV=production

# Frontend URL - UPDATE WITH YOUR DOMAIN
FRONTEND_URL="https://yourdomain.com"

# File Upload (Cloudinary) - Optional
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Email (Resend) - Optional
RESEND_API_KEY=""
```

---

## ✅ Step 2: Create Frontend Environment File

**File:** `.env.production`

**Copy this content:**

```env
# Backend API URL - UPDATE WITH YOUR DOMAIN
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

---

## 📝 How to Create These Files

### **Option 1: Using PowerShell (Recommended)**

```powershell
# Navigate to project
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone

# Create backend .env.production
cd backend
copy .env.production.example .env.production
notepad .env.production
# Paste the backend config from above, save and close

# Create frontend .env.production
cd ..
copy .env.production.example .env.production
notepad .env.production
# Paste the frontend config from above, save and close
```

### **Option 2: Using VS Code**

1. In VS Code, create new file: `backend\.env.production`
2. Paste the backend config from above
3. Save the file
4. Create new file: `.env.production`
5. Paste the frontend config from above
6. Save the file

---

## ⚠️ IMPORTANT: Update Your Domain

Before deploying, replace `yourdomain.com` with your actual domain:

**In `backend\.env.production`:**
```env
FRONTEND_URL="https://your-actual-domain.com"
```

**In `.env.production`:**
```env
NEXT_PUBLIC_API_URL=https://your-actual-domain.com/api
```

---

## 🔒 Security Notes

1. ✅ **Never commit these files to Git** (already in .gitignore)
2. ✅ **Keep JWT_SECRET secure** - it's unique to your deployment
3. ✅ **Database URL contains password** - keep it private
4. ✅ **Use HTTPS in production** - never HTTP

---

## ✅ Verification Checklist

After creating the files, verify:

- [ ] `backend\.env.production` exists
- [ ] `.env.production` exists
- [ ] DATABASE_URL is correct (from Neon)
- [ ] JWT_SECRET is set (generated above)
- [ ] FRONTEND_URL will be updated with your domain
- [ ] NEXT_PUBLIC_API_URL will be updated with your domain

---

## 🚀 Next Steps

Once you've created these files:

1. **Test locally** (optional):
   ```powershell
   cd backend
   npx prisma generate
   npx prisma migrate deploy
   npm run build
   npm run start:prod
   ```

2. **Push to GitHub**:
   ```powershell
   git add .
   git commit -m "Production ready for deployment"
   git push origin main
   ```

3. **Follow deployment guide**: See `QUICK_DEPLOY_GUIDE.md`

---

## 📞 Need Help?

- Check: `QUICK_DEPLOY_GUIDE.md` - Quick deployment steps
- Check: `DEPLOYMENT_CHECKLIST.md` - Detailed checklist
- Check: `HOSTINGER_DEPLOYMENT.md` - Full deployment guide

---

**Your configuration is ready! Create the files and proceed to deployment.** 🎉
