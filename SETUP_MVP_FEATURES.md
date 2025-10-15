# Setup Guide: MVP Critical Features

## 🚀 Quick Start

Follow these steps to implement all 5 critical MVP features:

### Step 1: Run Database Migration

```bash
cd backend
npx prisma migrate dev --name add_mvp_features
npx prisma generate
npm run start:dev
```

This will:
- ✅ Add company approval status
- ✅ Add job alert preferences to candidates
- ✅ Add interview details to applications
- ✅ Create Notification table
- ✅ Create JobAlert table
- ✅ Generate TypeScript types

### Step 2: Verify Migration

Check that these tables exist in your database:
- `Notification`
- `JobAlert`

Check that these fields were added:
- `Company.approvalStatus`
- `Company.rejectionReason`
- `Candidate.jobAlertEnabled`
- `Candidate.alertFrequency`
- `Application.rejectionReason`
- `Application.interviewDate`
- `Application.interviewLink`

---

## ✅ What's Already Implemented

### 1. Database Schema ✅
- All models and enums created
- Relations properly set up
- Indexes added for performance

### 2. Notification System ✅
- **Service**: `NotificationsService` with 6 notification types
- **Controller**: Full CRUD API
- **Module**: Registered in AppModule

**Available Endpoints:**
```
GET    /api/notifications              - Get user notifications
GET    /api/notifications/unread-count - Get unread count
PATCH  /api/notifications/:id/read     - Mark as read
PATCH  /api/notifications/read-all     - Mark all as read
DELETE /api/notifications/:id          - Delete notification
```

### 3. Email Case-Insensitivity ✅
- Login accepts any case
- Registration normalizes emails
- HR invites normalized

---

## 📋 What Needs to Be Done

### Priority 1: Application Status Updates with Notifications

**File to Update**: `backend/src/applications/applications.service.ts`

Add this method:
```typescript
async updateStatus(
  applicationId: string,
  status: ApplicationStatus,
  userId: string,
  data?: {
    rejectionReason?: string;
    feedback?: string;
    interviewDate?: Date;
    interviewLink?: string;
    interviewType?: string;
  }
) {
  // Update application
  const application = await this.prisma.application.update({
    where: { id: applicationId },
    data: {
      status,
      ...data,
    },
    include: {
      job: { include: { company: true } },
      candidate: { include: { user: true } },
    },
  });

  // Send notification to candidate
  await this.notificationsService.notifyApplicationStatusChange(
    application.candidate.userId,
    application.job.title,
    application.job.company.name,
    status,
    applicationId,
  );

  return application;
}
```

**Add to Controller**:
```typescript
@Patch(':id/status')
@Roles('COMPANY_ADMIN', 'HR')
@UseGuards(RolesGuard)
updateStatus(
  @Param('id') id: string,
  @Request() req,
  @Body() body: UpdateApplicationStatusDto,
) {
  return this.applicationsService.updateStatus(
    id,
    body.status,
    req.user.id,
    body,
  );
}
```

### Priority 2: Job Status Management

**File to Update**: `backend/src/jobs/jobs.service.ts`

Add methods:
```typescript
async updateJobStatus(jobId: string, status: JobStatus, userId: string) {
  // Verify ownership
  const job = await this.prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });

  if (job.company.userId !== userId) {
    throw new ForbiddenException('Not authorized');
  }

  return this.prisma.job.update({
    where: { id: jobId },
    data: { status },
  });
}

async repostJob(jobId: string, userId: string) {
  const job = await this.findOne(jobId);
  
  // Create new job with same details
  return this.create(userId, {
    ...job,
    status: 'ACTIVE',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  });
}
```

### Priority 3: Company Approval System

**File to Create**: `backend/src/admin/admin.service.ts`

```typescript
async approveCompany(companyId: string) {
  const company = await this.prisma.company.update({
    where: { id: companyId },
    data: {
      approvalStatus: 'APPROVED',
      rejectionReason: null,
    },
    include: { user: true },
  });

  // Notify company admin
  await this.notificationsService.createNotification({
    userId: company.userId,
    type: 'MESSAGE',
    title: 'Company Approved',
    message: 'Your company has been approved! You can now post jobs and search candidates.',
    link: '/company/dashboard',
  });

  return company;
}

async rejectCompany(companyId: string, reason: string) {
  const company = await this.prisma.company.update({
    where: { id: companyId },
    data: {
      approvalStatus: 'REJECTED',
      rejectionReason: reason,
    },
    include: { user: true },
  });

  // Notify company admin
  await this.notificationsService.createNotification({
    userId: company.userId,
    type: 'MESSAGE',
    title: 'Company Application Rejected',
    message: `Your company application was rejected. Reason: ${reason}`,
    link: '/company/profile',
  });

  return company;
}
```

