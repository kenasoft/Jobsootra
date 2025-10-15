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
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let NotificationsService = class NotificationsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createNotification(data) {
        return this.prisma.notification.create({
            data: {
                ...data,
                type: data.type,
            },
        });
    }
    async getUserNotifications(userId, limit = 50) {
        return this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    async getUnreadCount(userId) {
        return this.prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });
    }
    async markAsRead(notificationId, userId) {
        return this.prisma.notification.updateMany({
            where: {
                id: notificationId,
                userId,
            },
            data: {
                isRead: true,
            },
        });
    }
    async markAllAsRead(userId) {
        return this.prisma.notification.updateMany({
            where: {
                userId,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
    }
    async deleteNotification(notificationId, userId) {
        return this.prisma.notification.deleteMany({
            where: {
                id: notificationId,
                userId,
            },
        });
    }
    async notifyApplicationStatusChange(candidateUserId, jobTitle, companyName, newStatus, applicationId) {
        const statusMessages = {
            REVIEWED: 'Your application is being reviewed',
            SHORTLISTED: 'Congratulations! You have been shortlisted',
            INTERVIEW_SCHEDULED: 'You have been invited for an interview',
            ACCEPTED: 'Congratulations! Your application has been accepted',
            REJECTED: 'Your application status has been updated',
        };
        return this.createNotification({
            userId: candidateUserId,
            type: 'APPLICATION_STATUS',
            title: `Application Update: ${jobTitle}`,
            message: `${statusMessages[newStatus] || 'Your application status has changed'} for ${jobTitle} at ${companyName}`,
            link: `/candidate/applications/${applicationId}`,
            applicationId,
        });
    }
    async notifyNewApplication(companyUserId, candidateName, jobTitle, applicationId, jobId) {
        return this.createNotification({
            userId: companyUserId,
            type: 'NEW_APPLICATION',
            title: 'New Application Received',
            message: `${candidateName} has applied for ${jobTitle}`,
            link: `/company/applications/${applicationId}`,
            applicationId,
            jobId,
        });
    }
    async notifyInterviewInvite(candidateUserId, jobTitle, companyName, interviewDate, applicationId) {
        return this.createNotification({
            userId: candidateUserId,
            type: 'INTERVIEW_INVITE',
            title: 'Interview Invitation',
            message: `You're invited to interview for ${jobTitle} at ${companyName} on ${interviewDate.toLocaleDateString()}`,
            link: `/candidate/applications/${applicationId}`,
            applicationId,
        });
    }
    async notifyJobAlert(candidateUserId, matchingJobsCount) {
        return this.createNotification({
            userId: candidateUserId,
            type: 'JOB_ALERT',
            title: 'New Job Matches',
            message: `${matchingJobsCount} new jobs match your preferences`,
            link: '/jobs',
        });
    }
    async notifySubscriptionLimit(companyUserId, limitType, percentage) {
        return this.createNotification({
            userId: companyUserId,
            type: 'SUBSCRIPTION_LIMIT',
            title: 'Subscription Limit Warning',
            message: `You've used ${percentage}% of your monthly ${limitType} limit`,
            link: '/company/subscription',
        });
    }
    async notifyProfileView(candidateUserId, companyName, companyId) {
        return this.createNotification({
            userId: candidateUserId,
            type: 'PROFILE_VIEW',
            title: 'Profile Viewed',
            message: `${companyName} viewed your profile`,
            link: '/candidate/profile',
            companyId,
        });
    }
    async notifyNewJob(candidateUserId, jobTitle, companyName, jobId) {
        return this.createNotification({
            userId: candidateUserId,
            type: 'JOB_ALERT',
            title: 'New Job Posted',
            message: `${companyName} posted a new job: ${jobTitle}`,
            link: `/jobs/${jobId}`,
            jobId,
        });
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map