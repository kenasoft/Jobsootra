import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
  Query,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Param,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { Multer } from 'multer';
import { CandidatesService } from './candidates.service';
import { UpdateCandidateDto } from './dto/update-candidate.dto';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('candidates')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CandidatesController {
  constructor(private readonly candidatesService: CandidatesService) {}

  @Get('me')
  @Roles('CANDIDATE')
  async getMyProfile(@Request() req) {
    const profile = await this.candidatesService.getProfile(req.user.id);
    const experiences = await this.candidatesService.getExperiences(req.user.id);
    const educations = await this.candidatesService.getEducations(req.user.id);
    const completion = this.candidatesService.calculateProfileCompletion(
      profile,
      profile.candidate,
      experiences.length,
      educations.length,
    );
    return {
      ...profile,
      profileCompletion: completion,
    };
  }

  @Patch('me')
  @Roles('CANDIDATE')
  updateMyProfile(@Request() req, @Body() updateCandidateDto: UpdateCandidateDto) {
    return this.candidatesService.updateProfile(req.user.id, updateCandidateDto);
  }

  @Get('skills/suggestions')
  getSkillsSuggestions(@Query('q') query?: string) {
    return this.candidatesService.getSkillsSuggestions(query);
  }

  @Post('resume')
  @Roles('CANDIDATE')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/resumes',
        filename: (req: any, file, cb) => {
          const userId = req.user?.id || 'unknown';
          const timestamp = Date.now();
          const ext = extname(file.originalname);
          const filename = `${userId}_${timestamp}${ext}`;
          cb(null, filename);
        },
      }),
      fileFilter: (req: any, file, cb) => {
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        
        if (!allowedMimes.includes(file.mimetype)) {
          return cb(
            new BadRequestException('Only PDF and DOCX files are allowed'),
            false,
          );
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async uploadResume(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const url = `/uploads/resumes/${file.filename}`;

    // Update candidate profile with resume URL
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

  // Experience endpoints
  @Post('me/experiences')
  @Roles('CANDIDATE')
  createExperience(@Request() req, @Body() createExperienceDto: CreateExperienceDto) {
    return this.candidatesService.createExperience(req.user.id, createExperienceDto);
  }

  @Get('me/experiences')
  @Roles('CANDIDATE')
  getExperiences(@Request() req) {
    return this.candidatesService.getExperiences(req.user.id);
  }

  @Patch('me/experiences/:id')
  @Roles('CANDIDATE')
  updateExperience(
    @Request() req,
    @Param('id') id: string,
    @Body() updateExperienceDto: UpdateExperienceDto,
  ) {
    return this.candidatesService.updateExperience(req.user.id, id, updateExperienceDto);
  }

  @Delete('me/experiences/:id')
  @Roles('CANDIDATE')
  deleteExperience(@Request() req, @Param('id') id: string) {
    return this.candidatesService.deleteExperience(req.user.id, id);
  }

  // Education endpoints
  @Post('me/educations')
  @Roles('CANDIDATE')
  createEducation(@Request() req, @Body() createEducationDto: CreateEducationDto) {
    return this.candidatesService.createEducation(req.user.id, createEducationDto);
  }

  @Get('me/educations')
  @Roles('CANDIDATE')
  getEducations(@Request() req) {
    return this.candidatesService.getEducations(req.user.id);
  }

  @Patch('me/educations/:id')
  @Roles('CANDIDATE')
  updateEducation(
    @Request() req,
    @Param('id') id: string,
    @Body() updateEducationDto: UpdateEducationDto,
  ) {
    return this.candidatesService.updateEducation(req.user.id, id, updateEducationDto);
  }

  @Delete('me/educations/:id')
  @Roles('CANDIDATE')
  deleteEducation(@Request() req, @Param('id') id: string) {
    return this.candidatesService.deleteEducation(req.user.id, id);
  }

  // Certifications
  @Get('me/certifications')
  @Roles('CANDIDATE')
  getCertifications(@Request() req) {
    return this.candidatesService.getCertifications(req.user.id);
  }

  @Post('me/certifications')
  @Roles('CANDIDATE')
  createCertification(@Request() req, @Body() createCertificationDto: any) {
    return this.candidatesService.createCertification(req.user.id, createCertificationDto);
  }

  @Patch('me/certifications/:id')
  @Roles('CANDIDATE')
  updateCertification(@Request() req, @Param('id') id: string, @Body() updateCertificationDto: any) {
    return this.candidatesService.updateCertification(req.user.id, id, updateCertificationDto);
  }

  @Delete('me/certifications/:id')
  @Roles('CANDIDATE')
  deleteCertification(@Request() req, @Param('id') id: string) {
    return this.candidatesService.deleteCertification(req.user.id, id);
  }
}
