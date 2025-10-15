import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionPlan } from '@prisma/client';
export declare class SubscriptionsService {
    private prisma;
    constructor(prisma: PrismaService);
    private readonly PLAN_LIMITS;
    createDefaultSubscription(companyId: string): Promise<{
        id: string;
        plan: import(".prisma/client").$Enums.SubscriptionPlan;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        startDate: Date;
        endDate: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getCompanySubscription(companyId: string): Promise<{
        id: string;
        plan: import(".prisma/client").$Enums.SubscriptionPlan;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        startDate: Date;
        endDate: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    checkUsageLimit(companyId: string, action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST'): Promise<{
        allowed: boolean;
        usage: number;
        limit: number;
    }>;
    trackUsage(companyId: string, action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST', userId?: string, candidateId?: string): Promise<void>;
    getUsageStats(companyId: string): Promise<{
        subscription: {
            id: string;
            plan: import(".prisma/client").$Enums.SubscriptionPlan;
            status: import(".prisma/client").$Enums.SubscriptionStatus;
            candidateSearchLimit: number;
            resumeDownloadLimit: number;
            jobPostingLimit: number;
            monthlyPrice: number;
            startDate: Date;
            endDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
        usage: {
            candidateSearch: {
                used: number;
                limit: number;
                remaining: string | number;
            };
            resumeDownload: {
                used: number;
                limit: number;
                remaining: string | number;
            };
            jobPosting: {
                used: number;
                limit: number;
                remaining: string | number;
            };
        };
    }>;
    upgradePlan(companyId: string, newPlan: SubscriptionPlan): Promise<{
        id: string;
        plan: import(".prisma/client").$Enums.SubscriptionPlan;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        startDate: Date;
        endDate: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getAllPlans(): Promise<({
        features: string[];
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        plan: string;
    } | {
        features: string[];
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        plan: string;
    } | {
        features: string[];
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        plan: string;
    } | {
        features: string[];
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        plan: string;
    })[]>;
    private getPlanFeatures;
    private getTrialEndDate;
    private getNextBillingDate;
    addCredits(companyId: string, action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST', credits: number): Promise<{
        id: string;
        plan: import(".prisma/client").$Enums.SubscriptionPlan;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        startDate: Date;
        endDate: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    setCustomLimits(companyId: string, limits: {
        candidateSearchLimit?: number;
        resumeDownloadLimit?: number;
        jobPostingLimit?: number;
    }): Promise<{
        id: string;
        plan: import(".prisma/client").$Enums.SubscriptionPlan;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        startDate: Date;
        endDate: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getAllCompanySubscriptions(): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        };
        subscription: {
            id: string;
            plan: import(".prisma/client").$Enums.SubscriptionPlan;
            status: import(".prisma/client").$Enums.SubscriptionStatus;
            candidateSearchLimit: number;
            resumeDownloadLimit: number;
            jobPostingLimit: number;
            monthlyPrice: number;
            startDate: Date;
            endDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string | null;
        name: string;
        phone: string | null;
        industry: string | null;
        website: string | null;
        location: string | null;
        description: string | null;
        userId: string;
        logo: string | null;
        size: string | null;
        approvalStatus: import(".prisma/client").$Enums.CompanyApprovalStatus;
        rejectionReason: string | null;
        advisorId: string | null;
        subscriptionId: string | null;
    })[]>;
    extendSubscription(companyId: string, months: number): Promise<{
        id: string;
        plan: import(".prisma/client").$Enums.SubscriptionPlan;
        status: import(".prisma/client").$Enums.SubscriptionStatus;
        candidateSearchLimit: number;
        resumeDownloadLimit: number;
        jobPostingLimit: number;
        monthlyPrice: number;
        startDate: Date;
        endDate: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getUsageLogs(companyId: string, month?: number, year?: number): Promise<{
        logs: any[];
        summary: any;
        period: {
            month: number;
            year: number;
        };
    }>;
}
