# Restart Backend Server

## Why Restart?
The backend needs to be restarted to apply the new `@Patch('me')` endpoint that was added to fix the avatar upload issue.

## Steps to Restart

### Option 1: Using Terminal
1. Open a terminal in the `backend` folder
2. Stop the current server (Ctrl + C)
3. Start it again:
   ```bash
   npm run start:dev
   ```

### Option 2: Kill and Restart
1. Find the Node process:
   ```powershell
   Get-Process -Name node
   ```

2. Kill the process (replace PID with actual process ID):
   ```powershell
   Stop-Process -Id <PID> -Force
   ```

3. Navigate to backend and start:
   ```bash
   cd backend
   npm run start:dev
   ```

## Verify It's Working
After restart, you should see:
```
🚀 Joblomo API running on: http://localhost:4000/api
```

## Test the Fix
1. Login as a candidate
2. Go to Profile → Basic Info
3. Upload a profile picture
4. The image should upload and save automatically (no need to click "Save Changes")
5. The avatar should appear immediately in the profile and HR dashboard
