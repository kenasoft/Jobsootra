import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionPlan } from '@prisma/client';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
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
    getMySubscription(req: any): Promise<{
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
    getUsageStats(req: any): Promise<{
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
    upgradePlan(req: any, body: {
        plan: SubscriptionPlan;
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
    addCredits(companyId: string, body: {
        action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST';
        credits: number;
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
    setCustomLimits(companyId: string, body: {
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
    extendSubscription(companyId: string, body: {
        months: number;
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
    getUsageLogs(req: any, month?: string, year?: string): Promise<{
        logs: any[];
        summary: any;
        period: {
            month: number;
            year: number;
        };
    }>;
    debugUsageLogs(req: any): Promise<{
        companyId: string;
        companyName: string;
        totalRecords: number;
        records: {
            id: string;
            createdAt: Date;
            userId: string | null;
            companyId: string;
            action: string;
            candidateId: string | null;
            month: number;
            year: number;
        }[];
        currentMonth: number;
        currentYear: number;
    }>;
}
