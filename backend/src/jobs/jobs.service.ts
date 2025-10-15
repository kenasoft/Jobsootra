import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { FilterJobsDto } from './dto/filter-jobs.dto';

@Injectable()
export class JobsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => SubscriptionsService))
    private subscriptionsService: SubscriptionsService,
  ) {}

  async create(userId: string, userRole: string, createJobDto: CreateJobDto) {
    // Check subscription limits before creating job
    const subscription = await this.subscriptionsService.getCompanySubscription(createJobDto.companyId);
    const activeJobsCount = await this.prisma.job.count({
      where: { 
        companyId: createJobDto.companyId, 
        status: 'ACTIVE' 
      },
    });

    // Check if company has reached their active job posting limit
    if (subscription.jobPostingLimit !== -1 && activeJobsCount >= subscription.jobPostingLimit) {
      throw new ForbiddenException(
        `You have reached your active job posting limit (${subscription.jobPostingLimit}). Please upgrade your plan or close an existing job.`
      );
    }

    let jobData: any = {
      ...createJobDto,
      companyId: createJobDto.companyId,
    };

    // Determine who posted the job
    if (userRole === 'HR') {
      const hr = await this.prisma.hR.findUnique({
        where: { userId },
      });

      if (!hr) {
        throw new ForbiddenException('HR profile not found');
      }

      if (hr.companyId !== createJobDto.companyId) {
        throw new ForbiddenException('Cannot post job for another company');
      }

      jobData.postedByHrId = hr.id;
    } else if (userRole === 'COMPANY_ADMIN') {
      // Company admin can post jobs for their own company
      const company = await this.prisma.company.findUnique({
        where: { userId },
      });

      if (!company) {
        throw new ForbiddenException('Company profile not found. Please contact admin or re-register.');
      }

      console.log('Company Admin Debug:', {
        userId,
        companyId: company.id,
        requestedCompanyId: createJobDto.companyId,
        match: company.id === createJobDto.companyId
      });

      if (company.id !== createJobDto.companyId) {
        throw new ForbiddenException(`Cannot post job for another company. Your company ID: ${company.id}, Requested: ${createJobDto.companyId}`);
      }

      // Company admin posts are not tracked separately, just linked to company
    } else if (userRole === 'CAREER_ADVISOR') {
      const advisor = await this.prisma.careerAdvisor.findUnique({
        where: { userId },
      });

      if (!advisor) {
        throw new ForbiddenException('Career Advisor profile not found');
      }

      jobData.postedByAdvisorId = advisor.id;

      // Update advisor stats
      await this.prisma.careerAdvisor.update({
        where: { id: advisor.id },
        data: { jobsPosted: { increment: 1 } },
      });

      // Log activity
      await this.prisma.advisorActivity.create({
        data: {
          advisorId: advisor.id,
          action: 'Posted job',
          details: `Posted job: ${createJobDto.title}`,
          companyId: createJobDto.companyId,
        },
      });
    }

    return this.prisma.job.create({
      data: jobData,
      include: {
        company: true,
        postedByHr: {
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
        postedByAdvisor: {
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

  async findAll(filterDto: FilterJobsDto) {
    const {
      search,
      location,
      type,
      status,
      companyId,
      skills,
      page = 1,
      limit = 20,
    } = filterDto;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' as any } },
        { description: { contains: search, mode: 'insensitive' as any } },
      ];
    }

    if (location) {
      where.location = { contains: location, mode: 'insensitive' as any };
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }
    // Don't filter by status if not specified - return ALL jobs
    // This allows company admins and HR to see ACTIVE, PAUSED, and CLOSED jobs

    if (companyId) {
      where.companyId = companyId;
    }

    if (skills && skills.length > 0) {
      where.skills = { hasSome: skills };
    }

    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        skip,
        take: limit,
        include: {
          company: {
            select: {
              id: true,
              name: true,
              logo: true,
              location: true,
            },
          },
          _count: {
            select: {
              applications: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.job.count({ where }),
    ]);

    return {
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        company: true,
        postedByHr: {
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
        postedByAdvisor: {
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
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    // Increment views
    await this.prisma.job.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    return job;
  }

  async update(id: string, userId: string, userRole: string, updateJobDto: UpdateJobDto) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        postedByHr: true,
        postedByAdvisor: true,
      },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    // Check authorization
    let isAuthorized = false;

    if (userRole === 'COMPANY_ADMIN') {
      // Company admin can edit any job in their company
      const company = await this.prisma.company.findUnique({
        where: { userId },
      });
      isAuthorized = company && company.id === job.companyId;
    } else if (userRole === 'HR') {
      // HR can edit jobs in their company
      const hr = await this.prisma.hR.findUnique({
        where: { userId },
      });
      isAuthorized = hr && hr.companyId === job.companyId;
    } else if (userRole === 'CAREER_ADVISOR' && job.postedByAdvisor) {
      isAuthorized = job.postedByAdvisor.userId === userId;
    } else if (userRole === 'SUPER_ADMIN') {
      isAuthorized = true;
    }

    if (!isAuthorized) {
      throw new ForbiddenException('Not authorized to update this job. Only company admins, HRs from the same company, or the job creator can edit this job.');
    }

    return this.prisma.job.update({
      where: { id },
      data: updateJobDto,
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        postedByHr: true,
        postedByAdvisor: true,
      },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    // Check authorization
    let isAuthorized = false;

    if (userRole === 'COMPANY_ADMIN') {
      // Company admin can delete any job in their company
      const company = await this.prisma.company.findUnique({
        where: { userId },
      });
      isAuthorized = company && company.id === job.companyId;
    } else if (userRole === 'HR') {
      // HR can delete jobs in their company
      const hr = await this.prisma.hR.findUnique({
        where: { userId },
      });
      isAuthorized = hr && hr.companyId === job.companyId;
    } else if (userRole === 'CAREER_ADVISOR' && job.postedByAdvisor) {
      isAuthorized = job.postedByAdvisor.userId === userId;
    } else if (userRole === 'SUPER_ADMIN') {
      isAuthorized = true;
    }

    if (!isAuthorized) {
      throw new ForbiddenException('Not authorized to delete this job. Only company admins, HRs from the same company, or the job creator can delete this job.');
    }

    await this.prisma.job.delete({
      where: { id },
    });

    return { message: 'Job deleted successfully' };
  }

  async updateStatus(id: string, userId: string, userRole: string, status: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        postedByHr: true,
        postedByAdvisor: true,
      },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    // Check authorization - same logic as update/delete
    let isAuthorized = false;

    if (userRole === 'COMPANY_ADMIN') {
      // Company admin can change status of any job in their company
      const company = await this.prisma.company.findUnique({
        where: { userId },
      });
      isAuthorized = company && company.id === job.companyId;
    } else if (userRole === 'HR') {
      // Any HR can change status of jobs in their company
      const hr = await this.prisma.hR.findUnique({
        where: { userId },
      });
      isAuthorized = hr && hr.companyId === job.companyId;
    } else if (userRole === 'CAREER_ADVISOR' && job.postedByAdvisor) {
      isAuthorized = job.postedByAdvisor.userId === userId;
    } else if (userRole === 'SUPER_ADMIN') {
      isAuthorized = true;
    }

    if (!isAuthorized) {
      throw new ForbiddenException('Not authorized to change status of this job. Only company admins, HRs from the same company, or the job creator can change job status.');
    }

    // If changing to ACTIVE, check subscription limits
    if (status === 'ACTIVE' && job.status !== 'ACTIVE') {
      const subscription = await this.subscriptionsService.getCompanySubscription(job.companyId);
      const activeJobsCount = await this.prisma.job.count({
        where: { 
          companyId: job.companyId, 
          status: 'ACTIVE' 
        },
      });

      if (subscription.jobPostingLimit !== -1 && activeJobsCount >= subscription.jobPostingLimit) {
        throw new ForbiddenException(
          `Cannot activate job. You have reached your active job posting limit (${subscription.jobPostingLimit}). Please upgrade your plan or close an existing job.`
        );
      }
    }

    return this.prisma.job.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async bulkUploadJobs(file: Express.Multer.File, advisorUserId: string) {
    if (!file) {
      throw new Error('No file uploaded');
    }

    const results = {
      successful: 0,
      failed: 0,
      errors: [] as string[],
    };

    try {
      // Parse CSV/Excel file
      const fileContent = file.buffer.toString('utf-8');
      const lines = fileContent.split('\\n').filter(line => line.trim());
      
      // Skip header row
      const dataLines = lines.slice(1);

      for (let i = 0; i < dataLines.length; i++) {
        try {
          const line = dataLines[i].trim();
          if (!line) continue;

          // Parse CSV line (handle quoted values)
          const values = line.match(/(".*?"|[^,]+)(?=\\s*,|\\s*$)/g)?.map(v => v.replace(/^"|"$/g, '').trim()) || [];
          
          if (values.length < 8) {
            results.errors.push(`Row ${i + 2}: Insufficient data`);
            results.failed++;
            continue;
          }

          const [companyName, title, description, location, salary, experience, type, skillsStr, positionsStr, deadlineStr] = values;

          // Find company by name
          let company = await this.prisma.company.findFirst({
            where: { name: { contains: companyName, mode: 'insensitive' } },
          });

          if (!company) {
            // If company doesn't exist, skip this job and log error
            results.errors.push(`Row ${i + 2}: Company "${companyName}" not found. Please register the company first or use an existing company name.`);
            results.failed++;
            continue;
          }

          // Parse skills
          const skills = skillsStr ? skillsStr.split(',').map(s => s.trim()).filter(s => s) : [];
          
          // Parse positions
          const positions = positionsStr ? parseInt(positionsStr) : 1;

          // Parse deadline
          let deadline: Date | undefined;
          if (deadlineStr && deadlineStr.trim()) {
            deadline = new Date(deadlineStr.trim());
            if (isNaN(deadline.getTime())) {
              deadline = undefined;
            }
          }

          // Create job
          await this.prisma.job.create({
            data: {
              companyId: company.id,
              title,
              description,
              location,
              salary,
              experience,
              type: type || 'Full Time',
              skills,
              positions,
              deadline,
              postedByAdvisorId: advisorUserId,
              status: 'ACTIVE',
            },
          });

          results.successful++;
        } catch (error) {
          results.failed++;
          results.errors.push(`Row ${i + 2}: ${error.message}`);
        }
      }

      return results;
    } catch (error) {
      throw new Error(`Failed to process file: ${error.message}`);
    }
  }
}
