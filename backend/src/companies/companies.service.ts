import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { InviteHrDto } from './dto/invite-hr.dto';
import { UpdateHrDto } from './dto/update-hr.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createCompanyDto: CreateCompanyDto) {
    // Check if user already has a company
    const existingCompany = await this.prisma.company.findUnique({
      where: { userId },
    });

    if (existingCompany) {
      throw new ForbiddenException('User already has a company');
    }

    return this.prisma.company.create({
      data: {
        userId,
        ...createCompanyDto,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(search?: string) {
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as any } },
            { industry: { contains: search, mode: 'insensitive' as any } },
          ],
        }
      : {};

    return this.prisma.company.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            hrs: true,
            jobs: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByUserId(userId: string) {
    // First, try to find company owned by this user (COMPANY_ADMIN)
    let company = await this.prisma.company.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        hrs: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
              },
            },
          },
        },
        jobs: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
        advisor: true,
      },
    });

    // If not found, check if user is an HR and get their company
    if (!company) {
      const hr = await this.prisma.hR.findUnique({
        where: { userId },
        include: {
          company: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              hrs: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      email: true,
                      isActive: true,
                    },
                  },
                },
              },
              jobs: {
                take: 10,
                orderBy: {
                  createdAt: 'desc',
                },
              },
              advisor: true,
            },
          },
        },
      });

      if (hr?.company) {
        company = hr.company;
      }
    }

    if (!company) {
      throw new NotFoundException('Company not found. Please contact support to register your company.');
    }

    return company;
  }

  async findOne(id: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        hrs: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
              },
            },
          },
        },
        jobs: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
        advisor: true,
      },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async update(id: string, userId: string, updateCompanyDto: UpdateCompanyDto) {
    const company = await this.prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (company.userId !== userId) {
      throw new ForbiddenException('Not authorized to update this company');
    }

    return this.prisma.company.update({
      where: { id },
      data: updateCompanyDto,
    });
  }

  async remove(id: string, userId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (company.userId !== userId) {
      throw new ForbiddenException('Not authorized to delete this company');
    }

    await this.prisma.company.delete({
      where: { id },
    });

    return { message: 'Company deleted successfully' };
  }

  async inviteHr(companyId: string, userId: string, inviteHrDto: InviteHrDto) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (company.userId !== userId) {
      throw new ForbiddenException('Not authorized to invite HR for this company');
    }

    // Normalize email to lowercase
    const normalizedEmail = inviteHrDto.email.toLowerCase().trim();

    // Check if user already exists
    let hrUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Check if HR profile already exists for this company
    if (hrUser) {
      const existingHR = await this.prisma.hR.findUnique({
        where: { userId: hrUser.id },
      });
      
      if (existingHR) {
        throw new ForbiddenException('This user is already an HR member');
      }
    }

    // Create user if doesn't exist
    if (!hrUser) {
      const hashedPassword = await bcrypt.hash(inviteHrDto.password, 10);
      
      hrUser = await this.prisma.user.create({
        data: {
          email: normalizedEmail,
          name: inviteHrDto.name,
          password: hashedPassword,
          role: 'HR',
        },
      });
    }

    // Create HR profile
    const hr = await this.prisma.hR.create({
      data: {
        userId: hrUser.id,
        companyId: company.id,
        department: inviteHrDto.department,
        position: inviteHrDto.position,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return hr;
  }

  async assignAdvisor(companyId: string, advisorId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const advisor = await this.prisma.careerAdvisor.findUnique({
      where: { id: advisorId },
    });

    if (!advisor) {
      throw new NotFoundException('Career Advisor not found');
    }

    return this.prisma.company.update({
      where: { id: companyId },
      data: { advisorId },
      include: {
        advisor: {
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
    });
  }

  async updateHr(hrId: string, companyId: string, userId: string, updateHrDto: UpdateHrDto) {
    // First, verify the company exists and the user is the company admin
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    if (company.userId !== userId) {
      throw new ForbiddenException('Not authorized to update HR for this company');
    }

    // Find the HR record
    const hr = await this.prisma.hR.findUnique({
      where: { id: hrId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
          },
        },
      },
    });

    if (!hr) {
      throw new NotFoundException('HR not found');
    }

    // Verify the HR belongs to this company
    if (hr.companyId !== companyId) {
      throw new ForbiddenException('HR does not belong to this company');
    }

    // Update HR details
    return this.prisma.hR.update({
      where: { id: hrId },
      data: updateHrDto,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
          },
        },
      },
    });
  }
}
