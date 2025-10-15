import { Controller, Get, Param, UseGuards, Query } from '@nestjs/common';
import { CareerAdvisorsService } from './career-advisors.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('career-advisors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CareerAdvisorsController {
  constructor(private readonly careerAdvisorsService: CareerAdvisorsService) {}

  @Get()
  @Roles('SUPER_ADMIN')
  findAll() {
    return this.careerAdvisorsService.findAll();
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  findOne(@Param('id') id: string) {
    return this.careerAdvisorsService.findOne(id);
  }

  @Get(':id/stats')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  getStats(@Param('id') id: string) {
    return this.careerAdvisorsService.getStats(id);
  }

  @Get(':id/activities')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  getActivities(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.careerAdvisorsService.getActivities(id, limit);
  }

  @Get(':id/companies')
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR')
  getAssignedCompanies(@Param('id') id: string) {
    return this.careerAdvisorsService.getAssignedCompanies(id);
  }
}
