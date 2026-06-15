import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { NotificationsService } from './notifictons.service';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { PrismaService } from '../prisma.service'; 

@Injectable()
export class RecommendationCronService {
  private readonly logger = new Logger(RecommendationCronService.name);

  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
  ) {}

  // Automatically fires at 2:00 AM every Sunday
  @Cron('0 2 * * 0')
  async handleWeeklyRecommendations() {
    this.logger.log('Started Background Job: Fetching ML Course Recommendations for all Students...');

    // 1. Fetch all active students
    const users = await this.prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: { id: true, field: true }
    });

    for (const user of users) {
      try {
        // Fetch from our Python Microservice via REST
        const response = await lastValueFrom(
          this.httpService.post('http://localhost:8000/recommend/courses', {
            student_id: user.id,
            field: user.field || 'General',
            recent_search: '', // Expandable to pull from UserActivity later
            top_k: 1
          })
        );

        const data = response.data;
        if (data.course_ids && data.course_ids.length > 0) {
          const topCourseId = data.course_ids[0];
          
          // Look up the actual course title from our DB
          const course = await this.prisma.course.findUnique({
            where: { id: topCourseId },
            select: { title: true }
          });

          const courseName = course?.title || 'a new course';
          
          await this.notificationsService.sendRecommendationPush(
            user.id,
            'AI Course Recommendation! 🚀',
            `We matched you with: "${courseName}". ${data.reason}`,
            'COURSE_RECOMMENDATION',
            topCourseId
          );
        }
      } catch (error) {
        this.logger.error(`Failed to get ML recommendations for user ${user.id}: ${error.message}`);
        if (error.response) {
          this.logger.error(`Response data: ${JSON.stringify(error.response.data)}`);
        }
      }
    }
    
    this.logger.log('Finished Background Job: ML Recommendations pushed to Firebase successfully.');
  }
}
