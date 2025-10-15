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
exports.CareerAdvisorsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CareerAdvisorsService = class CareerAdvisorsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Career Advisor not found');
        }
        return advisor;
    }
    async getStats(id) {
        const advisor = await this.findOne(id);
        const recentActivities = await this.prisma.advisorActivity.findMany({
            where: { advisorId: id },
            orderBy: { createdAt: 'desc' },
            take: 10,
        });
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
    async getActivities(id, limit = 50) {
        return this.prisma.advisorActivity.findMany({
            where: { advisorId: id },
            orderBy: {
                createdAt: 'desc',
            },
            take: limit,
        });
    }
    async getAssignedCompanies(id) {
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
            throw new common_1.NotFoundException('Career Advisor not found');
        }
        return advisor.assignedCompanies;
    }
};
exports.CareerAdvisorsService = CareerAdvisorsService;
exports.CareerAdvisorsService = CareerAdvisorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CareerAdvisorsService);
//# sourceMappingURL=career-advisors.service.js.map