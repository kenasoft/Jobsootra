import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async createNotification(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    jobId?: string;
    applicationId?: string;
    companyId?: string;
  }) {
    return this.prisma.notification.create({
      data: {
        ...data,
        type: data.type as any, // Will be typed after migration
      },
    });
  }

  async getUserNotifications(userId: string, limit: number = 50) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId, // Ensure user owns the notification
      },
      data: {
        isRead: true,
      },
    });
  }

  async markAllAsRead(userId: string) {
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

  async deleteNotification(notificationId: string, userId: string) {
    return this.prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId,
      },
    });
  }

  // Notification templates
  async notifyApplicationStatusChange(
    candidateUserId: string,
    jobTitle: string,
    companyName: string,
    newStatus: string,
    applicationId: string,
  ) {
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

  async notifyNewApplication(
    companyUserId: string,
    candidateName: string,
    jobTitle: string,
    applicationId: string,
    jobId: string,
  ) {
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

  async notifyInterviewInvite(
    candidateUserId: string,
    jobTitle: string,
    companyName: string,
    interviewDate: Date,
    applicationId: string,
  ) {
    return this.createNotification({
      userId: candidateUserId,
      type: 'INTERVIEW_INVITE',
      title: 'Interview Invitation',
      message: `You're invited to interview for ${jobTitle} at ${companyName} on ${interviewDate.toLocaleDateString()}`,
      link: `/candidate/applications/${applicationId}`,
      applicationId,
    });
  }

  async notifyJobAlert(
    candidateUserId: string,
    matchingJobsCount: number,
  ) {
    return this.createNotification({
      userId: candidateUserId,
      type: 'JOB_ALERT',
      title: 'New Job Matches',
      message: `${matchingJobsCount} new jobs match your preferences`,
      link: '/jobs',
    });
  }

  async notifySubscriptionLimit(
    companyUserId: string,
    limitType: string,
    percentage: number,
  ) {
    return this.createNotification({
      userId: companyUserId,
      type: 'SUBSCRIPTION_LIMIT',
      title: 'Subscription Limit Warning',
      message: `You've used ${percentage}% of your monthly ${limitType} limit`,
      link: '/company/subscription',
    });
  }

  async notifyProfileView(
    candidateUserId: string,
    companyName: string,
    companyId: string,
  ) {
    return this.createNotification({
      userId: candidateUserId,
      type: 'PROFILE_VIEW',
      title: 'Profile Viewed',
      message: `${companyName} viewed your profile`,
      link: '/candidate/profile',
      companyId,
    });
  }

  async notifyNewJob(
    candidateUserId: string,
    jobTitle: string,
    companyName: string,
    jobId: string,
  ) {
    return this.createNotification({
      userId: candidateUserId,
      type: 'JOB_ALERT',
      title: 'New Job Posted',
      message: `${companyName} posted a new job: ${jobTitle}`,
      link: `/jobs/${jobId}`,
      jobId,
    });
  }
}
