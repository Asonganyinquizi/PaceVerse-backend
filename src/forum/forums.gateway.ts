import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ForumsService } from "./forums.service";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma.service";

@WebSocketGateway({ cors: { origin: "*" } })
export class ForumsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>();

  constructor(
    private forumsService: ForumsService,
    private jwt: JwtService,
    private config: ConfigService,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;
      if (!token) { client.disconnect(); return; }

      const payload = this.jwt.verify(token, {
        secret: this.config.get<string>("JWT_SECRET"),
      });

      const userId = payload.sub;
      this.connectedUsers.set(client.id, userId);

      // Emit to everyone that this user is online
      this.server.emit("userOnline", userId);
      
      // Also send the current list of all unique online users to the newly connected client
      const onlineUsers = Array.from(new Set(this.connectedUsers.values()));
      client.emit("onlineUsersList", onlineUsers);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    this.connectedUsers.delete(client.id);

    if (userId) {
      // Check if user still has other active connections
      const isStillOnline = Array.from(this.connectedUsers.values()).includes(userId);
      if (!isStillOnline) {
        this.server.emit("userOffline", userId);
      }
    }
  }

  @SubscribeMessage("joinForum")
  async handleJoinForum(
    @MessageBody() forumId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(forumId);
    const messages = await this.forumsService.getMessages(forumId, 50);
    client.emit("previousMessages", messages);
    return { event: "joinedForum", forumId };
  }

  @SubscribeMessage("leaveForum")
  handleLeaveForum(
    @MessageBody() forumId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(forumId);
    return { event: "leftForum", forumId };
  }

  // ── Send any type of message ──────────────────────────────────
  @SubscribeMessage("sendMessage")
  async handleSendMessage(
    @MessageBody() data: {
      forumId: string;
      text?: string;
      type?: "TEXT" | "IMAGE" | "VOICE" | "EMOJI" | "STICKER";
      mediaUrl?: string;  //  image or voice note URL
      emoji?: string;     //  emoji character
      sticker?: string;   //  sticker URL
    },
    @ConnectedSocket() client: Socket,
  ) {
    const senderId = this.connectedUsers.get(client.id);

    if (!senderId) {
      client.emit("error", { message: "Unauthorized" });
      return;
    }

    try {
      //  saveMessage checks if forum is muted internally
      const message = await this.forumsService.saveMessage(senderId, data);

      //  broadcast to all in room
      this.server.to(data.forumId).emit("newMessage", message);

      // TODO: Add notification service when available
      // await this.notificationsService.sendToForumMembers(
      //   data.forumId,
      //   senderId,
      //   {
      //     title: `${message.sender.name} in ${data.forumId}`,
      //     body: data.type === "TEXT"
      //       ? data.text ?? ""
      //       : data.type === "IMAGE"
      //       ? "📷 Sent an image"
      //       : data.type === "VOICE"
      //       ? "🎙️ Sent a voice note"
      //       : data.type === "EMOJI"
      //       ? `Reacted with ${data.emoji}`
      //       : "🎭 Sent a sticker",
      //     data: {
      //       forumId: data.forumId,
      //       type: "FORUM_MESSAGE",
      //     },
      //   },
      // );

      return message;
    } catch (error) {
      //  if forum is muted — send error back to sender only
      client.emit("error", { message: error.message });
    }
  }

  // ── Admin mutes forum in real time ────────────────────────────
  @SubscribeMessage("muteForum")
  async handleMuteForum(
    @MessageBody() forumId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const adminId = this.connectedUsers.get(client.id);
    if (!adminId) { client.emit("error", { message: "Unauthorized" }); return; }

    try {
      await this.forumsService.muteForum(forumId, adminId);

      //  broadcast mute status to all members in room
      this.server.to(forumId).emit("forumMuted", {
        forumId,
        message: "This forum has been muted by the admin.",
      });
    } catch (error) {
      client.emit("error", { message: error.message });
    }
  }

  // ── Admin unmutes forum in real time ──────────────────────────
  @SubscribeMessage("unmuteForum")
  async handleUnmuteForum(
    @MessageBody() forumId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const adminId = this.connectedUsers.get(client.id);
    if (!adminId) { client.emit("error", { message: "Unauthorized" }); return; }

    try {
      await this.forumsService.unmuteForum(forumId, adminId);
      this.server.to(forumId).emit("forumUnmuted", {
        forumId,
        message: "Forum has been unmuted.",
      });
    } catch (error) {
      client.emit("error", { message: error.message });
    }
  }

  // ── Typing indicators ─────────────────────────────────────────
  @SubscribeMessage("typing")
  handleTyping(
    @MessageBody() data: { forumId: string; userName: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.forumId).emit("userTyping", { userName: data.userName });
  }

  @SubscribeMessage("stopTyping")
  handleStopTyping(
    @MessageBody() data: { forumId: string; userName: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.forumId).emit("userStoppedTyping", { forumId: data.forumId, userName: data.userName });
  }

  // ── Direct Messaging (1-on-1) ─────────────────────────────────

  /**
   * Each DM conversation has a deterministic room id: dm:{lowerUserId}:{higherUserId}
   * This ensures both parties join the same room regardless of who initiates.
   */
  private getDmRoomId(userId1: string, userId2: string): string {
    return [userId1, userId2].sort().join(':');
  }

  @SubscribeMessage('joinDmRoom')
  async handleJoinDmRoom(
    @MessageBody() data: { receiverId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const senderId = this.connectedUsers.get(client.id);
    if (!senderId) return;

    const roomId = this.getDmRoomId(senderId, data.receiverId);
    client.join(roomId);

    // Load last 50 messages between these two users
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [
          { senderId, receiverId: data.receiverId },
          { senderId: data.receiverId, receiverId: senderId },
        ],
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
      include: {
        sender: {
          select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
        },
      },
    });

    // Mark incoming messages as read
    await this.prisma.message.updateMany({
      where: { senderId: data.receiverId, receiverId: senderId, isRead: false },
      data: { isRead: true },
    });

    client.emit('dmHistory', messages);
    return { event: 'joinedDmRoom', roomId };
  }

  @SubscribeMessage('sendDirectMessage')
  async handleSendDirectMessage(
    @MessageBody() data: { receiverId: string; text: string },
    @ConnectedSocket() client: Socket,
  ) {
    const senderId = this.connectedUsers.get(client.id);
    if (!senderId || !data.receiverId || !data.text?.trim()) {
      client.emit('error', { message: 'Invalid message data' });
      return;
    }

    try {
      // Persist message to DB
      const message = await this.prisma.message.create({
        data: {
          senderId,
          receiverId: data.receiverId,
          text: data.text.trim(),
          isRead: false,
        },
        include: {
          sender: {
            select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
          },
        },
      });

      const roomId = this.getDmRoomId(senderId, data.receiverId);

      // Broadcast to the DM room (both sender and receiver)
      this.server.to(roomId).emit('newDirectMessage', message);

      // If receiver is online but hasn't joined the room, emit to their socket directly
      const receiverSocketIds = Array.from(this.connectedUsers.entries())
        .filter(([, uid]) => uid === data.receiverId)
        .map(([sid]) => sid);

      for (const sid of receiverSocketIds) {
        this.server.to(sid).emit('newDirectMessage', message);
      }

      return message;
    } catch (error) {
      client.emit('error', { message: error.message || 'Failed to send message' });
    }
  }

  @SubscribeMessage('dmTyping')
  handleDmTyping(
    @MessageBody() data: { receiverId: string; userName: string },
    @ConnectedSocket() client: Socket,
  ) {
    const senderId = this.connectedUsers.get(client.id);
    if (!senderId) return;
    const roomId = this.getDmRoomId(senderId, data.receiverId);
    client.to(roomId).emit('dmUserTyping', { userId: senderId, userName: data.userName });
  }

  @SubscribeMessage('dmStopTyping')
  handleDmStopTyping(
    @MessageBody() data: { receiverId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const senderId = this.connectedUsers.get(client.id);
    if (!senderId) return;
    const roomId = this.getDmRoomId(senderId, data.receiverId);
    client.to(roomId).emit('dmUserStoppedTyping', { userId: senderId });
  }
}