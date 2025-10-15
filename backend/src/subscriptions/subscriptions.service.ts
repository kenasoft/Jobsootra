import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionPlan, SubscriptionStatus } from '@prisma/client';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  // Subscription plan configurations (Prices in INR)
  private readonly PLAN_LIMITS = {
    FREE: {
      candidateSearchLimit: 40,
      resumeDownloadLimit: 20,
      jobPostingLimit: 2,
      monthlyPrice: 0,
    },
    BASIC: {
      candidateSearchLimit: 80,
      resumeDownloadLimit: 40,
      jobPostingLimit: 8,
      monthlyPrice: 1999, // ₹1,999/month
    },
    PROFESSIONAL: {
      candidateSearchLimit: 150,
      resumeDownloadLimit: 80,
      jobPostingLimit: 15,
      monthlyPrice: 4999, // ₹4,999/month
    },
    ENTERPRISE: {
      candidateSearchLimit: -1, // Unlimited
      resumeDownloadLimit: -1, // Unlimited
      jobPostingLimit: -1, // Unlimited
      monthlyPrice: 49999, // ₹49,999/month
    },
  };

  async createDefaultSubscription(companyId: string) {
    // Create a FREE plan subscription for new companies
    const subscription = await this.prisma.companySubscription.create({
      data: {
        plan: SubscriptionPlan.FREE,
        status: SubscriptionStatus.TRIAL,
        ...this.PLAN_LIMITS.FREE,
        startDate: new Date(),
        endDate: this.getTrialEndDate(), // 14-day trial
      },
    });

    // Link subscription to company
    await this.prisma.company.update({
      where: { id: companyId },
      data: { subscriptionId: subscription.id },
    });

    return subscription;
  }

  async getCompanySubscription(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: { subscription: true },
    });

    if (!company?.subscription) {
      // Create default subscription if none exists
      return this.createDefaultSubscription(companyId);
    }

    return company.subscription;
  }

  async checkUsageLimit(companyId: string, action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST') {
    const subscription = await this.getCompanySubscription(companyId);
    
    // Check if subscription is active
    if (subscription.status === SubscriptionStatus.EXPIRED || subscription.status === SubscriptionStatus.CANCELLED) {
      throw new ForbiddenException('Your subscription has expired. Please upgrade to continue.');
    }

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Get current month usage
    const usage = await this.prisma.usageRecord.count({
      where: {
        companyId,
        action,
        month: currentMonth,
        year: currentYear,
      },
    });

    let limit: number;
    switch (action) {
      case 'CANDIDATE_SEARCH':
        limit = subscription.candidateSearchLimit;
        break;
      case 'RESUME_DOWNLOAD':
        limit = subscription.resumeDownloadLimit;
        break;
      case 'JOB_POST':
        limit = subscription.jobPostingLimit;
        break;
    }

    // -1 means unlimited
    if (limit === -1) {
      return { allowed: true, usage, limit };
    }

    if (usage >= limit) {
      throw new ForbiddenException(
        `You have reached your monthly ${action.toLowerCase().replace('_', ' ')} limit (${limit}). Please upgrade your plan.`
      );
    }

    return { allowed: true, usage, limit };
  }

  async trackUsage(companyId: string, action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST', userId?: string, candidateId?: string) {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    await this.prisma.usageRecord.create({
      data: {
        companyId,
        userId,
        action,
        candidateId,
        month: currentMonth,
        year: currentYear,
      },
    });
  }

  async getUsageStats(companyId: string) {
    const subscription = await this.getCompanySubscription(companyId);
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Count active jobs (not usage records) for job posting limit
    const activeJobsCount = await this.prisma.job.count({
      where: { 
        companyId, 
        status: 'ACTIVE' 
      },
    });

    const [searchCount, downloadCount] = await Promise.all([
      this.prisma.usageRecord.count({
        where: { companyId, action: 'CANDIDATE_SEARCH', month: currentMonth, year: currentYear },
      }),
      this.prisma.usageRecord.count({
        where: { companyId, action: 'RESUME_DOWNLOAD', month: currentMonth, year: currentYear },
      }),
    ]);

    return {
      subscription,
      usage: {
        candidateSearch: {
          used: searchCount,
          limit: subscription.candidateSearchLimit,
          remaining: subscription.candidateSearchLimit === -1 ? 'Unlimited' : subscription.candidateSearchLimit - searchCount,
        },
        resumeDownload: {
          used: downloadCount,
          limit: subscription.resumeDownloadLimit,
          remaining: subscription.resumeDownloadLimit === -1 ? 'Unlimited' : subscription.resumeDownloadLimit - downloadCount,
        },
        jobPosting: {
          used: activeJobsCount,
          limit: subscription.jobPostingLimit,
          remaining: subscription.jobPostingLimit === -1 ? 'Unlimited' : subscription.jobPostingLimit - activeJobsCount,
        },
      },
    };
  }

  async upgradePlan(companyId: string, newPlan: SubscriptionPlan) {
    const subscription = await this.getCompanySubscription(companyId);
    const planLimits = this.PLAN_LIMITS[newPlan];

    return this.prisma.companySubscription.update({
      where: { id: subscription.id },
      data: {
        plan: newPlan,
        status: SubscriptionStatus.ACTIVE,
        ...planLimits,
        startDate: new Date(),
        endDate: this.getNextBillingDate(),
      },
    });
  }

  async getAllPlans() {
    return Object.entries(this.PLAN_LIMITS).map(([plan, limits]) => ({
      plan,
      ...limits,
      features: this.getPlanFeatures(plan as SubscriptionPlan),
    }));
  }

  private getPlanFeatures(plan: SubscriptionPlan): string[] {
    const features = {
      FREE: [
        '40 candidate searches per month',
        '20 resume downloads per month',
        '2 active job postings',
        '2 HR team members',
        'Basic support',
      ],
      BASIC: [
        '80 candidate searches per month',
        '40 resume downloads per month',
        '8 active job postings',
        '6 HR team members',
        'Job analytics',
      ],
      PROFESSIONAL: [
        '150 candidate searches per month',
        '80 resume downloads per month',
        '15 active job postings',
        '10 HR team members',
        'Job analytics',
        'Email support',
        'Priority support',
      ],
      ENTERPRISE: [
        'Unlimited candidate searches',
        'Unlimited resume downloads',
        'Unlimited job postings',
        'Unlimited HR team members',
        '24/7 dedicated support',
        'Custom integrations',
        'API access',
        'White-label option',
      ],
    };

    return features[plan] || [];
  }

  private getTrialEndDate(): Date {
    const date = new Date();
    date.setDate(date.getDate() + 14); // 14-day trial
    return date;
  }

  private getNextBillingDate(): Date {
    const date = new Date();
    date.setMonth(date.getMonth() + 1); // Monthly billing
    return date;
  }

  // Admin methods for Super Admin and Career Advisors
  async addCredits(companyId: string, action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST', credits: number) {
    const subscription = await this.getCompanySubscription(companyId);
    
    let updateData: any = {};
    switch (action) {
      case 'CANDIDATE_SEARCH':
        updateData.candidateSearchLimit = subscription.candidateSearchLimit + credits;
        break;
      case 'RESUME_DOWNLOAD':
        updateData.resumeDownloadLimit = subscription.resumeDownloadLimit + credits;
        break;
      case 'JOB_POST':
        updateData.jobPostingLimit = subscription.jobPostingLimit + credits;
        break;
    }

    return this.prisma.companySubscription.update({
      where: { id: subscription.id },
      data: updateData,
    });
  }

  async setCustomLimits(companyId: string, limits: {
    candidateSearchLimit?: number;
    resumeDownloadLimit?: number;
    jobPostingLimit?: number;
  }) {
    const subscription = await this.getCompanySubscription(companyId);

    return this.prisma.companySubscription.update({
      where: { id: subscription.id },
      data: limits,
    });
  }

  async getAllCompanySubscriptions() {
    return this.prisma.company.findMany({
      include: {
        subscription: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async extendSubscription(companyId: string, months: number) {
    const subscription = await this.getCompanySubscription(companyId);
    const newEndDate = new Date(subscription.endDate || new Date());
    newEndDate.setMonth(newEndDate.getMonth() + months);

    return this.prisma.companySubscription.update({
      where: { id: subscription.id },
      data: {
        endDate: newEndDate,
        status: SubscriptionStatus.ACTIVE,
      },
    });
  }

  async getUsageLogs(companyId: string, month?: number, year?: number) {
    const currentMonth = month || new Date().getMonth() + 1;
    const currentYear = year || new Date().getFullYear();

    // First, get all logs (userId field might not exist yet if migration hasn't run)
    const logs = await this.prisma.usageRecord.findMany({
      where: {
        companyId,
        month: currentMonth,
        year: currentYear,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Try to enrich with user data if the relation exists
    const enrichedLogs = await Promise.all(
      logs.map(async (log: any) => {
        if (log.userId) {
          try {
            const user = await this.prisma.user.findUnique({
              where: { id: log.userId },
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            });
            return { ...log, user };
          } catch (error) {
            return log;
          }
        }
        return log;
      })
    );

    // Group by action and user
    const summary = enrichedLogs.reduce((acc: any, log: any) => {
      const action = log.action;
      if (!acc[action]) {
        acc[action] = {
          total: 0,
          byUser: {},
        };
      }
      acc[action].total++;
      
      const userName = log.user?.name || 'Unknown User';
      const userId = log.user?.id || 'unknown';
      if (!acc[action].byUser[userId]) {
        acc[action].byUser[userId] = {
          name: userName,
          email: log.user?.email || '',
          role: log.user?.role || '',
          count: 0,
        };
      }
      acc[action].byUser[userId].count++;
      
      return acc;
    }, {});

    return {
      logs: enrichedLogs,
      summary,
      period: { month: currentMonth, year: currentYear },
    };
  }
}
