import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ApplicationsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: string, createApplicationDto: CreateApplicationDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!candidate) {
      throw new ForbiddenException('Candidate profile not found');
    }

    // Check if already applied
    const existing = await this.prisma.application.findUnique({
      where: {
        jobId_candidateId: {
          jobId: createApplicationDto.jobId,
          candidateId: candidate.id,
        },
      },
    });

    if (existing) {
      throw new ForbiddenException('Already applied to this job');
    }

    // Use resume from candidate profile if not provided in application
    const resumeUrl = createApplicationDto.resumeUrl || candidate.resume;

    if (!resumeUrl) {
      throw new ForbiddenException('Please upload your resume in your profile before applying');
    }

    const application = await this.prisma.application.create({
      data: {
        jobId: createApplicationDto.jobId,
        candidateId: candidate.id,
        coverLetter: createApplicationDto.coverLetter,
        resumeUrl: resumeUrl,
      },
      include: {
        job: {
          include: {
            company: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    // Notify company about new application
    try {
      await this.notificationsService.notifyNewApplication(
        application.job.company.userId,
        candidate.user.name,
        application.job.title,
        application.id,
        application.jobId,
      );
    } catch (error) {
      console.error('Failed to send notification:', error);
    }

    return application;
  }

  async findAll(userId: string, userRole: string) {
    if (userRole === 'CANDIDATE') {
      const candidate = await this.prisma.candidate.findUnique({
        where: { userId },
      });

      return this.prisma.application.findMany({
        where: { candidateId: candidate.id },
        include: {
          job: {
            include: {
              company: true,
            },
          },
        },
        orderBy: {
          appliedAt: 'desc',
        },
      });
    }

    if (userRole === 'HR') {
      const hr = await this.prisma.hR.findUnique({
        where: { userId },
        include: { company: true },
      });

      return this.prisma.application.findMany({
        where: {
          job: {
            companyId: hr.companyId,
          },
        },
        include: {
          job: true,
          candidate: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
        },
        orderBy: {
          appliedAt: 'desc',
        },
      });
    }

    if (userRole === 'COMPANY_ADMIN') {
      const company = await this.prisma.company.findUnique({
        where: { userId },
      });

      return this.prisma.application.findMany({
        where: {
          job: {
            companyId: company.id,
          },
        },
        include: {
          job: true,
          candidate: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
        },
        orderBy: {
          appliedAt: 'desc',
        },
      });
    }

    // Super Admin or Career Advisor - see all
    return this.prisma.application.findMany({
      include: {
        job: {
          include: {
            company: true,
          },
        },
        candidate: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        appliedAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const application = await this.prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            company: true,
          },
        },
        candidate: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return application;
  }

  async updateStatus(id: string, status: string, notes?: string) {
    const application = await this.prisma.application.update({
      where: { id },
      data: { 
        status: status as any,
        notes,
      },
      include: {
        job: {
          include: {
            company: true,
          },
        },
        candidate: {
          include: {
            user: true,
          },
        },
      },
    });

    // Notify candidate about status change
    try {
      await this.notificationsService.notifyApplicationStatusChange(
        application.candidate.userId,
        application.job.title,
        application.job.company.name,
        status,
        application.id,
      );
    } catch (error) {
      console.error('Failed to send notification:', error);
    }

    return application;
  }

  async remove(id: string) {
    await this.prisma.application.delete({
      where: { id },
    });

    return { message: 'Application withdrawn successfully' };
  }
}
