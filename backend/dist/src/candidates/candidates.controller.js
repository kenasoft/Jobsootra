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
exports.CandidatesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const candidates_service_1 = require("./candidates.service");
const update_candidate_dto_1 = require("./dto/update-candidate.dto");
const create_experience_dto_1 = require("./dto/create-experience.dto");
const update_experience_dto_1 = require("./dto/update-experience.dto");
const create_education_dto_1 = require("./dto/create-education.dto");
const update_education_dto_1 = require("./dto/update-education.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let CandidatesController = class CandidatesController {
    constructor(candidatesService) {
        this.candidatesService = candidatesService;
    }
    async getMyProfile(req) {
        const profile = await this.candidatesService.getProfile(req.user.id);
        const experiences = await this.candidatesService.getExperiences(req.user.id);
        const educations = await this.candidatesService.getEducations(req.user.id);
        const completion = this.candidatesService.calculateProfileCompletion(profile, profile.candidate, experiences.length, educations.length);
        return {
            ...profile,
            profileCompletion: completion,
        };
    }
    updateMyProfile(req, updateCandidateDto) {
        return this.candidatesService.updateProfile(req.user.id, updateCandidateDto);
    }
    getSkillsSuggestions(query) {
        return this.candidatesService.getSkillsSuggestions(query);
    }
    async uploadResume(file, req) {
        if (!file) {
            throw new common_1.BadRequestException('No file uploaded');
        }
        const url = `/uploads/resumes/${file.filename}`;
        await this.candidatesService.updateProfile(req.user.id, {
            resume: url,
        });
        return {
            url,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
        };
    }
    createExperience(req, createExperienceDto) {
        return this.candidatesService.createExperience(req.user.id, createExperienceDto);
    }
    getExperiences(req) {
        return this.candidatesService.getExperiences(req.user.id);
    }
    updateExperience(req, id, updateExperienceDto) {
        return this.candidatesService.updateExperience(req.user.id, id, updateExperienceDto);
    }
    deleteExperience(req, id) {
        return this.candidatesService.deleteExperience(req.user.id, id);
    }
    createEducation(req, createEducationDto) {
        return this.candidatesService.createEducation(req.user.id, createEducationDto);
    }
    getEducations(req) {
        return this.candidatesService.getEducations(req.user.id);
    }
    updateEducation(req, id, updateEducationDto) {
        return this.candidatesService.updateEducation(req.user.id, id, updateEducationDto);
    }
    deleteEducation(req, id) {
        return this.candidatesService.deleteEducation(req.user.id, id);
    }
    getCertifications(req) {
        return this.candidatesService.getCertifications(req.user.id);
    }
    createCertification(req, createCertificationDto) {
        return this.candidatesService.createCertification(req.user.id, createCertificationDto);
    }
    updateCertification(req, id, updateCertificationDto) {
        return this.candidatesService.updateCertification(req.user.id, id, updateCertificationDto);
    }
    deleteCertification(req, id) {
        return this.candidatesService.deleteCertification(req.user.id, id);
    }
};
exports.CandidatesController = CandidatesController;
__decorate([
    (0, common_1.Get)('me'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Patch)('me'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_candidate_dto_1.UpdateCandidateDto]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "updateMyProfile", null);
__decorate([
    (0, common_1.Get)('skills/suggestions'),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "getSkillsSuggestions", null);
__decorate([
    (0, common_1.Post)('resume'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads/resumes',
            filename: (req, file, cb) => {
                const userId = req.user?.id || 'unknown';
                const timestamp = Date.now();
                const ext = (0, path_1.extname)(file.originalname);
                const filename = `${userId}_${timestamp}${ext}`;
                cb(null, filename);
            },
        }),
        fileFilter: (req, file, cb) => {
            const allowedMimes = [
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            ];
            if (!allowedMimes.includes(file.mimetype)) {
                return cb(new common_1.BadRequestException('Only PDF and DOCX files are allowed'), false);
            }
            cb(null, true);
        },
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "uploadResume", null);
__decorate([
    (0, common_1.Post)('me/experiences'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_experience_dto_1.CreateExperienceDto]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "createExperience", null);
__decorate([
    (0, common_1.Get)('me/experiences'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "getExperiences", null);
__decorate([
    (0, common_1.Patch)('me/experiences/:id'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_experience_dto_1.UpdateExperienceDto]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "updateExperience", null);
__decorate([
    (0, common_1.Delete)('me/experiences/:id'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "deleteExperience", null);
__decorate([
    (0, common_1.Post)('me/educations'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_education_dto_1.CreateEducationDto]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "createEducation", null);
__decorate([
    (0, common_1.Get)('me/educations'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "getEducations", null);
__decorate([
    (0, common_1.Patch)('me/educations/:id'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_education_dto_1.UpdateEducationDto]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "updateEducation", null);
__decorate([
    (0, common_1.Delete)('me/educations/:id'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "deleteEducation", null);
__decorate([
    (0, common_1.Get)('me/certifications'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "getCertifications", null);
__decorate([
    (0, common_1.Post)('me/certifications'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "createCertification", null);
__decorate([
    (0, common_1.Patch)('me/certifications/:id'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "updateCertification", null);
__decorate([
    (0, common_1.Delete)('me/certifications/:id'),
    (0, roles_decorator_1.Roles)('CANDIDATE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CandidatesController.prototype, "deleteCertification", null);
exports.CandidatesController = CandidatesController = __decorate([
    (0, common_1.Controller)('candidates'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [candidates_service_1.CandidatesService])
], CandidatesController);
//# sourceMappingURL=candidates.controller.js.map