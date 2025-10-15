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
exports.SavedJobsController = void 0;
const common_1 = require("@nestjs/common");
const saved_jobs_service_1 = require("./saved-jobs.service");
const create_saved_job_dto_1 = require("./dto/create-saved-job.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let SavedJobsController = class SavedJobsController {
    constructor(savedJobsService) {
        this.savedJobsService = savedJobsService;
    }
    saveJob(req, createSavedJobDto) {
        return this.savedJobsService.saveJob(req.user.id, createSavedJobDto);
    }
    getMySavedJobs(req) {
        return this.savedJobsService.getMySavedJobs(req.user.id);
    }
    async checkIfSaved(req, jobId) {
        const isSaved = await this.savedJobsService.checkIfSaved(req.user.id, jobId);
        return { isSaved };
    }
    unsaveJob(req, id) {
        return this.savedJobsService.unsaveJob(req.user.id, id);
    }
};
exports.SavedJobsController = SavedJobsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_saved_job_dto_1.CreateSavedJobDto]),
    __metadata("design:returntype", void 0)
], SavedJobsController.prototype, "saveJob", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SavedJobsController.prototype, "getMySavedJobs", null);
__decorate([
    (0, common_1.Get)('check/:jobId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('jobId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SavedJobsController.prototype, "checkIfSaved", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SavedJobsController.prototype, "unsaveJob", null);
exports.SavedJobsController = SavedJobsController = __decorate([
    (0, common_1.Controller)('saved-jobs'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __metadata("design:paramtypes", [saved_jobs_service_1.SavedJobsService])
], SavedJobsController);
//# sourceMappingURL=saved-jobs.controller.js.map