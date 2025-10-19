# Neon PostgreSQL Setup Guide

Step-by-step guide to set up a FREE cloud PostgreSQL database for JobSootra.

---

## Why Neon?

- ✅ **100% FREE** - No credit card required
- ✅ **3 GB Storage** - Enough for thousands of users and jobs
- ✅ **Serverless** - Auto-scales, no maintenance
- ✅ **Fast** - Optimized for performance
- ✅ **Secure** - SSL by default
- ✅ **Backups** - Automatic point-in-time recovery

---

## Step 1: Create Neon Account

1. **Go to:** https://neon.tech
2. **Click "Sign Up"**
3. **Sign up with:**
   - GitHub (fastest - recommended)
   - Google
   - Email

---

## Step 2: Create Your First Project

1. After logging in, click **"Create a project"** or **"New Project"**

2. **Project Settings:**
   - **Project name:** `jobsootra` (or any name you like)
   - **PostgreSQL version:** 15 or 16 (recommended)
   - **Region:** Choose closest to your location:
     - **Asia:** Singapore, Mumbai, Tokyo
     - **Europe:** Frankfurt, London
     - **US:** US East, US West
   - **Compute size:** Leave as default (Free tier)

3. **Click "Create Project"**
   - Takes 10-20 seconds to provision

---

## Step 3: Get Your Connection String

1. **After project is created**, you'll see the dashboard

2. **Click "Connection Details"** or find the connection string section

3. **You'll see something like:**
   ```
   postgresql://username:password@ep-cool-name-123456.region.aws.neon.tech/neondb?sslmode=require
   ```

4. **Copy this entire string!** Save it in Notepad.

### Connection String Format:
```
postgresql://[username]:[password]@[host]/[database]?sslmode=require
```

**Example:**
```
postgresql://jobsootra_user:AbCdEf123456@ep-cool-breeze-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

---

## Step 4: Understand Your Connection Details

Neon provides different connection strings for different use cases:

### **Pooled Connection** (Recommended for Production)
```
postgresql://username:password@ep-xxx.pooler.region.aws.neon.tech/neondb?sslmode=require
```
- Use this for your application
- Better performance with connection pooling

### **Direct Connection**
```
postgresql://username:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
```
- Use for migrations and admin tasks

---

## Step 5: Test Your Connection Locally

### Update your `backend/.env` file:

```env
DATABASE_URL="postgresql://your_username:your_password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
```

### Test the connection:

```powershell
cd backend
npx prisma migrate dev
```

You should see:
```
✅ Database connection successful
✅ Migrations applied
```

---

## Step 6: View Your Database

### Option A: Neon Console (Web Interface)

1. In Neon dashboard, click **"Tables"** tab
2. See all your tables, data, and run SQL queries
3. Very user-friendly interface

### Option B: Prisma Studio

```powershell
cd backend
npx prisma studio
```

Opens at `http://localhost:5555` - visual database editor

### Option C: Any PostgreSQL Client

Use tools like:
- **pgAdmin**
- **DBeaver**
- **TablePlus**
- **DataGrip**

Connection details from Neon dashboard.

---

## Step 7: Run Migrations

### First Time Setup:

```powershell
cd backend

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed database (if you have seed data)
npx prisma db seed
```

---

## Step 8: Monitor Your Database

### In Neon Dashboard:

1. **Metrics Tab:**
   - See database size
   - Monitor queries
   - Track connections

2. **Branches Tab:**
   - Create database branches for testing
   - Like Git branches but for your database!

3. **Settings Tab:**
   - Manage access
   - Configure backups
   - Set up alerts

---

## Free Tier Limits

Neon Free Tier includes:

| Feature | Limit |
|---------|-------|
| **Storage** | 3 GB |
| **Compute** | 0.25 vCPU |
| **Projects** | 1 project |
| **Branches** | 10 branches |
| **Databases** | Unlimited |
| **Connections** | Pooled (unlimited) |
| **Backups** | 7 days history |

**Perfect for:**
- Development
- Small to medium production apps
- Startups
- Personal projects

---

## Security Best Practices

1. ✅ **Never commit connection strings to Git**
   - Use `.env` files
   - Add `.env` to `.gitignore`

2. ✅ **Use environment variables**
   ```env
   DATABASE_URL="postgresql://..."
   ```

3. ✅ **Enable SSL** (already default in Neon)
   - Always use `?sslmode=require`

4. ✅ **Rotate passwords regularly**
   - Can reset in Neon dashboard

5. ✅ **Use different databases for dev/prod**
   - Create branches in Neon

---

## Troubleshooting

### Connection Timeout
- Check your internet connection
- Verify the connection string is correct
- Ensure `?sslmode=require` is included

### Authentication Failed
- Double-check username and password
- No spaces in the connection string
- Password might contain special characters (should work as-is)

### SSL Error
- Make sure connection string ends with `?sslmode=require`
- Update Prisma client: `npm install @prisma/client@latest`

### Database Not Found
- Default database is `neondb`
- You can create more databases in Neon console

---

## Migrating from Local PostgreSQL

If you have data in local PostgreSQL:

### Option 1: Export/Import

```powershell
# Export from local
pg_dump -U postgres joblomo > backup.sql

# Import to Neon (get connection details from Neon)
psql "postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require" < backup.sql
```

### Option 2: Use Prisma Migrate

```powershell
# With Neon connection in .env
cd backend
npx prisma migrate deploy
npx prisma db seed  # If you have seed data
```

---

## Upgrading from Free Tier

When you outgrow the free tier:

**Neon Pro:** $19/month
- 10 GB storage
- Better performance
- More branches
- Priority support

**Neon Scale:** Custom pricing
- Unlimited storage
- Dedicated resources
- Enterprise features

---

## Alternative Free PostgreSQL Options

If you need alternatives:

1. **Supabase** - https://supabase.com
   - 500 MB free
   - Includes auth, storage, realtime

2. **ElephantSQL** - https://www.elephantsql.com
   - 20 MB free
   - Simple setup

3. **Railway** - https://railway.app
   - $5 free credit/month
   - Includes other services

**Neon is recommended** for best balance of features and limits.

---

## Next Steps

1. ✅ Create Neon account
2. ✅ Get connection string
3. ✅ Update `backend/.env`
4. ✅ Run migrations
5. ✅ Test locally
6. ✅ Deploy to Hostinger

---

## Support

- **Neon Docs:** https://neon.tech/docs
- **Neon Discord:** https://discord.gg/neon
- **Neon Support:** support@neon.tech

---

**Your database is ready! Now proceed with deployment.** 🚀
