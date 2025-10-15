import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async sendMessage(senderId: string, createMessageDto: CreateMessageDto) {
    const { receiverId, subject, content, jobId, applicationId } = createMessageDto;

    // Verify receiver exists
    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
      include: {
        candidate: true,
        hr: true,
        company: true,
      },
    });

    if (!receiver) {
      throw new NotFoundException('Receiver not found');
    }

    // Get sender info
    const sender = await this.prisma.user.findUnique({
      where: { id: senderId },
      include: {
        hr: true,
        company: true,
        candidate: true,
      },
    });

    // MESSAGING RULES ENFORCEMENT
    // If sender is HR/Company and receiver is Candidate
    if ((sender.hr || sender.company) && receiver.candidate) {
      // Check if conversation already exists (candidate messaged first)
      const existingConversation = await this.prisma.message.findFirst({
        where: {
          OR: [
            { senderId: receiverId, receiverId: senderId },
            { senderId: senderId, receiverId: receiverId },
          ],
        },
      });

      // If no existing conversation, check if candidate applied to company's job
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

        // If candidate hasn't applied, check if contact was unlocked (credit spent)
        if (!candidateApplication) {
          // Check if HR has viewed/unlocked this candidate's contact
          const contactUnlocked = await this.prisma.usageRecord.findFirst({
            where: {
              userId: senderId,
              candidateId: receiver.candidate.id,
              action: 'VIEW_CONTACT',
            },
          });

          if (!contactUnlocked) {
            throw new ForbiddenException(
              'You must unlock candidate contact details (costs credits) before initiating a message. Alternatively, wait for the candidate to message you first.'
            );
          }
        }
      }
    }

    // Create message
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

  async getMyMessages(userId: string) {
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

  async getConversation(userId: string, otherUserId: string) {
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

  async markAsRead(messageId: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Only receiver can mark as read
    if (message.receiverId !== userId) {
      throw new ForbiddenException('You can only mark your own received messages as read');
    }

    return this.prisma.message.update({
      where: { id: messageId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.message.count({
      where: {
        receiverId: userId,
        isRead: false,
      },
    });
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Only sender can delete
    if (message.senderId !== userId) {
      throw new ForbiddenException('You can only delete messages you sent');
    }

    return this.prisma.message.delete({
      where: { id: messageId },
    });
  }
}
