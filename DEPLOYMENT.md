# Deployment Guide - Hostinger

This guide will help you deploy Jobsootra to Hostinger.

## Prerequisites

1. Hostinger hosting account with Node.js support
2. MongoDB Atlas account (free tier available)
3. Git repository (GitHub, GitLab, or Bitbucket)

## Step 1: Set Up MongoDB Atlas (Free Cloud Database)

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for a free account
   - Create a new cluster (choose free tier)

2. **Configure Database Access**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Create username and password (save these!)
   - Set privileges to "Read and write to any database"

3. **Configure Network Access**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - This allows Hostinger servers to connect

4. **Get Connection String**
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `jobsootra`

## Step 2: Prepare Your Code for Deployment

### Update Server Configuration

1. **Create production environment file** on your Hostinger server:
   ```bash
   # In server directory
   cp .env.production.example .env
   ```

2. **Edit the .env file** with your actual values:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Generate using: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
   - `CLIENT_URL`: Your frontend domain (e.g., https://yourdomain.com)
   - `NODE_ENV`: Set to `production`

### Update CORS Configuration

Edit `server/index.js` to allow your production domain:
```javascript
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
};
app.use(cors(corsOptions));
```

## Step 3: Build the Frontend

On your local machine:
```bash
cd client
npm run build
```

This creates an optimized production build in `client/dist/`.

## Step 4: Deploy to Hostinger

### Option A: Deploy via Git (Recommended)

1. **Push to Git Repository**
   ```bash
   git add .
   git commit -m "Production ready deployment"
   git push origin main
   ```

2. **On Hostinger:**
   - Access your hosting control panel
   - Navigate to File Manager or use SSH
   - Clone your repository:
     ```bash
     git clone https://github.com/yourusername/Jobsootra.git
     cd Jobsootra
     ```

3. **Install Dependencies**
   ```bash
   npm run install-all
   ```

4. **Set up Environment Variables**
   ```bash
   cd server
   cp .env.production.example .env
   nano .env  # Edit with your actual values
   ```

5. **Seed Database** (optional, first time only)
   ```bash
   npm run seed
   ```

6. **Start the Application**
   ```bash
   # From root directory
   npm start
   ```

### Option B: Deploy via FTP/File Manager

1. **Build locally**
   ```bash
   npm run build
   ```

2. **Upload files via FTP:**
   - Upload entire project to Hostinger
   - Exclude: `node_modules/`, `.git/`, `.env`

3. **On Hostinger, install dependencies:**
   ```bash
   npm run install-all
   ```

4. **Configure environment and start**

## Step 5: Configure Hostinger Node.js Application

1. **In Hostinger Control Panel:**
   - Go to "Node.js" section
   - Create new Node.js application
   - Set application root to your project directory
   - Set application startup file: `server/index.js`
   - Set Node.js version: 18.x or higher

2. **Environment Variables:**
   - Add all variables from `.env` file in Hostinger's Node.js app settings

3. **Start the application**

## Step 6: Configure Frontend

### If using Hostinger's static hosting:

1. **Update API endpoint** in `client/src/lib/api.ts`:
   ```typescript
   const API_URL = 'https://your-backend-domain.com/api';
   ```

2. **Rebuild frontend:**
   ```bash
   npm run build
   ```

3. **Upload `client/dist/` contents** to your public_html or web root

### If serving from same domain:

Configure Hostinger to serve static files from `client/dist/` and proxy API requests to Node.js backend.

## Step 7: Test Your Deployment

1. **Test Backend API:**
   ```bash
   curl https://your-domain.com/api/health
   ```

2. **Test Frontend:**
   - Visit your domain in browser
   - Try registering/logging in
   - Test job posting and applications

## Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB Atlas IP whitelist includes 0.0.0.0/0
- Check connection string format
- Ensure database user has correct permissions

### Node.js Application Won't Start
- Check Node.js version (must be 18+)
- Verify all environment variables are set
- Check application logs in Hostinger panel

### CORS Errors
- Verify `CLIENT_URL` in `.env` matches your frontend domain
- Check CORS configuration in `server/index.js`

### Port Issues
- Hostinger may assign a specific port
- Check Hostinger documentation for correct port configuration

## Maintenance

### Update Application
```bash
git pull origin main
npm run install-all
npm run build
# Restart Node.js application in Hostinger panel
```

### View Logs
- Check Hostinger Node.js application logs
- Add logging to your application for debugging

### Database Backups
- MongoDB Atlas provides automatic backups
- Configure backup schedule in Atlas dashboard

## Security Checklist

- [ ] Changed JWT_SECRET to a strong random value
- [ ] MongoDB Atlas IP whitelist configured
- [ ] Environment variables not committed to Git
- [ ] HTTPS enabled on domain
- [ ] Database user has minimal required permissions
- [ ] Regular security updates for dependencies

## Support

- Hostinger Support: https://www.hostinger.com/tutorials
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com/
- Project Issues: [Your GitHub Issues Page]

---

**Need Help?** Check the main README.md for local development setup.
