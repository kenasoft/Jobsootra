import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
export declare class MessagesService {
    private prisma;
    constructor(prisma: PrismaService);
    sendMessage(senderId: string, createMessageDto: CreateMessageDto): Promise<{
        job: {
            id: string;
            title: string;
        };
        application: {
            id: string;
            status: import(".prisma/client").$Enums.ApplicationStatus;
        };
        sender: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string;
        };
        receiver: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        jobId: string | null;
        isRead: boolean;
        applicationId: string | null;
        receiverId: string;
        subject: string | null;
        content: string;
        senderId: string;
        readAt: Date | null;
    }>;
    getMyMessages(userId: string): Promise<({
        job: {
            id: string;
            title: string;
        };
        application: {
            id: string;
            status: import(".prisma/client").$Enums.ApplicationStatus;
        };
        sender: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string;
        };
        receiver: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        jobId: string | null;
        isRead: boolean;
        applicationId: string | null;
        receiverId: string;
        subject: string | null;
        content: string;
        senderId: string;
        readAt: Date | null;
    })[]>;
    getConversation(userId: string, otherUserId: string): Promise<({
        job: {
            id: string;
            title: string;
        };
        sender: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string;
        };
        receiver: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        jobId: string | null;
        isRead: boolean;
        applicationId: string | null;
        receiverId: string;
        subject: string | null;
        content: string;
        senderId: string;
        readAt: Date | null;
    })[]>;
    markAsRead(messageId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        jobId: string | null;
        isRead: boolean;
        applicationId: string | null;
        receiverId: string;
        subject: string | null;
        content: string;
        senderId: string;
        readAt: Date | null;
    }>;
    getUnreadCount(userId: string): Promise<number>;
    deleteMessage(messageId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        jobId: string | null;
        isRead: boolean;
        applicationId: string | null;
        receiverId: string;
        subject: string | null;
        content: string;
        senderId: string;
        readAt: Date | null;
    }>;
}
