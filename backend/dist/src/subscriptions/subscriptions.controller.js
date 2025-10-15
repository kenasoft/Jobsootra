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
exports.SubscriptionsController = void 0;
const common_1 = require("@nestjs/common");
const subscriptions_service_1 = require("./subscriptions.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let SubscriptionsController = class SubscriptionsController {
    constructor(subscriptionsService) {
        this.subscriptionsService = subscriptionsService;
    }
    getAllPlans() {
        return this.subscriptionsService.getAllPlans();
    }
    async getMySubscription(req) {
        const company = await this.subscriptionsService['prisma'].company.findUnique({
            where: { userId: req.user.id },
        });
        if (!company) {
            throw new Error('Company not found');
        }
        return this.subscriptionsService.getCompanySubscription(company.id);
    }
    async getUsageStats(req) {
        const company = await this.subscriptionsService['prisma'].company.findUnique({
            where: { userId: req.user.id },
        });
        if (!company) {
            throw new Error('Company not found');
        }
        return this.subscriptionsService.getUsageStats(company.id);
    }
    async upgradePlan(req, body) {
        const company = await this.subscriptionsService['prisma'].company.findUnique({
            where: { userId: req.user.id },
        });
        if (!company) {
            throw new Error('Company not found');
        }
        return this.subscriptionsService.upgradePlan(company.id, body.plan);
    }
    getAllCompanySubscriptions() {
        return this.subscriptionsService.getAllCompanySubscriptions();
    }
    addCredits(companyId, body) {
        return this.subscriptionsService.addCredits(companyId, body.action, body.credits);
    }
    setCustomLimits(companyId, body) {
        return this.subscriptionsService.setCustomLimits(companyId, body);
    }
    extendSubscription(companyId, body) {
        return this.subscriptionsService.extendSubscription(companyId, body.months);
    }
    async getUsageLogs(req, month, year) {
        const company = await this.subscriptionsService['prisma'].company.findFirst({
            where: {
                OR: [
                    { userId: req.user.id },
                    { hrs: { some: { userId: req.user.id } } },
                ],
            },
        });
        if (!company) {
            throw new Error('Company not found');
        }
        const monthNum = month ? parseInt(month) : undefined;
        const yearNum = year ? parseInt(year) : undefined;
        return this.subscriptionsService.getUsageLogs(company.id, monthNum, yearNum);
    }
    async debugUsageLogs(req) {
        const company = await this.subscriptionsService['prisma'].company.findFirst({
            where: {
                OR: [
                    { userId: req.user.id },
                    { hrs: { some: { userId: req.user.id } } },
                ],
            },
        });
        if (!company) {
            throw new Error('Company not found');
        }
        const allRecords = await this.subscriptionsService['prisma'].usageRecord.findMany({
            where: { companyId: company.id },
            orderBy: { createdAt: 'desc' },
        });
        return {
            companyId: company.id,
            companyName: company.name,
            totalRecords: allRecords.length,
            records: allRecords,
            currentMonth: new Date().getMonth() + 1,
            currentYear: new Date().getFullYear(),
        };
    }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate([
    (0, common_1.Get)('plans'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "getAllPlans", null);
__decorate([
    (0, common_1.Get)('my-subscription'),
    (0, roles_decorator_1.Roles)('COMPANY_ADMIN'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getMySubscription", null);
__decorate([
    (0, common_1.Get)('usage'),
    (0, roles_decorator_1.Roles)('COMPANY_ADMIN', 'HR'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getUsageStats", null);
__decorate([
    (0, common_1.Post)('upgrade'),
    (0, roles_decorator_1.Roles)('COMPANY_ADMIN'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "upgradePlan", null);
__decorate([
    (0, common_1.Get)('admin/companies'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'CAREER_ADVISOR'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "getAllCompanySubscriptions", null);
__decorate([
    (0, common_1.Post)('admin/add-credits/:companyId'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'CAREER_ADVISOR'),
    __param(0, (0, common_1.Param)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "addCredits", null);
__decorate([
    (0, common_1.Post)('admin/set-limits/:companyId'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'CAREER_ADVISOR'),
    __param(0, (0, common_1.Param)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "setCustomLimits", null);
__decorate([
    (0, common_1.Post)('admin/extend/:companyId'),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'CAREER_ADVISOR'),
    __param(0, (0, common_1.Param)('companyId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "extendSubscription", null);
__decorate([
    (0, common_1.Get)('usage-logs'),
    (0, roles_decorator_1.Roles)('COMPANY_ADMIN', 'HR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "getUsageLogs", null);
__decorate([
    (0, common_1.Get)('usage-logs/debug'),
    (0, roles_decorator_1.Roles)('COMPANY_ADMIN', 'HR'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "debugUsageLogs", null);
exports.SubscriptionsController = SubscriptionsController = __decorate([
    (0, common_1.Controller)('subscriptions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [subscriptions_service_1.SubscriptionsService])
], SubscriptionsController);
//# sourceMappingURL=subscriptions.controller.js.map