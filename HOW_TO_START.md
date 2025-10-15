# 🚀 How to Start and Test Joblomo Application

## Step-by-Step Guide

### ✅ Step 1: Start the Backend

1. **Open PowerShell/Command Prompt (Terminal 1)**
2. Navigate to backend folder:
   ```bash
   cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
   ```
3. Start the backend server:
   ```bash
   npm run start:dev
   ```
4. Wait until you see:
   ```
   🚀 Joblomo API running on: http://localhost:4000/api
   ```
5. **Keep this terminal open** - Don't close it!

---

### ✅ Step 2: Start the Frontend

1. **Open a NEW PowerShell/Command Prompt (Terminal 2)**
2. Navigate to the main project folder:
   ```bash
   cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```
4. Wait until you see:
   ```
   ready - started server on 0.0.0.0:3000, url: http://localhost:3000
   ```
5. **Keep this terminal open too** - Don't close it!

---

### ✅ Step 3: Open in Browser

1. Open your web browser (Chrome, Edge, Firefox, etc.)
2. Go to: **http://localhost:3000**
3. You should see the Joblomo homepage!

---

## 🧪 Testing the Application

### Test 1: Sign Up
1. Click on **"Sign Up"** or **"Register"**
2. Fill in the form:
   - Email: `test@example.com`
   - Password: `Test123!`
   - Name: `Test User`
   - Role: `Candidate`
3. Click **Submit**
4. You should be registered and logged in!

### Test 2: Login
1. Click on **"Login"**
2. Enter:
   - Email: `test@example.com`
   - Password: `Test123!`
3. Click **Login**
4. You should be logged in!

### Test 3: Browse Jobs
1. Navigate to the Jobs page
2. You should see a list of jobs (might be empty initially)

---

## 📊 Visual Overview

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  Terminal 1 (Backend)          Terminal 2 (Frontend)       │
│  ┌──────────────────┐          ┌──────────────────┐        │
│  │ Port: 4000       │          │ Port: 3000       │        │
│  │ npm run start:dev│          │ npm run dev      │        │
│  └────────┬─────────┘          └────────┬─────────┘        │
│           │                             │                  │
│           │                             │                  │
│           └─────────────┬───────────────┘                  │
│                         │                                  │
│                    ┌────▼─────┐                            │
│                    │ Browser  │                            │
│                    │ :3000    │                            │
│                    └──────────┘                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔍 How to Check if Everything is Working

### Check Backend (Terminal 1)
You should see logs like:
```
[Nest] 12345  - 10/05/2025, 11:13:55 AM     LOG [NestApplication] Nest application successfully started
🚀 Joblomo API running on: http://localhost:4000/api
```

### Check Frontend (Terminal 2)
You should see:
```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

### Check Browser
1. Open: http://localhost:3000 - Should show your app
2. Open: http://localhost:4000/api - Should show: `{"status":"ok","message":"Joblomo API is running",...}`

---

## 🛑 How to Stop

### Stop Backend
- Go to Terminal 1
- Press `Ctrl + C`

### Stop Frontend
- Go to Terminal 2
- Press `Ctrl + C`

---

## 🔄 How to Restart

If you make changes or something stops working:

### Restart Backend
```bash
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone\backend
npm run start:dev
```

### Restart Frontend
```bash
cd c:\Users\Kena_\CascadeProjects\windsurf-project\naukri-clone
npm run dev
```

---

## 🚨 Common Issues

### Issue 1: "Port 3000 is already in use"
**Solution**: Kill the process using port 3000
```powershell
# Find process
netstat -ano | findstr :3000

# Kill it (replace PID with actual number)
taskkill /PID <PID> /F
```

### Issue 2: "Port 4000 is already in use"
**Solution**: Kill the process using port 4000
```powershell
# Find process
netstat -ano | findstr :4000

# Kill it (replace PID with actual number)
taskkill /PID <PID> /F
```

### Issue 3: "Failed to fetch" error in browser
**Solution**: Make sure backend is running in Terminal 1

### Issue 4: Database connection error
**Solution**: Make sure PostgreSQL is running
```powershell
Get-Service postgresql-x64-17
# If not running:
Start-Service postgresql-x64-17
```

---

## 📝 Quick Reference

| Component | Port | URL | Command |
|-----------|------|-----|---------|
| Frontend | 3000 | http://localhost:3000 | `npm run dev` |
| Backend | 4000 | http://localhost:4000/api | `npm run start:dev` |
| Database | 5432 | localhost:5432 | PostgreSQL Service |
| Prisma Studio | 5555 | http://localhost:5555 | `npm run prisma:studio` |

---

## 🎯 Summary

**YES, you need:**
1. ✅ **2 separate terminals** (one for backend, one for frontend)
2. ✅ **Both must be running** at the same time
3. ✅ **Open browser** to http://localhost:3000
4. ✅ **Keep both terminals open** while using the app

**That's it! Happy testing! 🚀**
