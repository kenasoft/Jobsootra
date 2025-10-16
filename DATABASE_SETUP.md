# Database Setup Guide

## MongoDB Configuration

The application is configured to use MongoDB. You have two options:

### Option 1: Local MongoDB (Recommended for Development)

1. **Install MongoDB** (if not already installed):
   - Download from: https://www.mongodb.com/try/download/community
   - Or use Chocolatey: `choco install mongodb`

2. **Start MongoDB**:
   ```bash
   # Start MongoDB service
   net start MongoDB
   
   # Or run mongod directly
   mongod
   ```

3. **Verify Connection**:
   The app will connect to: `mongodb://localhost:27017/jobsootra`

### Option 2: MongoDB Atlas (Cloud Database)

1. **Create a free account** at https://www.mongodb.com/cloud/atlas

2. **Create a cluster**:
   - Choose the free tier (M0)
   - Select your preferred region

3. **Get connection string**:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string

4. **Update `.env` file**:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jobsootra?retryWrites=true&w=majority
   ```
   Replace `username` and `password` with your credentials

## Environment Variables

The `.env` file in the `server` directory is already configured with:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobsootra
JWT_SECRET=jobsootra_secret_key_2024_change_in_production
NODE_ENV=development
```

**Important**: Change the `JWT_SECRET` in production!

## Seed Sample Data

To populate the database with sample data (users and jobs):

```bash
cd server
npm run seed
```

This will create:
- **Employer Account**: employer@techcorp.com / password123
- **Job Seeker Account**: john@example.com / password123
- **4 Sample Jobs** in various categories

## Verify Database

After seeding, you can verify the data:

### Using MongoDB Compass (GUI)
1. Download: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Browse the `jobsootra` database

### Using MongoDB Shell
```bash
mongosh
use jobsootra
db.users.find()
db.jobs.find()
```

## Start the Application

Once MongoDB is running:

```bash
# From the root directory
npm run dev
```

This will start:
- Backend API: http://localhost:5000
- Frontend: http://localhost:3000

## Troubleshooting

### Connection Refused
- Make sure MongoDB is running
- Check if port 27017 is available
- Verify the connection string in `.env`

### Authentication Failed (Atlas)
- Ensure your IP is whitelisted in Atlas
- Verify username and password
- Check connection string format

### Database Not Found
- MongoDB creates databases automatically
- Just start the server and it will create `jobsootra`

## Database Schema

### Users Collection
- name, email, password (hashed)
- role: 'jobseeker' | 'employer' | 'admin'
- profile (for job seekers)
- company (for employers)

### Jobs Collection
- title, company, description
- location, locationType, employmentType
- requirements, responsibilities, skills
- salary, experience, category
- postedBy (reference to User)

### Applications Collection
- job (reference to Job)
- applicant (reference to User)
- coverLetter, resume
- status: 'pending' | 'reviewing' | 'shortlisted' | 'rejected' | 'accepted'
