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
exports.ApplicationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
let ApplicationsService = class ApplicationsService {
    constructor(prisma, notificationsService) {
        this.prisma = prisma;
        this.notificationsService = notificationsService;
    }
    async create(userId, createApplicationDto) {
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
            throw new common_1.ForbiddenException('Candidate profile not found');
        }
        const existing = await this.prisma.application.findUnique({
            where: {
                jobId_candidateId: {
                    jobId: createApplicationDto.jobId,
                    candidateId: candidate.id,
                },
            },
        });
        if (existing) {
            throw new common_1.ForbiddenException('Already applied to this job');
        }
        const resumeUrl = createApplicationDto.resumeUrl || candidate.resume;
        if (!resumeUrl) {
            throw new common_1.ForbiddenException('Please upload your resume in your profile before applying');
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
        try {
            await this.notificationsService.notifyNewApplication(application.job.company.userId, candidate.user.name, application.job.title, application.id, application.jobId);
        }
        catch (error) {
            console.error('Failed to send notification:', error);
        }
        return application;
    }
    async findAll(userId, userRole) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Application not found');
        }
        return application;
    }
    async updateStatus(id, status, notes) {
        const application = await this.prisma.application.update({
            where: { id },
            data: {
                status: status,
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
        try {
            await this.notificationsService.notifyApplicationStatusChange(application.candidate.userId, application.job.title, application.job.company.name, status, application.id);
        }
        catch (error) {
            console.error('Failed to send notification:', error);
        }
        return application;
    }
    async remove(id) {
        await this.prisma.application.delete({
            where: { id },
        });
        return { message: 'Application withdrawn successfully' };
    }
};
exports.ApplicationsService = ApplicationsService;
exports.ApplicationsService = ApplicationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], ApplicationsService);
//# sourceMappingURL=applications.service.js.map