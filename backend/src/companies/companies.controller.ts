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
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { InviteHrDto } from './dto/invite-hr.dto';
import { UpdateHrDto } from './dto/update-hr.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { imageUploadConfig } from '../common/config/multer.config';

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @Roles('COMPANY_ADMIN')
  @UseGuards(RolesGuard)
  create(@Request() req, @Body() createCompanyDto: CreateCompanyDto) {
    return this.companiesService.create(req.user.id, createCompanyDto);
  }

  @Get('me')
  @Roles('COMPANY_ADMIN', 'HR')
  @UseGuards(RolesGuard)
  findMyCompany(@Request() req) {
    return this.companiesService.findByUserId(req.user.id);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    return this.companiesService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.companiesService.findOne(id);
  }

  @Patch(':id')
  @Roles('COMPANY_ADMIN', 'HR')
  @UseGuards(RolesGuard)
  update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return this.companiesService.update(id, req.user.id, updateCompanyDto);
  }

  @Delete(':id')
  @Roles('COMPANY_ADMIN', 'SUPER_ADMIN')
  @UseGuards(RolesGuard)
  remove(@Param('id') id: string, @Request() req) {
    return this.companiesService.remove(id, req.user.id);
  }

  @Post(':id/invite-hr')
  @Roles('COMPANY_ADMIN')
  @UseGuards(RolesGuard)
  inviteHr(
    @Param('id') id: string,
    @Request() req,
    @Body() inviteHrDto: InviteHrDto,
  ) {
    return this.companiesService.inviteHr(id, req.user.id, inviteHrDto);
  }

  @Patch(':id/hr/:hrId')
  @Roles('COMPANY_ADMIN')
  @UseGuards(RolesGuard)
  updateHr(
    @Param('id') id: string,
    @Param('hrId') hrId: string,
    @Request() req,
    @Body() updateHrDto: UpdateHrDto,
  ) {
    return this.companiesService.updateHr(hrId, id, req.user.id, updateHrDto);
  }

  @Post(':id/assign-advisor/:advisorId')
  @Roles('SUPER_ADMIN')
  @UseGuards(RolesGuard)
  assignAdvisor(
    @Param('id') id: string,
    @Param('advisorId') advisorId: string,
  ) {
    return this.companiesService.assignAdvisor(id, advisorId);
  }

  @Post('logo')
  @Roles('COMPANY_ADMIN')
  @UseGuards(RolesGuard)
  @UseInterceptors(FileInterceptor('file', imageUploadConfig('logos')))
  async uploadLogo(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const url = `/uploads/logos/${file.filename}`;

    // Get company and update logo
    const company = await this.companiesService.findByUserId(req.user.id);
    await this.companiesService.update(company.id, req.user.id, {
      logo: url,
    });

    return {
      url,
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
    };
  }
}
