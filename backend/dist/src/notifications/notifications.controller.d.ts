import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getUserNotifications(req: any, limit?: string): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        userId: string;
        companyId: string | null;
        title: string;
        type: import(".prisma/client").$Enums.NotificationType;
        jobId: string | null;
        link: string | null;
        isRead: boolean;
        isEmailSent: boolean;
        applicationId: string | null;
    }[]>;
    getUnreadCount(req: any): Promise<number>;
    markAsRead(id: string, req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllAsRead(req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
    deleteNotification(id: string, req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
