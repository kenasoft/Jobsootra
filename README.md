# Jobsootra - Modern Job Portal Platform

A full-stack job portal application built with React, TypeScript, Node.js, Express, and MongoDB.

## Features

- **For Job Seekers:**
  - Browse and search jobs
  - Apply for positions
  - Track applications
  - Save favorite jobs
  - Build profile with resume

- **For Employers:**
  - Post job listings
  - Manage applications
  - Review candidates
  - Company profile management

- **General:**
  - User authentication (JWT)
  - Role-based access control
  - Modern, responsive UI
  - Real-time updates

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- shadcn/ui components
- Zustand for state management
- React Router for navigation
- Axios for API calls

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- bcrypt for password hashing
- Express validation

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/kenasoft/Jobsootra.git
cd Jobsootra
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Set up environment variables**

The `.env` file is already created in the `server` directory with default values.
For detailed database setup instructions, see [DATABASE_SETUP.md](./DATABASE_SETUP.md)

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) - see DATABASE_SETUP.md
```

5. **Seed sample data** (optional but recommended)
```bash
cd server
npm run seed
```
This creates sample users and jobs for testing.

6. **Run the application**
```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or run separately:
# Backend
npm run server

# Frontend
npm run client
```

7. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
Jobsootra/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and API
│   │   ├── store/         # State management
│   │   └── App.tsx        # Main app component
│   └── package.json
├── server/                # Express backend
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── index.js          # Server entry point
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (employer only)
- `PUT /api/jobs/:id` - Update job (employer only)
- `DELETE /api/jobs/:id` - Delete job (employer only)

### Applications
- `POST /api/applications` - Apply for job
- `GET /api/applications/my` - Get user's applications
- `GET /api/applications/job/:jobId` - Get job applications (employer)
- `PUT /api/applications/:id/status` - Update application status

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/save-job/:jobId` - Save job
- `DELETE /api/users/save-job/:jobId` - Unsave job

## Deployment

Ready to deploy your application? Check out these guides:

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Complete deployment guide for Hostinger
- **[MONGODB_ATLAS_SETUP.md](./MONGODB_ATLAS_SETUP.md)** - Step-by-step MongoDB Atlas setup

### Quick Deployment Steps:
1. Set up MongoDB Atlas (free cloud database)
2. Configure production environment variables
3. Build the frontend: `npm run build`
4. Deploy to Hostinger
5. Start the application: `npm start`

## Scripts Reference

- `npm run dev` - Run both frontend and backend in development mode
- `npm run server` - Run backend only (development)
- `npm run client` - Run frontend only (development)
- `npm run build` - Build frontend for production
- `npm start` - Start backend in production mode
- `npm run seed` - Seed database with sample data
- `npm run check-db` - Test database connection
- `npm run install-all` - Install all dependencies

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.
