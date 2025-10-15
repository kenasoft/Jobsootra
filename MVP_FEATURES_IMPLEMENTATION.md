# MVP Critical Features Implementation

## 🎯 Overview
This document outlines the implementation of 5 critical MVP features to make Joblomo production-ready.

---

## ✅ Feature 1: Job Status Management

### Database Changes
**Job Model** (Already exists):
- `status`: DRAFT | ACTIVE | PAUSED | CLOSED
- `expiresAt`: Auto-close jobs after expiry
- `deadline`: Application deadline

### New Functionality
1. **Draft Jobs**: Save incomplete job postings
2. **Active Jobs**: Published and visible to candidates
3. **Paused Jobs**: Temporarily hidden, can be reactivated
4. **Closed Jobs**: No longer accepting applications

### API Endpoints (To be created)
- `PATCH /api/jobs/:id/status` - Change job status
- `POST /api/jobs/:id/repost` - Repost expired job
- `GET /api/jobs?status=ACTIVE` - Filter by status

---

## ✅ Feature 2: Enhanced Application Status Workflow

### Database Changes
**Application Model** - Added fields:
```prisma
rejectionReason String? @db.Text
feedback        String? @db.Text

// Interview Details
interviewDate   DateTime?
interviewLink   String?
interviewType   String?   // "Video", "Phone", "In-person"
```

### Application Lifecycle
```
PENDING → REVIEWED → SHORTLISTED → INTERVIEW_SCHEDULED → ACCEPTED/REJECTED
```

### New Functionality
1. **Status Updates**: HR can update application status
2. **Rejection Reasons**: Provide feedback to candidates
3. **Interview Scheduling**: Set date, time, and link
4. **Bulk Actions**: Shortlist/reject multiple applications
5. **Status Notifications**: Auto-notify candidates on status change

### API Endpoints (To be created)
- `PATCH /api/applications/:id/status` - Update status with reason
- `POST /api/applications/:id/schedule-interview` - Schedule interview
- `POST /api/applications/bulk-update` - Bulk status updates
- `GET /api/applications/:id/timeline` - View status history

---

## ✅ Feature 3: Email Notification System

### Database Changes
**Notification Model** - New table:
```prisma
model Notification {
  id            String    @id @default(cuid())
  userId        String
  type          NotificationType
  title         String
  message       String    @db.Text
  link          String?
  isRead        Boolean   @default(false)
  isEmailSent   Boolean   @default(false)
  jobId         String?
  applicationId String?
  companyId     String?
  createdAt     DateTime  @default(now())
}
```

**NotificationType Enum**:
- APPLICATION_STATUS
- NEW_APPLICATION
- JOB_ALERT
- INTERVIEW_INVITE
- MESSAGE
- PROFILE_VIEW
- SUBSCRIPTION_LIMIT

### Notification Triggers

#### For Candidates:
1. **Application Status Change**: "Your application for [Job] is now [Status]"
2. **Interview Invite**: "You're invited to interview for [Job]"
3. **Job Alert**: "New jobs matching your preferences"
4. **Profile View**: "Your profile was viewed by [Company]"
5. **Application Received**: "Your application was received"

#### For Companies:
1. **New Application**: "[Candidate] applied for [Job]"
2. **Candidate Response**: "[Candidate] responded to interview invite"
3. **Subscription Limit**: "You've reached 80% of your monthly limit"
4. **Job Expiring**: "Your job posting expires in 3 days"

### Email Templates (To be created)
- Application status update
- Interview invitation
- Job alert digest
- New application notification

