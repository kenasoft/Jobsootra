import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CareerAdvisorsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.careerAdvisor.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            assignedCompanies: true,
            postedJobs: true,
            activities: true,
          },
        },
      },
      orderBy: {
        successfulPlacements: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const advisor = await this.prisma.careerAdvisor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
        assignedCompanies: {
          select: {
            id: true,
            name: true,
            logo: true,
            location: true,
          },
        },
        _count: {
          select: {
            postedJobs: true,
            activities: true,
          },
        },
      },
    });

    if (!advisor) {
      throw new NotFoundException('Career Advisor not found');
    }

    return advisor;
  }

  async getStats(id: string) {
    const advisor = await this.findOne(id);

    // Get recent activities
    const recentActivities = await this.prisma.advisorActivity.findMany({
      where: { advisorId: id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Get jobs posted this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const jobsThisMonth = await this.prisma.job.count({
      where: {
        postedByAdvisorId: id,
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    return {
      advisor,
      stats: {
        totalJobsPosted: advisor.jobsPosted,
        totalCandidatesHelped: advisor.candidatesHelped,
        successfulPlacements: advisor.successfulPlacements,
        jobsThisMonth,
        assignedCompaniesCount: advisor.assignedCompanies.length,
      },
      recentActivities,
    };
  }

  async getActivities(id: string, limit = 50) {
    return this.prisma.advisorActivity.findMany({
      where: { advisorId: id },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async getAssignedCompanies(id: string) {
    const advisor = await this.prisma.careerAdvisor.findUnique({
      where: { id },
      include: {
        assignedCompanies: {
          include: {
            _count: {
              select: {
                jobs: true,
                hrs: true,
              },
            },
          },
        },
      },
    });

    if (!advisor) {
      throw new NotFoundException('Career Advisor not found');
    }

    return advisor.assignedCompanies;
  }
}
