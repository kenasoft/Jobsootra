# Joblomo Backend API

NestJS backend for Joblomo job platform with role-based access control.

## Features

- ✅ JWT Authentication
- ✅ Role-based access (Super Admin, Career Advisor, Company Admin, HR, Candidate)
- ✅ PostgreSQL database with Prisma ORM
- ✅ RESTful API
- ✅ File uploads (Cloudinary)
- ✅ Email notifications (Resend)

## User Roles

1. **SUPER_ADMIN** - Platform owner (you)
2. **CAREER_ADVISOR** - Joblomo agents who help companies and candidates
3. **COMPANY_ADMIN** - Company owners
4. **HR** - Company HR managers
5. **CANDIDATE** - Job seekers

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Database Setup

Create a PostgreSQL database and update `.env`:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Run Prisma Migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 4. Start Development Server

```bash
npm run start:dev
```

API will be available at: `http://localhost:4000/api`

### 5. View Database (Optional)

```bash
npm run prisma:studio
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get current user profile

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Companies
- `POST /api/companies` - Create company
- `GET /api/companies` - Get all companies
- `GET /api/companies/:id` - Get company by ID
- `PATCH /api/companies/:id` - Update company
- `DELETE /api/companies/:id` - Delete company

### Jobs
- `POST /api/jobs` - Create job (HR or Career Advisor)
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get job by ID
- `PATCH /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Applications
- `POST /api/applications` - Apply to job (Candidate)
- `GET /api/applications` - Get applications
- `PATCH /api/applications/:id` - Update application status (HR)

### Career Advisors
- `GET /api/career-advisors` - Get all advisors (Admin)
- `GET /api/career-advisors/:id/stats` - Get advisor statistics
- `POST /api/career-advisors/:id/assign-company` - Assign company to advisor

## Deployment to Hostinger

### 1. Build the project

```bash
npm run build
```

### 2. Upload to Hostinger

Upload the `dist/` folder and `node_modules/` to your Hostinger server via FTP or SSH.

### 3. Set up PM2 (Process Manager)

```bash
npm install -g pm2
pm2 start dist/main.js --name joblomo-api
pm2 save
pm2 startup
```

### 4. Configure Nginx (if needed)

```nginx
server {
    listen 80;
    server_name api.joblomo.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Environment Variables for Production

Make sure to set these in Hostinger:

```bash
DATABASE_URL="your-production-database-url"
JWT_SECRET="strong-random-secret"
NODE_ENV="production"
FRONTEND_URL="https://joblomo.com"
```

## Tech Stack

- **Framework:** NestJS
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT + Passport
- **Validation:** class-validator
- **File Upload:** Cloudinary
- **Email:** Resend

## Development

```bash
# Watch mode
npm run start:dev

# Production mode
npm run start:prod

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio
```

## License

Private - Joblomo Platform