### API Endpoints (To be created)
- `GET /api/notifications` - Get user notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `PATCH /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

---

## ✅ Feature 4: Job Alerts System

### Database Changes
**Candidate Model** - Added fields:
```prisma
jobAlertEnabled    Boolean   @default(true)
alertFrequency     String    @default("DAILY") // DAILY, WEEKLY, INSTANT
preferredLocations String[]  @default([])
preferredJobTypes  String[]  @default([])
```

**JobAlert Model** - New table:
```prisma
model JobAlert {
  id          String    @id @default(cuid())
  candidateId String
  keywords    String[]  // Job title keywords
  locations   String[]
  jobTypes    String[]
  minSalary   String?
  skills      String[]
  isActive    Boolean   @default(true)
  lastSent    DateTime?
}
```

### How It Works
1. **Candidate sets preferences**: Skills, locations, job types, salary
2. **System matches new jobs**: Daily/weekly/instant based on frequency
3. **Email digest sent**: List of matching jobs
4. **Click-through tracking**: Monitor which jobs get clicks

### Job Matching Algorithm
```typescript
Match if:
- Job skills overlap with candidate skills (>= 50%)
- Job location in preferred locations OR remote
- Job type matches preferences
- Salary >= minimum expected
- Job posted after last alert sent
```

### API Endpoints (To be created)
- `POST /api/job-alerts` - Create job alert
- `GET /api/job-alerts` - Get my alerts
- `PATCH /api/job-alerts/:id` - Update alert
- `DELETE /api/job-alerts/:id` - Delete alert
- `POST /api/job-alerts/test` - Test alert (see matching jobs)

---

## ✅ Feature 5: Admin Approval for Companies

### Database Changes
**Company Model** - Added fields:
```prisma
approvalStatus  CompanyApprovalStatus @default(PENDING)
rejectionReason String?
```

**CompanyApprovalStatus Enum**:
- PENDING
- APPROVED
- REJECTED

### Approval Workflow
```
1. Company registers → Status: PENDING
2. Admin reviews company details
3. Admin approves/rejects
4. If approved → Company can post jobs
5. If rejected → Company sees rejection reason
```

### Restrictions for Pending Companies
- ❌ Cannot post jobs
- ❌ Cannot search candidates
- ❌ Cannot download resumes
- ✅ Can complete profile
- ✅ Can view pricing plans

### API Endpoints (To be created)
- `GET /api/admin/companies/pending` - List pending companies
- `POST /api/admin/companies/:id/approve` - Approve company
- `POST /api/admin/companies/:id/reject` - Reject with reason
- `GET /api/companies/approval-status` - Check my status

---

## 🔧 Implementation Steps

### Step 1: Run Database Migration
```bash
cd backend
npx prisma migrate dev --name add_mvp_features
npx prisma generate
```

### Step 2: Create Services
1. **NotificationService** - Handle all notifications
2. **JobAlertService** - Match jobs and send alerts
3. **EmailService** - Send emails (using nodemailer)
4. **ApprovalService** - Handle company approvals

### Step 3: Create Controllers
1. **NotificationsController**
2. **JobAlertsController**
3. **AdminController** (for approvals)

### Step 4: Update Existing Services
1. **ApplicationsService** - Add status update with notifications
2. **JobsService** - Add status management
3. **CompaniesService** - Add approval checks

### Step 5: Create Frontend Components
1. **NotificationBell** - Header notification icon
2. **JobAlertSettings** - Candidate preferences page
3. **ApplicationStatusTimeline** - Visual status tracker
4. **AdminApprovalPanel** - Admin dashboard
5. **InterviewScheduler** - Schedule interview UI

### Step 6: Email Templates
1. Create HTML email templates
2. Set up nodemailer with SMTP
3. Add email queue (optional: Bull/Redis)

---

## 📊 Database Migration Summary

### New Tables:
- `Notification` - Store all notifications
- `JobAlert` - Store job alert preferences

### Modified Tables:
- `User` - Added `notifications` relation
- `Company` - Added `approvalStatus`, `rejectionReason`
- `Candidate` - Added job alert preferences
- `Application` - Added interview details, rejection reason, feedback

### New Enums:
- `CompanyApprovalStatus`
- `NotificationType`

---

## 🎯 Success Metrics

### Feature 1: Job Status Management
- % of jobs in each status
- Average time from draft to published
- Job repost rate

### Feature 2: Application Workflow
- Average time to first status update
- Interview scheduling rate
- Rejection feedback rate

### Feature 3: Notifications
- Email open rate
- Click-through rate
- Notification read rate

### Feature 4: Job Alerts
- Alert subscription rate
- Job match accuracy
- Application rate from alerts

### Feature 5: Admin Approval
- Average approval time
- Approval rate
- Rejection reasons distribution

---

## 🚀 Next Steps After Implementation

1. **Testing**: Unit tests, integration tests
2. **Documentation**: API docs, user guides
3. **Monitoring**: Set up error tracking (Sentry)
4. **Analytics**: Track user behavior (Mixpanel/Google Analytics)
5. **Performance**: Optimize database queries, add caching

---

## 📝 Notes

- All features are designed to work together
- Notifications are central to user engagement
- Job alerts drive daily active users
- Admin approval ensures platform quality
- Application workflow improves candidate experience

**Estimated Implementation Time**: 3-4 days for backend + 2-3 days for frontend = **1 week total**
