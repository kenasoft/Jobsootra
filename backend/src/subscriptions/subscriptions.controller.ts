import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  Param,
  Query,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { SubscriptionPlan } from '@prisma/client';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  getAllPlans() {
    return this.subscriptionsService.getAllPlans();
  }

  @Get('my-subscription')
  @Roles('COMPANY_ADMIN')
  async getMySubscription(@Request() req) {
    // Get company first
    const company = await this.subscriptionsService['prisma'].company.findUnique({
      where: { userId: req.user.id },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    return this.subscriptionsService.getCompanySubscription(company.id);
  }

  @Get('usage')
  @Roles('COMPANY_ADMIN', 'HR')
  async getUsageStats(@Request() req) {
    // Get company
    const company = await this.subscriptionsService['prisma'].company.findUnique({
      where: { userId: req.user.id },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    return this.subscriptionsService.getUsageStats(company.id);
  }

  @Post('upgrade')
  @Roles('COMPANY_ADMIN')
  async upgradePlan(@Request() req, @Body() body: { plan: SubscriptionPlan }) {
    // Get company
    const company = await this.subscriptionsService['prisma'].company.findUnique({
      where: { userId: req.user.id },
    });

    if (!company) {
      throw new Error('Company not found');
    }

    return this.subscriptionsService.upgradePlan(company.id, body.plan);
  }

  // Admin endpoints
  @Get('admin/companies')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  getAllCompanySubscriptions() {
    return this.subscriptionsService.getAllCompanySubscriptions();
  }

  @Post('admin/add-credits/:companyId')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  addCredits(
    @Param('companyId') companyId: string,
    @Body() body: { action: 'CANDIDATE_SEARCH' | 'RESUME_DOWNLOAD' | 'JOB_POST'; credits: number },
  ) {
    return this.subscriptionsService.addCredits(companyId, body.action, body.credits);
  }

  @Post('admin/set-limits/:companyId')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  setCustomLimits(
    @Param('companyId') companyId: string,
    @Body() body: {
      candidateSearchLimit?: number;
      resumeDownloadLimit?: number;
      jobPostingLimit?: number;
    },
  ) {
    return this.subscriptionsService.setCustomLimits(companyId, body);
  }

  @Post('admin/extend/:companyId')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  extendSubscription(
    @Param('companyId') companyId: string,
    @Body() body: { months: number },
  ) {
    return this.subscriptionsService.extendSubscription(companyId, body.months);
  }

  @Get('usage-logs')
  @Roles('COMPANY_ADMIN', 'HR')
  async getUsageLogs(
    @Request() req,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    // Get company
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

  @Get('usage-logs/debug')
  @Roles('COMPANY_ADMIN', 'HR')
  async debugUsageLogs(@Request() req) {
    // Get company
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

    // Get ALL usage records for this company (no month/year filter)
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
}
