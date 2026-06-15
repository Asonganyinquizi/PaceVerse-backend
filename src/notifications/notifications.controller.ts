import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifictons.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /**
   * Professional endpoint for the Frontend App to fetch the user's notification list
   */
  @Get('user/:userId')
  async getUserNotifications(@Param('userId') userId: string) {
    return this.notificationsService.getUserNotifications(userId);
  }

  /**
   * Endpoint to mark a notification as read
   */
  @Get('read/:id')
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }
}
