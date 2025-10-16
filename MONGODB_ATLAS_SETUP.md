# MongoDB Atlas Setup Guide

Follow these steps to set up a free MongoDB Atlas cloud database for your Jobsootra application.

## Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Try Free" or "Sign Up"
3. Sign up with Google, GitHub, or email
4. Complete the registration

## Step 2: Create a New Cluster

1. After logging in, click "Build a Database"
2. Choose **FREE** tier (M0 Sandbox)
   - 512 MB storage
   - Shared RAM
   - Perfect for development and small production apps
3. Select a cloud provider and region:
   - Choose a region closest to your Hostinger server location
   - Recommended: AWS or Google Cloud
4. Name your cluster (e.g., "Jobsootra-Cluster")
5. Click "Create Cluster" (takes 3-5 minutes)

## Step 3: Create Database User

1. Click "Database Access" in the left sidebar (under Security)
2. Click "Add New Database User"
3. Choose "Password" authentication method
4. Create a username and strong password
   - **IMPORTANT:** Save these credentials securely!
   - Example: username: `jobsootra_admin`, password: `YourSecurePassword123!`
5. Set "Database User Privileges" to:
   - **Built-in Role:** "Read and write to any database"
6. Click "Add User"

## Step 4: Configure Network Access

1. Click "Network Access" in the left sidebar (under Security)
2. Click "Add IP Address"
3. Choose one of these options:

   **Option A: Allow from Anywhere** (Easiest for Hostinger)
   - Click "Allow Access from Anywhere"
   - This adds `0.0.0.0/0` to the whitelist
   - ✅ Recommended for cloud hosting like Hostinger

   **Option B: Add Specific IPs** (More Secure)
   - Add your Hostinger server IP
   - Add your local development IP
   - You can add multiple IPs

4. Add a comment (e.g., "Hostinger Server")
5. Click "Confirm"

## Step 5: Get Your Connection String

1. Click "Database" in the left sidebar
2. Click "Connect" button on your cluster
3. Choose "Connect your application"
4. Select:
   - **Driver:** Node.js
   - **Version:** 5.5 or later
5. Copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Configure Your Connection String

1. Replace `<username>` with your database username
2. Replace `<password>` with your database password
3. Add your database name after `.net/`:
   ```
   mongodb+srv://jobsootra_admin:YourSecurePassword123!@cluster0.xxxxx.mongodb.net/jobsootra?retryWrites=true&w=majority
   ```

### Example Connection String:
```
mongodb+srv://jobsootra_admin:MyP@ssw0rd123@jobsootra-cluster.abc123.mongodb.net/jobsootra?retryWrites=true&w=majority
```

**⚠️ Important Notes:**
- If your password contains special characters (`@`, `#`, `%`, etc.), they must be URL-encoded:
  - `@` becomes `%40`
  - `#` becomes `%23`
  - `%` becomes `%25`
  - Use this tool: https://www.urlencoder.org/

## Step 7: Update Your Environment Variables

### For Local Development:
Update `server/.env`:
```env
MONGODB_URI=mongodb+srv://your_username:your_password@cluster.xxxxx.mongodb.net/jobsootra?retryWrites=true&w=majority
```

### For Production (Hostinger):
Create `server/.env` on your Hostinger server with:
```env
PORT=5000
MONGODB_URI=mongodb+srv://your_username:your_password@cluster.xxxxx.mongodb.net/jobsootra?retryWrites=true&w=majority
JWT_SECRET=your_generated_secure_jwt_secret
NODE_ENV=production
CLIENT_URL=https://yourdomain.com
```

## Step 8: Test the Connection

Run the database check script:
```bash
cd server
npm run check-db
```

You should see:
```
✅ Connected to MongoDB
✅ Database: jobsootra
✅ Connection successful!
```

## Step 9: Seed Initial Data (Optional)

Once connected, seed your database with sample data:
```bash
npm run seed
```

This creates:
- Sample employer and job seeker accounts
- Sample job postings
- Test data for development

## Monitoring Your Database

1. **View Data:**
   - Go to "Database" → "Browse Collections"
   - See all your collections and documents

2. **Monitor Performance:**
   - Go to "Metrics" tab
   - View connections, operations, and storage

3. **Set Up Alerts:**
   - Go to "Alerts" tab
   - Configure alerts for connection issues or storage limits

## Free Tier Limits

MongoDB Atlas Free Tier (M0) includes:
- ✅ 512 MB storage
- ✅ Shared RAM
- ✅ Unlimited connections
- ✅ Automatic backups (limited)
- ✅ Perfect for small to medium applications

**Upgrade when you need:**
- More storage (>512 MB)
- Dedicated resources
- Advanced backup options
- Better performance

## Troubleshooting

### Connection Timeout
- Check Network Access whitelist
- Verify your IP is allowed (or use 0.0.0.0/0)
- Check firewall settings

### Authentication Failed
- Verify username and password
- Check for special characters (URL encode them)
- Ensure user has correct permissions

### Database Not Found
- The database is created automatically on first connection
- Make sure database name is in connection string: `.../jobsootra?retry...`

### Connection String Issues
- Remove `<>` brackets from username/password
- Ensure no spaces in the connection string
- URL encode special characters in password

## Security Best Practices

1. ✅ Use strong passwords (mix of letters, numbers, symbols)
2. ✅ Rotate passwords regularly
3. ✅ Use environment variables (never commit credentials)
4. ✅ Limit IP access when possible
5. ✅ Create separate users for different environments
6. ✅ Enable MongoDB Atlas alerts
7. ✅ Regular backups (upgrade to paid tier for advanced backups)

## Need Help?

- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- MongoDB University (Free Courses): https://university.mongodb.com/
- Community Forums: https://www.mongodb.com/community/forums/

---

**Next Steps:** Once MongoDB Atlas is configured, proceed with the deployment steps in `DEPLOYMENT.md`
