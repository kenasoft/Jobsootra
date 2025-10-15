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
exports.CompaniesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = require("bcrypt");
let CompaniesService = class CompaniesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createCompanyDto) {
        const existingCompany = await this.prisma.company.findUnique({
            where: { userId },
        });
        if (existingCompany) {
            throw new common_1.ForbiddenException('User already has a company');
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
    async findAll(search) {
        const where = search
            ? {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { industry: { contains: search, mode: 'insensitive' } },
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
    async findByUserId(userId) {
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
            throw new common_1.NotFoundException('Company not found. Please contact support to register your company.');
        }
        return company;
    }
    async findOne(id) {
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
            throw new common_1.NotFoundException('Company not found');
        }
        return company;
    }
    async update(id, userId, updateCompanyDto) {
        const company = await this.prisma.company.findUnique({
            where: { id },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        if (company.userId !== userId) {
            throw new common_1.ForbiddenException('Not authorized to update this company');
        }
        return this.prisma.company.update({
            where: { id },
            data: updateCompanyDto,
        });
    }
    async remove(id, userId) {
        const company = await this.prisma.company.findUnique({
            where: { id },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        if (company.userId !== userId) {
            throw new common_1.ForbiddenException('Not authorized to delete this company');
        }
        await this.prisma.company.delete({
            where: { id },
        });
        return { message: 'Company deleted successfully' };
    }
    async inviteHr(companyId, userId, inviteHrDto) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        if (company.userId !== userId) {
            throw new common_1.ForbiddenException('Not authorized to invite HR for this company');
        }
        const normalizedEmail = inviteHrDto.email.toLowerCase().trim();
        let hrUser = await this.prisma.user.findUnique({
            where: { email: normalizedEmail },
        });
        if (hrUser) {
            const existingHR = await this.prisma.hR.findUnique({
                where: { userId: hrUser.id },
            });
            if (existingHR) {
                throw new common_1.ForbiddenException('This user is already an HR member');
            }
        }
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
    async assignAdvisor(companyId, advisorId) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        const advisor = await this.prisma.careerAdvisor.findUnique({
            where: { id: advisorId },
        });
        if (!advisor) {
            throw new common_1.NotFoundException('Career Advisor not found');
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
    async updateHr(hrId, companyId, userId, updateHrDto) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        if (company.userId !== userId) {
            throw new common_1.ForbiddenException('Not authorized to update HR for this company');
        }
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
            throw new common_1.NotFoundException('HR not found');
        }
        if (hr.companyId !== companyId) {
            throw new common_1.ForbiddenException('HR does not belong to this company');
        }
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
};
exports.CompaniesService = CompaniesService;
exports.CompaniesService = CompaniesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CompaniesService);
//# sourceMappingURL=companies.service.js.map