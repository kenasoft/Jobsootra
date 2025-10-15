import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  sendMessage(@Request() req, @Body() createMessageDto: CreateMessageDto) {
    return this.messagesService.sendMessage(req.user.id, createMessageDto);
  }

  @Get()
  getMyMessages(@Request() req) {
    return this.messagesService.getMyMessages(req.user.id);
  }

  @Get('conversation/:userId')
  getConversation(@Request() req, @Param('userId') userId: string) {
    return this.messagesService.getConversation(req.user.id, userId);
  }

  @Get('unread-count')
  getUnreadCount(@Request() req) {
    return this.messagesService.getUnreadCount(req.user.id);
  }

  @Patch(':id/read')
  markAsRead(@Request() req, @Param('id') id: string) {
    return this.messagesService.markAsRead(id, req.user.id);
  }

  @Delete(':id')
  deleteMessage(@Request() req, @Param('id') id: string) {
    return this.messagesService.deleteMessage(id, req.user.id);
  }
}
