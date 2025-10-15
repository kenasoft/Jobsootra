import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Multer } from 'multer';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { imageUploadConfig } from '../common/config/multer.config';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @Get()
  @Roles('SUPER_ADMIN', 'CAREER_ADVISOR', 'COMPANY_ADMIN', 'HR')
  async findAll(@Query('role') role?: UserRole, @Request() req?) {
    // Only track usage for CANDIDATE searches, not for HR team queries
    if ((req.user.role === 'COMPANY_ADMIN' || req.user.role === 'HR') && role === 'CANDIDATE') {
      // Get company
      const company = await this.usersService['prisma'].company.findFirst({
        where: {
          OR: [
            { userId: req.user.id },
            { hrs: { some: { userId: req.user.id } } },
          ],
        },
      });

      if (company) {
        // Check usage limit
        await this.subscriptionsService.checkUsageLimit(company.id, 'CANDIDATE_SEARCH');
        
        // Track usage with user ID to trace who searched
        await this.subscriptionsService.trackUsage(company.id, 'CANDIDATE_SEARCH', req.user.id);
      }
    }

    return this.usersService.findAll(role);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('me')
  updateMe(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'COMPANY_ADMIN')
  async remove(@Param('id') id: string, @Request() req) {
    // If COMPANY_ADMIN, verify they own the HR being deleted
    if (req.user.role === 'COMPANY_ADMIN') {
      const company = await this.usersService['prisma'].company.findFirst({
        where: { userId: req.user.id },
        include: { hrs: true },
      });
      
      const hrToDelete = company?.hrs.find(hr => hr.userId === id);
      if (!hrToDelete) {
        throw new BadRequestException('You can only delete HR members from your own company');
      }
    }
    
    return this.usersService.remove(id);
  }

  @Patch(':id/status')
  @Roles('SUPER_ADMIN', 'COMPANY_ADMIN')
  async updateStatus(@Param('id') id: string, @Body() body: { isActive: boolean }, @Request() req) {
    // If COMPANY_ADMIN, verify they own the HR being updated
    if (req.user.role === 'COMPANY_ADMIN') {
      const company = await this.usersService['prisma'].company.findFirst({
        where: { userId: req.user.id },
        include: { hrs: true },
      });
      
      const hrToUpdate = company?.hrs.find(hr => hr.userId === id);
      if (!hrToUpdate) {
        throw new BadRequestException('You can only update HR members from your own company');
      }
    }
    
    if (body.isActive) {
      return this.usersService.activate(id);
    } else {
      return this.usersService.deactivate(id);
    }
  }

  @Patch(':id/deactivate')
  @Roles('SUPER_ADMIN')
  deactivate(@Param('id') id: string) {
    return this.usersService.deactivate(id);
  }

  @Patch(':id/activate')
  @Roles('SUPER_ADMIN')
  activate(@Param('id') id: string) {
    return this.usersService.activate(id);
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', imageUploadConfig('avatars')))
  async uploadAvatar(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const url = `/uploads/avatars/${file.filename}`;

    // Update user avatar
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

  @Post('change-password')
  changePassword(@Request() req, @Body() changePasswordDto: ChangePasswordDto) {
    return this.usersService.changePassword(req.user.id, changePasswordDto);
  }
}
