import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService
  ) {
    // Boilerplate setup: Ensure Firebase doesn't initialize twice on hot reloads
    if (!admin.apps.length) {
      try {
        const projectId = this.config.get<string>('FIREBASE_PROJECT_ID');
        const clientEmail = this.config.get<string>('FIREBASE_CLIENT_EMAIL');
        // Private keys in .env often have escaped newlines that need to be parsed
        const privateKey = this.config.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');

        if (projectId && clientEmail && privateKey) {
          admin.initializeApp({
            credential: admin.credential.cert({
              projectId,
              clientEmail,
              privateKey,
            }),
          });
          this.logger.log('Firebase Admin initialized successfully via ENV variables.');
        } else {
          this.logger.warn('Firebase Admin missing credentials in .env. Push notifications disabled.');
        }
      } catch (error) {
        this.logger.error('Firebase Admin failed to init. Check your .env credentials.', error);
      }
    }
  }

  /**
   * Universal method to send Recommendation Push Notifications and store them in the DB
   */
  async sendRecommendationPush(
    userId: string, 
    title: string, 
    body: string, 
    type: 'COURSE_RECOMMENDATION' | 'MENTOR_RECOMMENDATION' | 'SYSTEM', 
    relatedId?: string
  ) {
    // 1. Permanently store the notification in our PostgreSQL Database
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        title,
        message: body,
        type,
        relatedId: relatedId || null,
      },
    });

    // 2. See if the user has a registered smartphone deviceToken
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { deviceToken: true }
    });

    // 3. Blast the Push Notification via Firebase Cloud Messaging
    if (user?.deviceToken) {
      try {
        await admin.messaging().send({
          token: user.deviceToken,
          notification: {
            title,
            body,
          },
          data: {
            notificationId: notification.id,
            type,
            relatedId: relatedId || '',
          }
        });
        this.logger.log(`📱 Push notification physically sent to User: ${userId}`);
      } catch (error) {
        this.logger.error(`❌ Failed to send push to User ${userId}. Their token may have expired.`, error);
      }
    } else {
      this.logger.debug(`⚠️ User ${userId} has no deviceToken saved in DB. In-app notification created only.`);
    }

    return notification;
  }

  /**
   * Retrieves history of notifications for the user's "Notification Tracker Center" Screen
   */
  async getUserNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getNotificationsByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return [];
    }

    return this.prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Marks a notification as read when clicked on
   */
  async markAsRead(notificationId: string) {
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });
  }
}
