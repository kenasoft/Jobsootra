import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { SavedJobsService } from './saved-jobs.service';
import { CreateSavedJobDto } from './dto/create-saved-job.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('saved-jobs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('CANDIDATE')
export class SavedJobsController {
  constructor(private readonly savedJobsService: SavedJobsService) {}

  @Post()
  saveJob(@Request() req, @Body() createSavedJobDto: CreateSavedJobDto) {
    return this.savedJobsService.saveJob(req.user.id, createSavedJobDto);
  }

  @Get()
  getMySavedJobs(@Request() req) {
    return this.savedJobsService.getMySavedJobs(req.user.id);
  }

  @Get('check/:jobId')
  async checkIfSaved(@Request() req, @Param('jobId') jobId: string) {
    const isSaved = await this.savedJobsService.checkIfSaved(req.user.id, jobId);
    return { isSaved };
  }

  @Delete(':id')
  unsaveJob(@Request() req, @Param('id') id: string) {
    return this.savedJobsService.unsaveJob(req.user.id, id);
  }
}
