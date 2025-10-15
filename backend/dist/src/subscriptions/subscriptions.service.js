"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let SubscriptionsService = class SubscriptionsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.PLAN_LIMITS = {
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
                monthlyPrice: 1999,
            },
            PROFESSIONAL: {
                candidateSearchLimit: 150,
                resumeDownloadLimit: 80,
                jobPostingLimit: 15,
                monthlyPrice: 4999,
            },
            ENTERPRISE: {
                candidateSearchLimit: -1,
                resumeDownloadLimit: -1,
                jobPostingLimit: -1,
                monthlyPrice: 49999,
            },
        };
    }
    async createDefaultSubscription(companyId) {
        const subscription = await this.prisma.companySubscription.create({
            data: {
                plan: client_1.SubscriptionPlan.FREE,
                status: client_1.SubscriptionStatus.TRIAL,
                ...this.PLAN_LIMITS.FREE,
                startDate: new Date(),
                endDate: this.getTrialEndDate(),
            },
        });
        await this.prisma.company.update({
            where: { id: companyId },
            data: { subscriptionId: subscription.id },
        });
        return subscription;
    }
    async getCompanySubscription(companyId) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
            include: { subscription: true },
        });
        if (!company?.subscription) {
            return this.createDefaultSubscription(companyId);
        }
        return company.subscription;
    }
    async checkUsageLimit(companyId, action) {
        const subscription = await this.getCompanySubscription(companyId);
        if (subscription.status === client_1.SubscriptionStatus.EXPIRED || subscription.status === client_1.SubscriptionStatus.CANCELLED) {
            throw new common_1.ForbiddenException('Your subscription has expired. Please upgrade to continue.');
        }
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        const usage = await this.prisma.usageRecord.count({
            where: {
                companyId,
                action,
                month: currentMonth,
                year: currentYear,
            },
        });
        let limit;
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
        if (limit === -1) {
            return { allowed: true, usage, limit };
        }
        if (usage >= limit) {
            throw new common_1.ForbiddenException(`You have reached your monthly ${action.toLowerCase().replace('_', ' ')} limit (${limit}). Please upgrade your plan.`);
        }
        return { allowed: true, usage, limit };
    }
    async trackUsage(companyId, action, userId, candidateId) {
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
    async getUsageStats(companyId) {
        const subscription = await this.getCompanySubscription(companyId);
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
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
    async upgradePlan(companyId, newPlan) {
        const subscription = await this.getCompanySubscription(companyId);
        const planLimits = this.PLAN_LIMITS[newPlan];
        return this.prisma.companySubscription.update({
            where: { id: subscription.id },
            data: {
                plan: newPlan,
                status: client_1.SubscriptionStatus.ACTIVE,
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
            features: this.getPlanFeatures(plan),
        }));
    }
    getPlanFeatures(plan) {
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
    getTrialEndDate() {
        const date = new Date();
        date.setDate(date.getDate() + 14);
        return date;
    }
    getNextBillingDate() {
        const date = new Date();
        date.setMonth(date.getMonth() + 1);
        return date;
    }
    async addCredits(companyId, action, credits) {
        const subscription = await this.getCompanySubscription(companyId);
        let updateData = {};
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
    async setCustomLimits(companyId, limits) {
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
    async extendSubscription(companyId, months) {
        const subscription = await this.getCompanySubscription(companyId);
        const newEndDate = new Date(subscription.endDate || new Date());
        newEndDate.setMonth(newEndDate.getMonth() + months);
        return this.prisma.companySubscription.update({
            where: { id: subscription.id },
            data: {
                endDate: newEndDate,
                status: client_1.SubscriptionStatus.ACTIVE,
            },
        });
    }
    async getUsageLogs(companyId, month, year) {
        const currentMonth = month || new Date().getMonth() + 1;
        const currentYear = year || new Date().getFullYear();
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
        const enrichedLogs = await Promise.all(logs.map(async (log) => {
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
                }
                catch (error) {
                    return log;
                }
            }
            return log;
        }));
        const summary = enrichedLogs.reduce((acc, log) => {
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
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map