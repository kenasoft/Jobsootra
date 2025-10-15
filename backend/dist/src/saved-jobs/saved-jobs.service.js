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
exports.SavedJobsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SavedJobsService = class SavedJobsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async saveJob(userId, createSavedJobDto) {
        const { jobId } = createSavedJobDto;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { candidate: true },
        });
        if (!user || !user.candidate) {
            throw new common_1.ForbiddenException('Only candidates can save jobs');
        }
        const job = await this.prisma.job.findUnique({
            where: { id: jobId },
        });
        if (!job) {
            throw new common_1.NotFoundException('Job not found');
        }
        const existing = await this.prisma.savedJob.findUnique({
            where: {
                candidateId_jobId: {
                    candidateId: user.candidate.id,
                    jobId,
                },
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Job already saved');
        }
        return this.prisma.savedJob.create({
            data: {
                candidateId: user.candidate.id,
                jobId,
            },
            include: {
                job: {
                    include: {
                        company: true,
                    },
                },
            },
        });
    }
    async getMySavedJobs(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { candidate: true },
        });
        if (!user || !user.candidate) {
            throw new common_1.ForbiddenException('Only candidates can view saved jobs');
        }
        return this.prisma.savedJob.findMany({
            where: {
                candidateId: user.candidate.id,
            },
            include: {
                job: {
                    include: {
                        company: true,
                    },
                },
            },
            orderBy: {
                savedAt: 'desc',
            },
        });
    }
    async unsaveJob(userId, savedJobId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { candidate: true },
        });
        if (!user || !user.candidate) {
            throw new common_1.ForbiddenException('Only candidates can unsave jobs');
        }
        const savedJob = await this.prisma.savedJob.findUnique({
            where: { id: savedJobId },
        });
        if (!savedJob) {
            throw new common_1.NotFoundException('Saved job not found');
        }
        if (savedJob.candidateId !== user.candidate.id) {
            throw new common_1.ForbiddenException('You can only unsave your own saved jobs');
        }
        await this.prisma.savedJob.delete({
            where: { id: savedJobId },
        });
        return { message: 'Job unsaved successfully' };
    }
    async checkIfSaved(userId, jobId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { candidate: true },
        });
        if (!user || !user.candidate) {
            return false;
        }
        const savedJob = await this.prisma.savedJob.findUnique({
            where: {
                candidateId_jobId: {
                    candidateId: user.candidate.id,
                    jobId,
                },
            },
        });
        return !!savedJob;
    }
};
exports.SavedJobsService = SavedJobsService;
exports.SavedJobsService = SavedJobsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SavedJobsService);
//# sourceMappingURL=saved-jobs.service.js.map