# How to View the New Education & Experience Design

## Where to Find the Changes

The redesigned Education and Experience sections are in **separate tabs** on the candidate profile page.

### Steps to View:

1. **Login as a Candidate**
   - Go to the login page
   - Login with candidate credentials

2. **Navigate to Profile**
   - Click on your profile/dashboard
   - Go to the Profile section

3. **Click on the Tabs**
   - You'll see multiple tabs at the top:
     - Basic Info
     - Professional
     - **Experience** ← NEW DESIGN HERE
     - **Education** ← NEW DESIGN HERE
     - Skills
     - Resume
     - Saved Jobs

4. **View the New Design**
   - Click on **"Experience"** tab to see the new Employment section
   - Click on **"Education"** tab to see the new Education section

## What You'll See

### Experience Tab:
```
┌─────────────────────────────────────────────┐
│ Employment             + Add employment     │
│                                             │
│ [Your work experiences listed here]        │
│                                             │
└─────────────────────────────────────────────┘
```

### Education Tab:
```
┌─────────────────────────────────────────────┐
│ Education              + Add education      │
│                                             │
│ [Your education entries listed here]       │
│                                             │
│ + Add doctorate/PhD                        │
│ + Add masters/post-graduation              │
└─────────────────────────────────────────────┘
```

## Note About Professional Tab

The **"Professional"** tab you showed in the screenshot is a **different tab** that contains:
- Current Role
- Current Company
- Experience (Years) - This is just a number field
- Location
- Expected Salary
- Notice Period
- Education - This is just a text field

The **new redesigned sections** are in the separate **"Experience"** and **"Education"** tabs.

## If Changes Still Don't Appear

1. **Hard Refresh the Browser**
   - Press `Ctrl + Shift + R` (Windows/Linux)
   - Or `Cmd + Shift + R` (Mac)

2. **Clear Browser Cache**
   - Press `Ctrl + Shift + Delete`
   - Select "Cached images and files"
   - Click "Clear data"

3. **Restart Development Server**
   ```bash
   # Stop the server (Ctrl + C)
   # Then restart:
   npm run dev
   ```

4. **Check Console for Errors**
   - Press `F12` to open Developer Tools
   - Click on "Console" tab
   - Look for any red error messages

## Quick Test

To quickly test if the new design is working:

1. Go to Profile page
2. Click on **"Education"** tab (not Professional tab)
3. You should see:
   - A single white card
   - "+ Add education" link at top right
   - Quick-add links at bottom if no education added
4. Click on **"Experience"** tab
5. You should see:
   - A single white card
   - "+ Add employment" link at top right
   - Clean, compact layout

## Troubleshooting

### If you see the old design:
- Make sure you're on the **"Education"** or **"Experience"** tab
- Not the "Professional" tab
- Hard refresh the page (Ctrl + Shift + R)

### If tabs are missing:
- Check browser console for errors
- Restart development server
- Clear browser cache

### If page doesn't load:
- Check if backend is running
- Check if frontend dev server is running
- Look for errors in terminal

## Summary

✅ **New Design Location:** Experience & Education tabs (separate from Professional tab)
✅ **Professional Tab:** Still has the old form-based design (unchanged)
✅ **To View:** Click on "Experience" or "Education" tabs specifically

The changes are in **different tabs**, not in the Professional Information tab you showed in the screenshot!