### Priority 4: Job Alerts Service

**File to Create**: `backend/src/job-alerts/job-alerts.service.ts`

```typescript
async createAlert(candidateId: string, alertData: CreateJobAlertDto) {
  return this.prisma.jobAlert.create({
    data: {
      candidateId,
      ...alertData,
    },
  });
}

async findMatchingJobs(alertId: string) {
  const alert = await this.prisma.jobAlert.findUnique({
    where: { id: alertId },
  });

  // Find jobs matching criteria
  const jobs = await this.prisma.job.findMany({
    where: {
      status: 'ACTIVE',
      AND: [
        alert.locations.length > 0 ? {
          OR: [
            { location: { in: alert.locations } },
            { type: { contains: 'Remote' } },
          ],
        } : {},
        alert.skills.length > 0 ? {
          skills: { hasSome: alert.skills },
        } : {},
        alert.jobTypes.length > 0 ? {
          type: { in: alert.jobTypes },
        } : {},
      ],
      createdAt: {
        gt: alert.lastSent || alert.createdAt,
      },
    },
    include: {
      company: true,
    },
    take: 20,
  });

  return jobs;
}

async sendJobAlerts() {
  // Get all active alerts
  const alerts = await this.prisma.jobAlert.findMany({
    where: { isActive: true },
    include: { candidate: { include: { user: true } } },
  });

  for (const alert of alerts) {
    const matchingJobs = await this.findMatchingJobs(alert.id);
    
    if (matchingJobs.length > 0) {
      // Send notification
      await this.notificationsService.notifyJobAlert(
        alert.candidate.userId,
        matchingJobs.length,
      );

      // Update lastSent
      await this.prisma.jobAlert.update({
        where: { id: alert.id },
        data: { lastSent: new Date() },
      });
    }
  }
}
```

### Priority 5: Frontend Components

**Files to Create:**

1. **Notification Bell** (`components/NotificationBell.tsx`)
2. **Job Alert Settings** (`pages/candidate/job-alerts.tsx`)
3. **Application Status Timeline** (`components/ApplicationTimeline.tsx`)
4. **Admin Approval Panel** (`pages/admin/companies.tsx`)
5. **Interview Scheduler** (`components/InterviewScheduler.tsx`)

---

## 🔧 Testing Checklist

### Notifications
- [ ] Create a notification
- [ ] View notifications list
- [ ] Mark as read
- [ ] Delete notification
- [ ] Check unread count

### Application Status
- [ ] Update application status
- [ ] Candidate receives notification
- [ ] Add rejection reason
- [ ] Schedule interview
- [ ] View status timeline

### Job Status
- [ ] Create draft job
- [ ] Publish job (ACTIVE)
- [ ] Pause job
- [ ] Close job
- [ ] Repost expired job

### Company Approval
- [ ] New company is PENDING
- [ ] Admin approves company
- [ ] Admin rejects company
- [ ] Company receives notification

### Job Alerts
- [ ] Create job alert
- [ ] System finds matching jobs
- [ ] Candidate receives alert
- [ ] Update alert preferences
- [ ] Disable alert

---

## 📊 API Endpoints Summary

### Notifications
```
GET    /api/notifications
GET    /api/notifications/unread-count
PATCH  /api/notifications/:id/read
PATCH  /api/notifications/read-all
DELETE /api/notifications/:id
```

### Applications (To Add)
```
PATCH  /api/applications/:id/status
POST   /api/applications/:id/schedule-interview
POST   /api/applications/bulk-update
```

### Jobs (To Add)
```
PATCH  /api/jobs/:id/status
POST   /api/jobs/:id/repost
```

### Admin (To Add)
```
GET    /api/admin/companies/pending
POST   /api/admin/companies/:id/approve
POST   /api/admin/companies/:id/reject
```

### Job Alerts (To Add)
```
POST   /api/job-alerts
GET    /api/job-alerts
PATCH  /api/job-alerts/:id
DELETE /api/job-alerts/:id
POST   /api/job-alerts/test
```

---

## 🎯 Next Steps

1. **Run the migration** (Step 1 above)
2. **Test notifications** using the existing endpoints
3. **Implement Priority 1-5** features one by one
4. **Create frontend components**
5. **Add email sending** (optional for MVP)
6. **Deploy and test**

---

## 💡 Tips

- Test each feature independently
- Use Postman/Thunder Client to test APIs
- Check database after each operation
- Monitor notification creation
- Set up error logging

---

## 📞 Support

If you encounter issues:
1. Check Prisma schema syntax
2. Verify migration ran successfully
3. Check TypeScript errors (should be gone after migration)
4. Review console logs

**Estimated Time to Complete**: 1-2 days for backend + 1-2 days for frontend = **3-4 days total**

Good luck! 🚀
