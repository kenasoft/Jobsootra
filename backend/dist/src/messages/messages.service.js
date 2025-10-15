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
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MessagesService = class MessagesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async sendMessage(senderId, createMessageDto) {
        const { receiverId, subject, content, jobId, applicationId } = createMessageDto;
        const receiver = await this.prisma.user.findUnique({
            where: { id: receiverId },
            include: {
                candidate: true,
                hr: true,
                company: true,
            },
        });
        if (!receiver) {
            throw new common_1.NotFoundException('Receiver not found');
        }
        const sender = await this.prisma.user.findUnique({
            where: { id: senderId },
            include: {
                hr: true,
                company: true,
                candidate: true,
            },
        });
        if ((sender.hr || sender.company) && receiver.candidate) {
            const existingConversation = await this.prisma.message.findFirst({
                where: {
                    OR: [
                        { senderId: receiverId, receiverId: senderId },
                        { senderId: senderId, receiverId: receiverId },
                    ],
                },
            });
            if (!existingConversation) {
                const companyId = sender.company?.id || sender.hr?.companyId;
                const candidateApplication = await this.prisma.application.findFirst({
                    where: {
                        candidateId: receiver.candidate.id,
                        job: {
                            companyId: companyId,
                        },
                    },
                });
                if (!candidateApplication) {
                    const contactUnlocked = await this.prisma.usageRecord.findFirst({
                        where: {
                            userId: senderId,
                            candidateId: receiver.candidate.id,
                            action: 'VIEW_CONTACT',
                        },
                    });
                    if (!contactUnlocked) {
                        throw new common_1.ForbiddenException('You must unlock candidate contact details (costs credits) before initiating a message. Alternatively, wait for the candidate to message you first.');
                    }
                }
            }
        }
        return this.prisma.message.create({
            data: {
                senderId,
                receiverId,
                subject,
                content,
                jobId,
                applicationId,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        avatar: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        avatar: true,
                    },
                },
                job: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                application: {
                    select: {
                        id: true,
                        status: true,
                    },
                },
            },
        });
    }
    async getMyMessages(userId) {
        return this.prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId },
                    { receiverId: userId },
                ],
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        avatar: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        avatar: true,
                    },
                },
                job: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
                application: {
                    select: {
                        id: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getConversation(userId, otherUserId) {
        return this.prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: userId },
                ],
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        avatar: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        avatar: true,
                    },
                },
                job: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
    }
    async markAsRead(messageId, userId) {
        const message = await this.prisma.message.findUnique({
            where: { id: messageId },
        });
        if (!message) {
            throw new common_1.NotFoundException('Message not found');
        }
        if (message.receiverId !== userId) {
            throw new common_1.ForbiddenException('You can only mark your own received messages as read');
        }
        return this.prisma.message.update({
            where: { id: messageId },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
    }
    async getUnreadCount(userId) {
        return this.prisma.message.count({
            where: {
                receiverId: userId,
                isRead: false,
            },
        });
    }
    async deleteMessage(messageId, userId) {
        const message = await this.prisma.message.findUnique({
            where: { id: messageId },
        });
        if (!message) {
            throw new common_1.NotFoundException('Message not found');
        }
        if (message.senderId !== userId) {
            throw new common_1.ForbiddenException('You can only delete messages you sent');
        }
        return this.prisma.message.delete({
            where: { id: messageId },
        });
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MessagesService);
//# sourceMappingURL=messages.service.js.map