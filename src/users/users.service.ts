import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "src/prisma.service";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // ── Get current logged in user ────────────────────────────────
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        avatar: true,
        isVip: true,
        points: true,
        country: true,
        city: true,
        phone: true,
        address: true,
        state: true,
        createdAt: true,
        bio: true,
        dob: true,
        qualification: true,
        gender: true,
        experience: true,
        languages: true,
        subjects: true,
        prefOnline: true,
        prefOneToOne: true,
        prefGroupSession: true,
        prefHomeTutoring: true,
        availability: true,
        interests: {
          select: {
            field: true,
          },
        },
        // ✅ include enrollment count
        _count: {
          select: {
            courses: true,        // enrolled courses
            certificates: true,   // earned certificates
          },
        },
      },
    });

    if (!user) throw new NotFoundException("User not found");

    return {
      ...user,
      interests: user.interests.map((i) => i.field),
    };
  }

  // ── Get any user by id ────────────────────────────────────────
  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        avatar: true,
        isVip: true,
        points: true,
        country: true,
        city: true,
        createdAt: true,
        _count: {
          select: {
            courses: true,
            certificates: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    return user;
  }

  // ── Update current logged in user ─────────────────────────────
  async updateMe(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException("User not found");

    const { interests, ...userData } = dto;

    const updated = await this.prisma.$transaction(async (tx) => {
      // Update interests if provided
      if (interests !== undefined) {
        await tx.userInterest.deleteMany({
          where: { userId },
        });

        if (interests.length > 0) {
          await tx.userInterest.createMany({
            data: interests.map((field) => ({
              userId,
              field,
            })),
          });
        }
      }

      return tx.user.update({
        where: { id: userId },
        data: userData,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          avatar: true,
          isVip: true,
          points: true,
          country: true,
          city: true,
          phone: true,
          address: true,
          state: true,
          createdAt: true,
          updatedAt: true,
          bio: true,
          dob: true,
          qualification: true,
          gender: true,
          experience: true,
          languages: true,
          subjects: true,
          prefOnline: true,
          prefOneToOne: true,
          prefGroupSession: true,
          prefHomeTutoring: true,
          availability: true,
          interests: {
            select: {
              field: true,
            },
          },
        },
      });
    });

    return {
      ...updated,
      interests: updated.interests.map((i) => i.field),
    };
  }

  // ── Get all users (admin only) ────────────────────────────────
  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        avatar: true,
        isVip: true,
        points: true,
        createdAt: true,
        bio: true,
        interests: {
          select: { field: true }
        },
        _count: {
          select: {
            courses: true,
            certificates: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return users.map(user => ({
      ...user,
      interests: user.interests ? user.interests.map((i) => i.field) : [],
    }));
  }

  // ── Delete user (admin only) ──────────────────────────────────
  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) throw new NotFoundException(`User with id ${id} not found`);

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: `User ${id} deleted successfully` };
  }

  // ── Search Tracking ───────────────────────────────────────────
  async logSearchQuery(userId: string, query: string) {
    if (!query || !query.trim()) return { success: true };
    
    await this.prisma.userActivity.create({
      data: {
        userId,
        type: 'SEARCHED',
        searchQuery: query.trim(),
      }
    });
    return { success: true };
  }

  async getTrendingSearches(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { interests: true }
    });

    const fields = user?.interests.map(i => i.field) || [];

    let rawActivities: { searchQuery: string | null }[] = [];

    if (fields.length > 0) {
      // Find user IDs with similar interests
      const similarUsers = await this.prisma.userInterest.findMany({
        where: { field: { in: fields } },
        select: { userId: true }
      });
      const similarUserIds = similarUsers.map(u => u.userId);

      if (similarUserIds.length > 0) {
        rawActivities = await this.prisma.userActivity.findMany({
          where: {
            type: 'SEARCHED',
            searchQuery: { not: null },
            userId: { in: similarUserIds }
          },
          select: { searchQuery: true }
        });
      }
    }

    if (rawActivities.length === 0) {
      rawActivities = await this.prisma.userActivity.findMany({
        where: { type: 'SEARCHED', searchQuery: { not: null } },
        select: { searchQuery: true }
      });
    }

    // Group in memory
    const counts: Record<string, number> = {};
    for (const act of rawActivities) {
      if (act.searchQuery) {
        counts[act.searchQuery] = (counts[act.searchQuery] || 0) + 1;
      }
    }

    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return sorted.map(([label, count]) => ({
      label,
      views: count > 1000 ? `${(count / 1000).toFixed(1)}K` : count.toString()
    }));
  }
}