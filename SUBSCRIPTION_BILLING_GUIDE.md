# Subscription & Billing System Guide

## Overview
Joblomo now includes a comprehensive subscription-based billing system for companies with usage limits and tracking.

## Subscription Plans

### 1. **FREE Plan** (Default)
- **Price**: ₹0/month
- **Candidate Searches**: 10/month
- **Resume Downloads**: 5/month
- **Job Postings**: 1 active
- **Trial Period**: 14 days
- **Support**: Basic

### 2. **BASIC Plan**
- **Price**: ₹4,999/month
- **Candidate Searches**: 50/month
- **Resume Downloads**: 25/month
- **Job Postings**: 5 active
- **Support**: Email
- **Features**: Job analytics

### 3. **PROFESSIONAL Plan**
- **Price**: ₹14,999/month
- **Candidate Searches**: 200/month
- **Resume Downloads**: 100/month
- **Job Postings**: 20 active
- **Support**: Priority
- **Features**: Advanced analytics, HR team management

### 4. **ENTERPRISE Plan**
- **Price**: ₹49,999/month
- **Candidate Searches**: Unlimited
- **Resume Downloads**: Unlimited
- **Job Postings**: Unlimited
- **Support**: 24/7 dedicated
- **Features**: Custom integrations, API access, White-label option

## Database Schema

### New Models

#### CompanySubscription
```prisma
- id: Unique identifier
- plan: FREE | BASIC | PROFESSIONAL | ENTERPRISE
- status: ACTIVE | EXPIRED | CANCELLED | TRIAL
- candidateSearchLimit: Monthly search limit
- resumeDownloadLimit: Monthly download limit
- jobPostingLimit: Active job limit
- monthlyPrice: Subscription cost
- startDate: Subscription start
- endDate: Billing period end
```

#### UsageRecord
```prisma
- id: Unique identifier
- companyId: Company reference
- action: CANDIDATE_SEARCH | RESUME_DOWNLOAD | JOB_POST
- candidateId: For tracking downloads
- month: 1-12
- year: e.g., 2025
- createdAt: Timestamp
```

## Setup Instructions

### 1. Run Database Migration

```bash
cd backend
npx prisma migrate dev --name add_subscriptions
npx prisma generate
```

This will:
- Create subscription tables
- Generate TypeScript types
- Link subscriptions to companies

### 2. Restart Backend

```bash
npm run start:dev
```

### 3. Seed Default Subscriptions (Optional)

Create a seed script to add subscriptions to existing companies:

```bash
npx prisma db seed
```

## API Endpoints

### Get All Plans
```
GET /api/subscriptions/plans
Public endpoint to view available plans
```

### Get My Subscription
```
GET /api/subscriptions/my-subscription
Auth: COMPANY_ADMIN
Returns current subscription details
```

### Get Usage Statistics
```
GET /api/subscriptions/usage
Auth: COMPANY_ADMIN, HR
Returns current month usage stats
```

### Upgrade Plan
```
POST /api/subscriptions/upgrade
Auth: COMPANY_ADMIN
Body: { "plan": "BASIC" | "PROFESSIONAL" | "ENTERPRISE" }
```

## Usage Tracking

### Automatic Tracking
The system automatically tracks:
1. **Candidate Searches**: When viewing candidate list
2. **Resume Downloads**: When downloading candidate resumes
3. **Job Postings**: When creating new jobs

### Limit Enforcement
- Checks are performed before allowing actions
- Users see clear error messages when limits are reached
- Usage resets monthly (1st of each month)

## Frontend Integration

### API Client Methods (to be added)

```typescript
// Get subscription plans
api.getSubscriptionPlans()

// Get my subscription
api.getMySubscription()

// Get usage stats
api.getUsageStats()

// Upgrade plan
api.upgradePlan(plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE')
```

### Usage Display Components

1. **Subscription Badge** - Show current plan
2. **Usage Progress Bars** - Display limits
3. **Upgrade Prompts** - When limits reached
4. **Billing Page** - Manage subscription

## Implementation Details

### Service Methods

#### `checkUsageLimit(companyId, action)`
- Validates if action is allowed
- Throws ForbiddenException if limit reached
- Returns usage stats

#### `trackUsage(companyId, action, candidateId?)`
- Records usage in database
- Increments monthly counter

#### `getUsageStats(companyId)`
- Returns current month usage
- Shows remaining quota

#### `upgradePlan(companyId, newPlan)`
- Updates subscription
- Applies new limits immediately
- Extends billing period

### Middleware Integration

Add to candidate search and resume download endpoints:

```typescript
// Before allowing search
await subscriptionsService.checkUsageLimit(companyId, 'CANDIDATE_SEARCH');
// ... perform search
await subscriptionsService.trackUsage(companyId, 'CANDIDATE_SEARCH');
```

## Business Logic

### Trial Period
- New companies get 14-day FREE trial
- Full access to FREE plan features
- Auto-converts to FREE after trial

### Monthly Reset
- Usage counters reset on 1st of each month
- Subscription renews monthly
- Grace period: 3 days after expiry

### Upgrade Flow
1. User selects new plan
2. Payment processed (to be integrated)
3. Subscription updated immediately
4. New limits applied
5. Usage continues with new quota

### Downgrade Flow
1. User requests downgrade
2. Takes effect at end of billing period
3. Data retained
4. Limits reduced next month

## Payment Integration (Future)

Recommended payment gateways:
- **Stripe**: Best for SaaS subscriptions
- **Razorpay**: For Indian market
- **PayPal**: International coverage

### Stripe Integration Steps
1. Install Stripe SDK
2. Create webhook endpoints
3. Handle subscription events
4. Update subscription status

## Monitoring & Analytics

### Key Metrics to Track
- Monthly Recurring Revenue (MRR)
- Churn rate
- Upgrade conversion rate
- Average usage per plan
- Popular features

### Reports to Generate
- Revenue by plan
- Usage trends
- Limit breach attempts
- Upgrade opportunities

## Security Considerations

1. **Rate Limiting**: Prevent abuse
2. **Audit Logs**: Track all subscription changes
3. **Payment Security**: PCI compliance
4. **Data Privacy**: GDPR compliance

## Testing

### Test Scenarios
1. Create company → Gets FREE plan
2. Reach search limit → See error
3. Upgrade plan → Limits increase
4. Month rollover → Usage resets
5. Expired subscription → Access blocked

### Test Data
```typescript
// Create test subscriptions
await subscriptionsService.createDefaultSubscription(companyId);
await subscriptionsService.upgradePlan(companyId, 'PROFESSIONAL');
```

## Troubleshooting

### Common Issues

**Issue**: Subscription not found
**Solution**: Run `createDefaultSubscription()` for company

**Issue**: Usage not tracking
**Solution**: Check `trackUsage()` is called after actions

**Issue**: Limits not enforcing
**Solution**: Verify `checkUsageLimit()` before actions

**Issue**: Migration fails
**Solution**: Check Prisma schema syntax, run `prisma format`

## Next Steps

1. ✅ Database schema created
2. ✅ Backend service implemented
3. ⏳ Run migration
4. ⏳ Add middleware to enforce limits
5. ⏳ Create frontend UI components
6. ⏳ Integrate payment gateway
7. ⏳ Add admin dashboard for monitoring
8. ⏳ Implement email notifications

## Support

For issues or questions about the billing system:
- Check logs in `backend/logs`
- Review usage records in database
- Contact development team

---

**Version**: 1.0.0  
**Last Updated**: 2025-10-06
