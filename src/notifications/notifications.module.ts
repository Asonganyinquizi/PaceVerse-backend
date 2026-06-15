import { Module } from '@nestjs/common';
import { NotificationsService } from './notifictons.service';
import { RecommendationCronService } from './recommendation-cron.service';
import { NotificationsController } from './notifications.controller';
import { PrismaModule } from '../../prisma/prisma.module'; 
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    HttpModule,
    PrismaModule, 
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, RecommendationCronService],
  exports: [NotificationsService]
})
export class NotificationsModule {}
