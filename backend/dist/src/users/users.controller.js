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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const users_service_1 = require("./users.service");
const update_user_dto_1 = require("./dto/update-user.dto");
const change_password_dto_1 = require("./dto/change-password.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const multer_config_1 = require("../common/config/multer.config");
const subscriptions_service_1 = require("../subscriptions/subscriptions.service");
let UsersController = class UsersController {
    constructor(usersService, subscriptionsService) {
        this.usersService = usersService;
        this.subscriptionsService = subscriptionsService;
    }
    async findAll(role, req) {
        if ((req.user.role === 'COMPANY_ADMIN' || req.user.role === 'HR') && role === 'CANDIDATE') {
            const company = await this.usersService['prisma'].company.findFirst({
                where: {
                    OR: [
                        { userId: req.user.id },
                        { hrs: { some: { userId: req.user.id } } },
                    ],
                },
            });
            if (company) {
                await this.subscriptionsService.checkUsageLimit(company.id, 'CANDIDATE_SEARCH');
                await this.subscriptionsService.trackUsage(company.id, 'CANDIDATE_SEARCH', req.user.id);
            }
        }
        return this.usersService.findAll(role);
    }
    findOne(id) {
        return this.usersService.findOne(id);
    }
    updateMe(req, updateUserDto) {
        return this.usersService.update(req.user.id, updateUserDto);
    }
    update(id, updateUserDto) {
        return this.usersService.update(id, updateUserDto);
    }
    async remove(id, req) {
        if (req.user.role === 'COMPANY_ADMIN') {
            const company = await this.usersService['prisma'].company.findFirst({
                where: { userId: req.user.id },
                include: { hrs: true },
            });
            const hrToDelete = company?.hrs.find(hr => hr.userId === id);
            if (!hrToDelete) {
                throw new common_1.BadRequestException('You can only delete HR members from your own company');
            }
        }
        return this.usersService.remove(id);
    }
    async updateStatus(id, body, req) {
        if (req.user.role === 'COMPANY_ADMIN') {
            const company = await this.usersService['prisma'].company.findFirst({
                where: { userId: req.user.id },
                include: { hrs: true },
            });
            const hrToUpdate = company?.hrs.find(hr => hr.userId === id);
            if (!hrToUpdate) {
                throw new common_1.BadRequestException('You can only update HR members from your own company');
            }
        }
        if (body.isActive) {
            return this.usersService.activate(id);
        }
        else {
            return this.usersService.deactivate(id);
        }
    }
    deactivate(id) {
        return this.usersService.deactivate(id);
    }
    activate(id) {
        return this.usersService.activate(id);
    }
    async uploadAvatar(file, req) {
        if (!file) {
            throw new common_1.BadRequestException('No file uploaded');
        }
        const url = `/uploads/avatars/${file.filename}`;
        await this.usersService.update(req.user.id, {
            avatar: url,
        });
        return {
            url,
            filename: file.filename,
            originalName: file.originalname,
            size: file.size,
        };
    }
    changePassword(req, changePasswordDto) {
        return this.usersService.changePassword(req.user.id, changePasswordDto);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'CAREER_ADVISOR', 'COMPANY_ADMIN', 'HR'),
    __param(0, (0, common_1.Query)('role')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)('me'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "updateMe", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'COMPANY_ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "remove", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'COMPANY_ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)(':id/deactivate'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Patch)(':id/activate'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "activate", null);
__decorate([
    (0, common_1.Post)('avatar'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', (0, multer_config_1.imageUploadConfig)('avatars'))),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "uploadAvatar", null);
__decorate([
    (0, common_1.Post)('change-password'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_password_dto_1.ChangePasswordDto]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "changePassword", null);
exports.UsersController = UsersController = __decorate([
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        subscriptions_service_1.SubscriptionsService])
], UsersController);
//# sourceMappingURL=users.controller.js.map