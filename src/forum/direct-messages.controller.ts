import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

/**
 * DirectMessagesController
 * Handles REST endpoints for 1-on-1 direct messaging.
 * Real-time delivery is handled by ForumsGateway (WebSocket).
 */
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class DirectMessagesController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * GET /messages/inbox
   * Returns the list of unique users the current user has chatted with,
   * along with the most recent message and unread count for each.
   */
  @Get('inbox')
  async getInbox(@Request() req: any) {
    const myId = req.user.id;

    // Fetch all messages where user is sender or receiver
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: myId }, { receiverId: myId }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        sender: {
          select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
        },
      },
    });

    // Group by the "other" user in each conversation
    const conversationMap = new Map<string, any>();

    for (const msg of messages) {
      const otherId = msg.senderId === myId ? msg.receiverId : msg.senderId;

      if (!conversationMap.has(otherId)) {
        const otherUser = await this.prisma.user.findUnique({
          where: { id: otherId },
          select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
        });

        const unreadCount = await this.prisma.message.count({
          where: {
            senderId: otherId,
            receiverId: myId,
            isRead: false,
          },
        });

        conversationMap.set(otherId, {
          userId: otherId,
          user: otherUser,
          lastMessage: {
            text: msg.text,
            createdAt: msg.createdAt,
            isOwn: msg.senderId === myId,
          },
          unreadCount,
        });
      }
    }

    return Array.from(conversationMap.values());
  }

  /**
   * GET /messages/conversation/:userId
   * Returns the full message history between the current user and :userId.
   */
  @Get('conversation/:userId')
  async getConversation(
    @Request() req: any,
    @Param('userId') otherId: string,
    @Query('take') take?: string,
  ) {
    const myId = req.user.id;
    const limit = take ? parseInt(take, 10) : 50;

    // Fetch conversation and mark all incoming messages as read atomically
    const [messages] = await this.prisma.$transaction([
      this.prisma.message.findMany({
        where: {
          OR: [
            { senderId: myId, receiverId: otherId },
            { senderId: otherId, receiverId: myId },
          ],
        },
        orderBy: { createdAt: 'asc' },
        take: limit,
        include: {
          sender: {
            select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
          },
        },
      }),
      this.prisma.message.updateMany({
        where: { senderId: otherId, receiverId: myId, isRead: false },
        data: { isRead: true },
      }),
    ]);

    return messages;
  }

  /**
   * GET /messages/unread-count
   * Returns the total number of unread direct messages for the current user.
   */
  @Get('unread-count')
  async getUnreadCount(@Request() req: any) {
    const count = await this.prisma.message.count({
      where: { receiverId: req.user.id, isRead: false },
    });
    return { count };
  }

  /**
   * PATCH /messages/read/:senderId
   * Marks all messages from :senderId to current user as read.
   */
  @Patch('read/:senderId')
  async markConversationAsRead(
    @Request() req: any,
    @Param('senderId') senderId: string,
  ) {
    await this.prisma.message.updateMany({
      where: { senderId, receiverId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    return { success: true };
  }
}
