// src/badges/badges.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "src/prisma.service";

@Injectable()
export class BadgesService {
  constructor(private prisma: PrismaService) {}

  // ── Get all badge definitions ─────────────────────────────
  async getAllBadges() {
    return this.prisma.badge.findMany({
      orderBy: [
        { category: "asc" },
        { requirement: "asc" },
      ],
    });
  }

  // ── Get all badges earned by a user ──────────────────────
  async getUserBadges(userId: string) {
    const userBadges = await this.prisma.userBadge.findMany({
      where: { userId },
      include: {
        badge: true,
      },
      orderBy: { earnedAt: "desc" },
    });

    return {
      total: userBadges.length,
      badges: userBadges,
    };
  }

  // ── Get progress toward next badges ──────────────────────
  async getBadgeProgress(userId: string) {
    const [
      followerCount,
      studentCount,
      courseCount,
      enrollmentCount,
      completionCount,
      user,
      ratings,
    ] = await Promise.all([
      this.prisma.follow.count({ where: { followingId: userId } }),
      this.prisma.mentorshipRequest.count({
        where: { mentorId: userId, status: "COMPLETED" },
      }),
      this.prisma.course.count({
        where: { instructorId: userId, isPublished: true },
      }),
      this.prisma.enrollment.count({ where: { userId } }),
      this.prisma.enrollment.count({
        where: { userId, status: "COMPLETED" },
      }),
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { points: true },
      }),
      this.prisma.mentorRating.findMany({
        where: { mentorId: userId },
        select: { rating: true },
      }),
    ]);

    const avgRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;

    return {
      followers: {
        current: followerCount,
        milestones: [100, 500, 1000, 5000, 10000],
        next: this.getNextMilestone(followerCount, [100, 500, 1000, 5000, 10000]),
      },
      studentsmentored: {
        current: studentCount,
        milestones: [10, 50, 100, 500, 1000],
        next: this.getNextMilestone(studentCount, [10, 50, 100, 500, 1000]),
      },
      coursesCreated: {
        current: courseCount,
        milestones: [1, 5, 10, 25, 50],
        next: this.getNextMilestone(courseCount, [1, 5, 10, 25, 50]),
      },
      enrollments: {
        current: enrollmentCount,
        milestones: [1, 5, 10, 25, 50],
        next: this.getNextMilestone(enrollmentCount, [1, 5, 10, 25, 50]),
      },
      completions: {
        current: completionCount,
        milestones: [1, 5, 10, 25, 50],
        next: this.getNextMilestone(completionCount, [1, 5, 10, 25, 50]),
      },
      points: {
        current: user?.points ?? 0,
        milestones: [100, 500, 1000, 5000, 10000],
        next: this.getNextMilestone(user?.points ?? 0, [100, 500, 1000, 5000, 10000]),
      },
      rating: {
        current: Math.round(avgRating * 10) / 10,
        milestones: [4.0, 4.5, 4.8, 5.0],
        next: this.getNextMilestone(
          Math.round(avgRating * 10),
          [40, 45, 48, 50],
        ),
      },
    };
  }

  // ── Check and award all badges for a user ─────────────────
  async checkAndAwardBadges(userId: string) {
    const awarded: string[] = [];

    const results = await Promise.allSettled([
      this.checkFollowerBadges(userId),
      this.checkMentoringBadges(userId),
      this.checkCourseBadges(userId),
      this.checkEnrollmentBadges(userId),
      this.checkCompletionBadges(userId),
      this.checkPointsBadges(userId),
      this.checkRatingBadges(userId),
    ]);

    return {
      message: "Badge check complete",
      checked: results.length,
    };
  }

  // ── Update badge display on profile ───────────────────────
  async updateBadgeDisplay(
    userId: string,
    badgeId: string,
    isDisplayed: boolean,
  ) {
    const userBadge = await this.prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId } },
    });

    if (!userBadge) {
      throw new NotFoundException("You have not earned this badge");
    }

    // Since isDisplayed field doesn't exist in schema, we'll just return the badge
    // You can add this field to your schema later if needed
    return this.prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId } },
      include: { badge: true },
    });
  }

  // ── Award special badge (admin only) ──────────────────────
  async awardSpecialBadge(userId: string, badgeType: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException("User not found");

    return this.awardBadge(userId, badgeType);
  }

  // ── Private — Check follower badges ───────────────────────
  private async checkFollowerBadges(userId: string) {
    const count = await this.prisma.follow.count({
      where: { followingId: userId },
    });

    const badges = [
      { count: 100,   type: "FOLLOWER_BRONZE" },
      { count: 500,   type: "FOLLOWER_SILVER" },
      { count: 1000,  type: "FOLLOWER_GOLD" },
      { count: 5000,  type: "FOLLOWER_PLATINUM" },
      { count: 10000, type: "FOLLOWER_DIAMOND" },
    ];

    for (const b of badges) {
      if (count >= b.count) await this.awardBadge(userId, b.type);
    }
  }

  // ── Private — Check mentoring badges ──────────────────────
  private async checkMentoringBadges(userId: string) {
    const count = await this.prisma.mentorshipRequest.count({
      where: { mentorId: userId, status: "COMPLETED" },
    });

    const badges = [
      { count: 10,   type: "MENTOR_BRONZE" },
      { count: 50,   type: "MENTOR_SILVER" },
      { count: 100,  type: "MENTOR_GOLD" },
      { count: 500,  type: "MENTOR_PLATINUM" },
      { count: 1000, type: "MENTOR_LEGEND" },
    ];

    for (const b of badges) {
      if (count >= b.count) await this.awardBadge(userId, b.type);
    }
  }

  // ── Private — Check course badges ─────────────────────────
  private async checkCourseBadges(userId: string) {
    const count = await this.prisma.course.count({
      where: { instructorId: userId, isPublished: true },
    });

    const badges = [
      { count: 1,  type: "COURSE_CREATOR" },
      { count: 5,  type: "COURSE_BUILDER" },
      { count: 10, type: "COURSE_EXPERT" },
      { count: 25, type: "COURSE_MASTER" },
      { count: 50, type: "COURSE_LEGEND" },
    ];

    for (const b of badges) {
      if (count >= b.count) await this.awardBadge(userId, b.type);
    }
  }

  // ── Private — Check enrollment badges ─────────────────────
  private async checkEnrollmentBadges(userId: string) {
    const count = await this.prisma.enrollment.count({
      where: { userId },
    });

    const badges = [
      { count: 1,  type: "ENROLLED_STARTER" },
      { count: 5,  type: "ENROLLED_EXPLORER" },
      { count: 10, type: "ENROLLED_LEARNER" },
      { count: 25, type: "ENROLLED_SCHOLAR" },
      { count: 50, type: "ENROLLED_MASTER" },
    ];

    for (const b of badges) {
      if (count >= b.count) await this.awardBadge(userId, b.type);
    }
  }

  // ── Private — Check completion badges ─────────────────────
  private async checkCompletionBadges(userId: string) {
    const count = await this.prisma.enrollment.count({
      where: { userId, status: "COMPLETED" },
    });

    const badges = [
      { count: 1,  type: "COMPLETED_FIRST" },
      { count: 5,  type: "COMPLETED_ACHIEVER" },
      { count: 10, type: "COMPLETED_EXPERT" },
      { count: 25, type: "COMPLETED_MASTER" },
      { count: 50, type: "COMPLETED_LEGEND" },
    ];

    for (const b of badges) {
      if (count >= b.count) await this.awardBadge(userId, b.type);
    }
  }

  // ── Private — Check points badges ─────────────────────────
  private async checkPointsBadges(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { points: true },
    });

    if (!user) return;

    const badges = [
      { count: 100,   type: "POINTS_100" },
      { count: 500,   type: "POINTS_500" },
      { count: 1000,  type: "POINTS_1000" },
      { count: 5000,  type: "POINTS_5000" },
      { count: 10000, type: "POINTS_10000" },
    ];

    for (const b of badges) {
      if (user.points >= b.count) await this.awardBadge(userId, b.type);
    }
  }

  // ── Private — Check rating badges ─────────────────────────
  private async checkRatingBadges(userId: string) {
    const ratings = await this.prisma.mentorRating.findMany({
      where: { mentorId: userId },
      select: { rating: true },
    });

    if (ratings.length === 0) return;

    const avg =
      ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    if (avg >= 4.0) await this.awardBadge(userId, "HIGHLY_RATED");
    if (avg >= 4.5) await this.awardBadge(userId, "TOP_RATED");
    if (avg >= 4.8) await this.awardBadge(userId, "ELITE_RATED");
    if (avg === 5.0) await this.awardBadge(userId, "PERFECT_SCORE");
  }

  // ── Private — Award a badge ───────────────────────────────
  private async awardBadge(userId: string, badgeType: string) {
    const badge = await this.prisma.badge.findUnique({
      where: { type: badgeType as any },
    });

    if (!badge) return null;

    // check if already earned — skip if yes
    const existing = await this.prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });

    if (existing) return null;

    // create the user badge
    const userBadge = await this.prisma.userBadge.create({
      data: { userId, badgeId: badge.id },
      include: { badge: true },
    });

    // add XP points to user
    if (badge.xpReward > 0) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { points: { increment: badge.xpReward } },
      });
    }

    console.log(`🏆 Badge awarded: ${badgeType} → user ${userId}`);
    return userBadge;
  }

  // ── Private — Get next milestone ──────────────────────────
  private getNextMilestone(current: number, milestones: number[]) {
    const next = milestones.find((m) => m > current);
    if (!next) return { target: null, remaining: 0, percent: 100 };
    return {
      target: next,
      remaining: next - current,
      percent: Math.round((current / next) * 100),
    };
  }
}