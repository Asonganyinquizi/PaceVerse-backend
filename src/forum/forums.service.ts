import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "src/prisma.service";
import { CreateForumDto } from "./dto/create-forum.dto";
import { CreateMessageDto } from "./dto/create-message.dto";

@Injectable()
export class ForumsService {
  constructor(private prisma: PrismaService) {}

  // ── Get all forums ────────────────────────────────────────────
  async findAll(userId?: string) {
    return this.prisma.forum.findMany({
      where: userId ? {
        members: {
          some: { userId }
        }
      } : undefined,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        description: true,
        image: true,
        isMuted: true,
        adminId: true,
        createdAt: true,
        members: {
          select: {
            userId: true,
            role: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
                role: true,
                isVip: true,
              },
            },
          },
        },
        _count: {
          select: { members: true, messages: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Get single forum ──────────────────────────────────────────
  async findOne(forumId: string) {
    const forum = await this.prisma.forum.findUnique({
      where: { id: forumId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
                role: true,
              },
            },
          },
        },
        _count: {
          select: { members: true, messages: true },
        },
      },
    });

    if (!forum) throw new NotFoundException(`Forum ${forumId} not found`);
    return forum;
  }

  // ── Create forum ──────────────────────────────────────────────
  async create(userId: string, dto: CreateForumDto) {
    return this.prisma.forum.create({
      data: {
        firstName: dto.name, // Using name as firstName for schema compatibility
        lastName: 'Forum',   // Default lastName
        description: dto.description,
        adminId: userId, //  creator is admin
        members: {
          create: {
            userId,
            role: "ADMIN", //  creator gets ADMIN role in members table
          },
        },
      },
    });
  }

  // ── Update forum name or image (admin only) ───────────────────
  async updateForum(
    forumId: string,
    userId: string,
    data: { name?: string; description?: string; image?: string },
  ) {
    await this.checkIsAdmin(forumId, userId);

    return this.prisma.forum.update({
      where: { id: forumId },
      data,
    });
  }

  // ── Join forum ────────────────────────────────────────────────
  async join(forumId: string, userId: string) {
    const forum = await this.prisma.forum.findUnique({
      where: { id: forumId },
    });

    if (!forum) throw new NotFoundException(`Forum ${forumId} not found`);

    const existing = await this.prisma.forumMember.findUnique({
      where: { forumId_userId: { forumId, userId } },
    });

    if (existing) throw new ForbiddenException("Already a member");

    return this.prisma.forumMember.create({
      data: { forumId, userId, role: "MEMBER" },
    });
  }

  // ── Leave forum ───────────────────────────────────────────────
  async leave(forumId: string, userId: string) {
    const member = await this.prisma.forumMember.findUnique({
      where: { forumId_userId: { forumId, userId } },
    });

    if (!member) throw new NotFoundException("You are not a member");

    //  admin cannot leave — must transfer ownership first
    if (member.role === "ADMIN") {
      throw new ForbiddenException(
        "Admin cannot leave. Transfer ownership first.",
      );
    }

    await this.prisma.forumMember.delete({
      where: { forumId_userId: { forumId, userId } },
    });

    return { message: "You have left the forum" };
  }

  // ── Admin removes a member ────────────────────────────────────
  async removeMember(forumId: string, adminId: string, memberId: string) {
    // 1. verify the person doing the removing is admin
    await this.checkIsAdmin(forumId, adminId);

    // 2. check the member exists
    const member = await this.prisma.forumMember.findUnique({
      where: { forumId_userId: { forumId, userId: memberId } },
    });

    if (!member) throw new NotFoundException("Member not found in this forum");

    // 3. admin cannot remove themselves
    if (memberId === adminId) {
      throw new BadRequestException("Admin cannot remove themselves");
    }

    // 4. remove them
    await this.prisma.forumMember.delete({
      where: { forumId_userId: { forumId, userId: memberId } },
    });

    return { message: "Member removed successfully" };
  }

  // ── Admin adds a member ───────────────────────────────────────
  async addMember(forumId: string, adminId: string, userId: string) {
    // 1. verify the person adding is admin
    await this.checkIsAdmin(forumId, adminId);

    // 2. check if already member
    const existing = await this.prisma.forumMember.findUnique({
      where: { forumId_userId: { forumId, userId } },
    });
    if (existing) throw new BadRequestException("User is already a member");

    // 3. check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException("User not found");

    // 4. add them
    return this.prisma.forumMember.create({
      data: { forumId, userId, role: "MEMBER" },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            isVip: true,
          },
        },
      },
    });
  }

  // ── Mute all members (admin only) ─────────────────────────────
  async muteForum(forumId: string, adminId: string) {
    await this.checkIsAdmin(forumId, adminId);

    return this.prisma.forum.update({
      where: { id: forumId },
      data: { isMuted: true },
    });
  }

  // ── Unmute all members (admin only) ───────────────────────────
  async unmuteForum(forumId: string, adminId: string) {
    await this.checkIsAdmin(forumId, adminId);

    return this.prisma.forum.update({
      where: { id: forumId },
      data: { isMuted: false },
    });
  }

  // ── Get messages ──────────────────────────────────────────────
  async getMessages(forumId: string, take = 50) {
    const forum = await this.prisma.forum.findUnique({
      where: { id: forumId },
    });

    if (!forum) throw new NotFoundException(`Forum ${forumId} not found`);

    return this.prisma.forumMessage.findMany({
      where: { forumId },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            isVip: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take,
    });
  }

  // ── Save message ──────────────────────────────────────────────
  async saveMessage(
    senderId: string,
    data: {
      forumId: string;
      text?: string;
      type?: string;
      mediaUrl?: string;
      emoji?: string;
      sticker?: string;
    },
  ) {
    const forum = await this.prisma.forum.findUnique({
      where: { id: data.forumId },
    });

    if (!forum) throw new NotFoundException(`Forum ${data.forumId} not found`);

    //  check if forum is muted — only admin can send when muted
    if (forum.isMuted) {
      const member = await this.prisma.forumMember.findUnique({
        where: { forumId_userId: { forumId: data.forumId, userId: senderId } },
      });

      if (!member || member.role !== "ADMIN") {
        throw new ForbiddenException(
          "This forum has been muted by the admin. Only the admin can send messages.",
        );
      }
    }

    return this.prisma.forumMessage.create({
      data: {
        text: data.text || '',
        forumId: data.forumId,
        senderId,
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            isVip: true,
          },
        },
      },
    });
  }

  // ── Share forum — returns shareable link ──────────────────────
  async shareForum(forumId: string) {
    const forum = await this.prisma.forum.findUnique({
      where: { id: forumId },
    });

    if (!forum) throw new NotFoundException(`Forum ${forumId} not found`);

    //  returns a shareable invite link
    return {
      link: `${process.env.FRONTEND_URL}/forums/${forumId}/join`,
      forumName: forum.name,
    };
  }

  // ── Delete forum (admin only) ─────────────────────────────────
  async delete(forumId: string, adminId: string) {
    await this.checkIsAdmin(forumId, adminId);

    await this.prisma.forum.delete({ where: { id: forumId } });
    return { message: "Forum deleted successfully" };
  }

  // ── Helper — check if user is admin ──────────────────────────
  private async checkIsAdmin(forumId: string, userId: string) {
    const member = await this.prisma.forumMember.findUnique({
      where: { forumId_userId: { forumId, userId } },
    });

    if (!member) throw new NotFoundException("You are not a member of this forum");

    if (member.role !== "ADMIN") {
      throw new ForbiddenException("Only the forum admin can perform this action");
    }

    return member;
  }
}