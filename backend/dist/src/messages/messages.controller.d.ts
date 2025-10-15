import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
export declare class MessagesController {
    private readonly messagesService;
    constructor(messagesService: MessagesService);
    sendMessage(req: any, createMessageDto: CreateMessageDto): Promise<{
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
    getMyMessages(req: any): Promise<({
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
    getConversation(req: any, userId: string): Promise<({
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
    getUnreadCount(req: any): Promise<number>;
    markAsRead(req: any, id: string): Promise<{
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
    deleteMessage(req: any, id: string): Promise<{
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
