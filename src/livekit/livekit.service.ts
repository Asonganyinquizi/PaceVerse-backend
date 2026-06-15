// src/livekit/livekit.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma.service";
import {
  AccessToken,
  RoomServiceClient,
  Room,
  ParticipantInfo,
  VideoGrant,
} from "livekit-server-sdk";
import { CreateRoomDto, RoomType } from "./dto/create-room.dto";

@Injectable()
export class LivekitService {
  private apiKey: string;
  private apiSecret: string;
  private livekitUrl: string;
  private roomService: RoomServiceClient;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    this.apiKey     = config.get<string>("LIVEKIT_API_KEY")!;
    this.apiSecret  = config.get<string>("LIVEKIT_API_SECRET")!;
    this.livekitUrl = config.get<string>("LIVEKIT_URL")!;

    // ✅ RoomServiceClient manages rooms server-side
    this.roomService = new RoomServiceClient(
      this.livekitUrl,
      this.apiKey,
      this.apiSecret,
    );
  }

  // ── Generate access token for a participant ───────────────
  async generateToken(
    userId: string,
    roomName: string,
    options: {
      enableVideo?:       boolean;
      enableAudio?:       boolean;
      enableScreenShare?: boolean;
      isInstructor?:      boolean;
    } = {},
  ) {
    // get user info for token identity
    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: { id: true, firstName: true, lastName: true, avatar: true, role: true },
    });

    if (!user) throw new NotFoundException("User not found");

    const fullName = `${user.firstName} ${user.lastName}`;

    // ✅ define what this participant can do
    const videoGrant: VideoGrant = {
      roomJoin:        true,
      room:            roomName,
      canPublish:      true,  // can send audio/video
      canSubscribe:    true,  // can receive audio/video
      canPublishData:  true,  // can send chat messages in room

      // ✅ screen share permission
      canPublishSources: (options.enableScreenShare !== false
        ? ["camera", "microphone", "screen_share", "screen_share_audio"]
        : ["camera", "microphone"]) as any[],

      // ✅ instructors/mentors can mute others
      roomAdmin:   options.isInstructor || false,
      roomCreate:  options.isInstructor || false,
    };

    const token = new AccessToken(this.apiKey, this.apiSecret, {
      identity: userId,
      name:     fullName,
      ttl:      "4h", // token expires in 4 hours
    });

    token.addGrant(videoGrant);

    // add user metadata so frontend knows who they are
    token.metadata = JSON.stringify({
      userId:    user.id,
      firstName: user.firstName,
      lastName:  user.lastName,
      avatar:    user.avatar,
      role:      user.role,
    });

    return {
      token:    await token.toJwt(),
      identity: userId,
      name:     fullName,
      roomName,
      livekitUrl: this.livekitUrl,
    };
  }

  // ── Create a room ─────────────────────────────────────────
  async createRoom(userId: string, dto: CreateRoomDto) {
    // validate permissions based on room type
    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: { role: true, isMentor: true, isTutor: true, isInstructor: true },
    });

    if (!user) throw new NotFoundException("User not found");

    // check if user can create this room type
    if (
      dto.type === RoomType.WEBINAR &&
      !user.isInstructor &&
      user.role !== "ADMIN"
    ) {
      throw new BadRequestException("Only instructors can create webinars");
    }

    if (
      dto.type === RoomType.MENTORSHIP &&
      !user.isMentor &&
      user.role !== "ADMIN"
    ) {
      throw new BadRequestException(
        "Only mentors can create mentorship rooms",
      );
    }

    if (
      dto.type === RoomType.TUTORING &&
      !user.isTutor &&
      user.role !== "ADMIN"
    ) {
      throw new BadRequestException(
        "Only tutors can create tutoring rooms",
      );
    }

    // ✅ create room on LiveKit server
    const room = await this.roomService.createRoom({
      name:              dto.roomName,
      maxParticipants:   dto.maxParticipants || 50,
      emptyTimeout:      300, // close after 5 min empty
      metadata:          JSON.stringify({
        type:       dto.type,
        creatorId:  userId,
        forumId:    dto.forumId,
        mentorshipRequestId: dto.mentorshipRequestId,
        createdAt:  new Date().toISOString(),
      }),
    });

    // generate token for the creator
    const tokenData = await this.generateToken(userId, dto.roomName, {
      enableVideo:       dto.enableVideo !== false,
      enableAudio:       dto.enableAudio !== false,
      enableScreenShare: dto.enableScreenShare !== false,
      isInstructor:      user.isInstructor || user.role === "ADMIN",
    });

    return {
      room: {
        name:            room.name,
        sid:             room.sid,
        maxParticipants: room.maxParticipants,
        type:            dto.type,
      },
      ...tokenData,
    };
  }

  // ── Join a room ───────────────────────────────────────────
  async joinRoom(
    userId: string,
    roomName: string,
    options: {
      enableVideo?:       boolean;
      enableAudio?:       boolean;
      enableScreenShare?: boolean;
    } = {},
  ) {
    // verify room exists
    const rooms = await this.roomService.listRooms([roomName]);
    if (!rooms || rooms.length === 0) {
      throw new NotFoundException(
        `Room ${roomName} not found or has ended`,
      );
    }

    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: { isInstructor: true, role: true },
    });

    return this.generateToken(userId, roomName, {
      ...options,
      isInstructor: user?.isInstructor || user?.role === "ADMIN",
    });
  }

  // ── List active rooms ─────────────────────────────────────
  async listRooms() {
    const rooms = await this.roomService.listRooms();
    return rooms.map((room) => ({
      name:            room.name,
      sid:             room.sid,
      numParticipants: room.numParticipants,
      maxParticipants: room.maxParticipants,
      metadata:        room.metadata ? JSON.parse(room.metadata) : null,
      creationTime:    room.creationTime,
    }));
  }

  // ── Get participants in a room ────────────────────────────
  async getParticipants(roomName: string) {
    const participants = await this.roomService.listParticipants(roomName);
    return participants.map((p) => ({
      identity:     p.identity,
      name:         p.name,
      isPublishing: p.tracks.length > 0,
      metadata:     p.metadata ? JSON.parse(p.metadata) : null,
      joinedAt:     p.joinedAt,
    }));
  }

  // ── Remove participant from room (admin/instructor only) ──
  async removeParticipant(
    adminId: string,
    roomName: string,
    participantIdentity: string,
  ) {
    const admin = await this.prisma.user.findUnique({
      where:  { id: adminId },
      select: { role: true, isInstructor: true },
    });

    if (!admin?.isInstructor && admin?.role !== "ADMIN") {
      throw new BadRequestException(
        "Only instructors and admins can remove participants",
      );
    }

    await this.roomService.removeParticipant(roomName, participantIdentity);
    return { message: `Participant ${participantIdentity} removed` };
  }

  // ── Mute participant (admin/instructor only) ──────────────
  async muteParticipant(
    adminId: string,
    roomName: string,
    participantIdentity: string,
    trackSid: string,
  ) {
    const admin = await this.prisma.user.findUnique({
      where:  { id: adminId },
      select: { role: true, isInstructor: true },
    });

    if (!admin?.isInstructor && admin?.role !== "ADMIN") {
      throw new BadRequestException(
        "Only instructors and admins can mute participants",
      );
    }

    await this.roomService.mutePublishedTrack(
      roomName,
      participantIdentity,
      trackSid,
      true,
    );

    return { message: `Participant ${participantIdentity} muted` };
  }

  // ── End room (admin/instructor only) ──────────────────────
  async endRoom(adminId: string, roomName: string) {
    const admin = await this.prisma.user.findUnique({
      where:  { id: adminId },
      select: { role: true, isInstructor: true, isMentor: true, isTutor: true },
    });

    if (
      !admin?.isInstructor &&
      !admin?.isMentor &&
      !admin?.isTutor &&
      admin?.role !== "ADMIN"
    ) {
      throw new BadRequestException(
        "Only room creators can end the room",
      );
    }

    await this.roomService.deleteRoom(roomName);
    return { message: `Room ${roomName} ended` };
  }

  // ── Generate token for forum call ─────────────────────────
  async joinForumCall(userId: string, forumId: string) {
    // verify user is a member of the forum
    const member = await this.prisma.forumMember.findUnique({
      where: { forumId_userId: { forumId, userId } },
    });

    if (!member) {
      throw new BadRequestException(
        "You must be a forum member to join calls",
      );
    }

    const roomName = `forum-${forumId}`;

    return this.joinRoom(userId, roomName, {
      enableVideo:       true,
      enableAudio:       true,
      enableScreenShare: true,
    });
  }

  // ── Generate token for a live-session by sessionId ────────
  async joinLiveSession(
    userId: string,
    sessionId: string,
    options: { enableVideo?: boolean; enableAudio?: boolean } = {},
  ) {
    // Look up the session in the DB
    const session = await this.prisma.liveSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) throw new NotFoundException(`Session ${sessionId} not found`);

    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: { isMentor: true, isTutor: true, isInstructor: true, role: true },
    });

    if (!user) throw new NotFoundException('User not found');

    const isMentorOrHost =
      session.tutorId === userId ||
      user.isMentor ||
      user.isTutor ||
      user.isInstructor ||
      user.role === 'ADMIN';

    const roomName = `session-${sessionId}`;

    // Ensure room exists on LiveKit server (idempotent)
    try {
      await this.roomService.createRoom({
        name:            roomName,
        maxParticipants: 500,
        emptyTimeout:    300,
        metadata: JSON.stringify({
          type:      'LIVE_SESSION',
          sessionId,
          creatorId: session.tutorId,
        }),
      });
    } catch {
      // Room may already exist — that is fine
    }

    return this.generateToken(userId, roomName, {
      enableVideo:       options.enableVideo !== false,
      enableAudio:       options.enableAudio !== false,
      enableScreenShare: true,
      isInstructor:      isMentorOrHost,
    });
  }

  // ── Generate token for mentorship session ─────────────────
  async joinMentorshipSession(userId: string, requestId: string) {
    // verify user is involved in this mentorship
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) throw new NotFoundException("Mentorship request not found");

    if (request.studentId !== userId && request.mentorId !== userId) {
      throw new BadRequestException(
        "You are not part of this mentorship session",
      );
    }

    if (request.status !== "ACCEPTED") {
      throw new BadRequestException(
        "This mentorship request has not been accepted yet",
      );
    }

    const roomName = `mentorship-${requestId}`;
    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: { isMentor: true, isTutor: true },
    });

    return this.generateToken(userId, roomName, {
      enableVideo:       true,
      enableAudio:       true,
      enableScreenShare: true,
      isInstructor:      user?.isMentor || user?.isTutor || false,
    });
  }
}