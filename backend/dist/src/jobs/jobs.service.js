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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const subscriptions_service_1 = require("../subscriptions/subscriptions.service");
let JobsService = class JobsService {
    constructor(prisma, subscriptionsService) {
        this.prisma = prisma;
        this.subscriptionsService = subscriptionsService;
    }
    async create(userId, userRole, createJobDto) {
        const subscription = await this.subscriptionsService.getCompanySubscription(createJobDto.companyId);
        const activeJobsCount = await this.prisma.job.count({
            where: {
                companyId: createJobDto.companyId,
                status: 'ACTIVE'
            },
        });
        if (subscription.jobPostingLimit !== -1 && activeJobsCount >= subscription.jobPostingLimit) {
            throw new common_1.ForbiddenException(`You have reached your active job posting limit (${subscription.jobPostingLimit}). Please upgrade your plan or close an existing job.`);
        }
        let jobData = {
            ...createJobDto,
            companyId: createJobDto.companyId,
        };
        if (userRole === 'HR') {
            const hr = await this.prisma.hR.findUnique({
                where: { userId },
            });
            if (!hr) {
                throw new common_1.ForbiddenException('HR profile not found');
            }
            if (hr.companyId !== createJobDto.companyId) {
                throw new common_1.ForbiddenException('Cannot post job for another company');
            }
            jobData.postedByHrId = hr.id;
        }
        else if (userRole === 'COMPANY_ADMIN') {
            const company = await this.prisma.company.findUnique({
                where: { userId },
            });
            if (!company) {
                throw new common_1.ForbiddenException('Company profile not found. Please contact admin or re-register.');
            }
            console.log('Company Admin Debug:', {
                userId,
                companyId: company.id,
                requestedCompanyId: createJobDto.companyId,
                match: company.id === createJobDto.companyId
            });
            if (company.id !== createJobDto.companyId) {
                throw new common_1.ForbiddenException(`Cannot post job for another company. Your company ID: ${company.id}, Requested: ${createJobDto.companyId}`);
            }
        }
        else if (userRole === 'CAREER_ADVISOR') {
            const advisor = await this.prisma.careerAdvisor.findUnique({
                where: { userId },
            });
            if (!advisor) {
                throw new common_1.ForbiddenException('Career Advisor profile not found');
            }
            jobData.postedByAdvisorId = advisor.id;
            await this.prisma.careerAdvisor.update({
                where: { id: advisor.id },
                data: { jobsPosted: { increment: 1 } },
            });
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
    async findAll(filterDto) {
        const { search, location, type, status, companyId, skills, page = 1, limit = 20, } = filterDto;
        const where = {};
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (location) {
            where.location = { contains: location, mode: 'insensitive' };
        }
        if (type) {
            where.type = type;
        }
        if (status) {
            where.status = status;
        }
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Job not found');
        }
        await this.prisma.job.update({
            where: { id },
            data: { views: { increment: 1 } },
        });
        return job;
    }
    async update(id, userId, userRole, updateJobDto) {
        const job = await this.prisma.job.findUnique({
            where: { id },
            include: {
                postedByHr: true,
                postedByAdvisor: true,
            },
        });
        if (!job) {
            throw new common_1.NotFoundException('Job not found');
        }
        let isAuthorized = false;
        if (userRole === 'COMPANY_ADMIN') {
            const company = await this.prisma.company.findUnique({
                where: { userId },
            });
            isAuthorized = company && company.id === job.companyId;
        }
        else if (userRole === 'HR') {
            const hr = await this.prisma.hR.findUnique({
                where: { userId },
            });
            isAuthorized = hr && hr.companyId === job.companyId;
        }
        else if (userRole === 'CAREER_ADVISOR' && job.postedByAdvisor) {
            isAuthorized = job.postedByAdvisor.userId === userId;
        }
        else if (userRole === 'SUPER_ADMIN') {
            isAuthorized = true;
        }
        if (!isAuthorized) {
            throw new common_1.ForbiddenException('Not authorized to update this job. Only company admins, HRs from the same company, or the job creator can edit this job.');
        }
        return this.prisma.job.update({
            where: { id },
            data: updateJobDto,
        });
    }
    async remove(id, userId, userRole) {
        const job = await this.prisma.job.findUnique({
            where: { id },
            include: {
                postedByHr: true,
                postedByAdvisor: true,
            },
        });
        if (!job) {
            throw new common_1.NotFoundException('Job not found');
        }
        let isAuthorized = false;
        if (userRole === 'COMPANY_ADMIN') {
            const company = await this.prisma.company.findUnique({
                where: { userId },
            });
            isAuthorized = company && company.id === job.companyId;
        }
        else if (userRole === 'HR') {
            const hr = await this.prisma.hR.findUnique({
                where: { userId },
            });
            isAuthorized = hr && hr.companyId === job.companyId;
        }
        else if (userRole === 'CAREER_ADVISOR' && job.postedByAdvisor) {
            isAuthorized = job.postedByAdvisor.userId === userId;
        }
        else if (userRole === 'SUPER_ADMIN') {
            isAuthorized = true;
        }
        if (!isAuthorized) {
            throw new common_1.ForbiddenException('Not authorized to delete this job. Only company admins, HRs from the same company, or the job creator can delete this job.');
        }
        await this.prisma.job.delete({
            where: { id },
        });
        return { message: 'Job deleted successfully' };
    }
    async updateStatus(id, userId, userRole, status) {
        const job = await this.prisma.job.findUnique({
            where: { id },
            include: {
                postedByHr: true,
                postedByAdvisor: true,
            },
        });
        if (!job) {
            throw new common_1.NotFoundException('Job not found');
        }
        let isAuthorized = false;
        if (userRole === 'COMPANY_ADMIN') {
            const company = await this.prisma.company.findUnique({
                where: { userId },
            });
            isAuthorized = company && company.id === job.companyId;
        }
        else if (userRole === 'HR') {
            const hr = await this.prisma.hR.findUnique({
                where: { userId },
            });
            isAuthorized = hr && hr.companyId === job.companyId;
        }
        else if (userRole === 'CAREER_ADVISOR' && job.postedByAdvisor) {
            isAuthorized = job.postedByAdvisor.userId === userId;
        }
        else if (userRole === 'SUPER_ADMIN') {
            isAuthorized = true;
        }
        if (!isAuthorized) {
            throw new common_1.ForbiddenException('Not authorized to change status of this job. Only company admins, HRs from the same company, or the job creator can change job status.');
        }
        if (status === 'ACTIVE' && job.status !== 'ACTIVE') {
            const subscription = await this.subscriptionsService.getCompanySubscription(job.companyId);
            const activeJobsCount = await this.prisma.job.count({
                where: {
                    companyId: job.companyId,
                    status: 'ACTIVE'
                },
            });
            if (subscription.jobPostingLimit !== -1 && activeJobsCount >= subscription.jobPostingLimit) {
                throw new common_1.ForbiddenException(`Cannot activate job. You have reached your active job posting limit (${subscription.jobPostingLimit}). Please upgrade your plan or close an existing job.`);
            }
        }
        return this.prisma.job.update({
            where: { id },
            data: { status: status },
        });
    }
    async bulkUploadJobs(file, advisorUserId) {
        if (!file) {
            throw new Error('No file uploaded');
        }
        const results = {
            successful: 0,
            failed: 0,
            errors: [],
        };
        try {
            const fileContent = file.buffer.toString('utf-8');
            const lines = fileContent.split('\\n').filter(line => line.trim());
            const dataLines = lines.slice(1);
            for (let i = 0; i < dataLines.length; i++) {
                try {
                    const line = dataLines[i].trim();
                    if (!line)
                        continue;
                    const values = line.match(/(".*?"|[^,]+)(?=\\s*,|\\s*$)/g)?.map(v => v.replace(/^"|"$/g, '').trim()) || [];
                    if (values.length < 8) {
                        results.errors.push(`Row ${i + 2}: Insufficient data`);
                        results.failed++;
                        continue;
                    }
                    const [companyName, title, description, location, salary, experience, type, skillsStr, positionsStr, deadlineStr] = values;
                    let company = await this.prisma.company.findFirst({
                        where: { name: { contains: companyName, mode: 'insensitive' } },
                    });
                    if (!company) {
                        results.errors.push(`Row ${i + 2}: Company "${companyName}" not found. Please register the company first or use an existing company name.`);
                        results.failed++;
                        continue;
                    }
                    const skills = skillsStr ? skillsStr.split(',').map(s => s.trim()).filter(s => s) : [];
                    const positions = positionsStr ? parseInt(positionsStr) : 1;
                    let deadline;
                    if (deadlineStr && deadlineStr.trim()) {
                        deadline = new Date(deadlineStr.trim());
                        if (isNaN(deadline.getTime())) {
                            deadline = undefined;
                        }
                    }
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
                }
                catch (error) {
                    results.failed++;
                    results.errors.push(`Row ${i + 2}: ${error.message}`);
                }
            }
            return results;
        }
        catch (error) {
            throw new Error(`Failed to process file: ${error.message}`);
        }
    }
};
exports.JobsService = JobsService;
exports.JobsService = JobsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => subscriptions_service_1.SubscriptionsService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        subscriptions_service_1.SubscriptionsService])
], JobsService);
//# sourceMappingURL=jobs.service.js.map