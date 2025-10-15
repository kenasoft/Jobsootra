import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { FilterJobsDto } from './dto/filter-jobs.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HR', 'CAREER_ADVISOR', 'COMPANY_ADMIN')
  create(@Request() req, @Body() createJobDto: CreateJobDto) {
    return this.jobsService.create(req.user.id, req.user.role, createJobDto);
  }

  @Get()
  findAll(@Query() filterDto: FilterJobsDto) {
    return this.jobsService.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HR', 'COMPANY_ADMIN', 'CAREER_ADVISOR', 'SUPER_ADMIN')
  update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateJobDto: UpdateJobDto,
  ) {
    return this.jobsService.update(id, req.user.id, req.user.role, updateJobDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HR', 'COMPANY_ADMIN', 'CAREER_ADVISOR', 'SUPER_ADMIN')
  remove(@Param('id') id: string, @Request() req) {
    return this.jobsService.remove(id, req.user.id, req.user.role);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HR', 'COMPANY_ADMIN', 'CAREER_ADVISOR', 'SUPER_ADMIN')
  updateStatus(@Param('id') id: string, @Body('status') status: string, @Request() req) {
    return this.jobsService.updateStatus(id, req.user.id, req.user.role, status);
  }

  @Post('bulk-upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CAREER_ADVISOR')
  @UseInterceptors(FileInterceptor('file'))
  bulkUpload(@UploadedFile() file: Express.Multer.File, @Request() req) {
    return this.jobsService.bulkUploadJobs(file, req.user.id);
  }
}
