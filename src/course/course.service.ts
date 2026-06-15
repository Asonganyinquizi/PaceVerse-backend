import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import type { Cache } from "cache-manager";
import { PrismaService } from "src/prisma.service";
import { CreateCourseDto } from "./dto/create-course.dto";
import { UpdateCourseDto } from "./dto/update-course.dto";
import { BunnyService } from "../bunny/bunny.service";

@Injectable()
export class CoursesService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private bunnyService: BunnyService
  ) {}

  // ── Get all published courses ─────────────────────────────────
  async findAll(category?: string, level?: string) {
    console.log('Finding courses with filters:', { category, level });
    
    const courses = await this.prisma.course.findMany({
      where: {
        // Temporarily remove isPublished filter to see all courses
        // isPublished: true,
        //  filter by category if provided
        ...(category && { category }),
        //  filter by level if provided
        ...(level && { level: level as any }),
      },
      include: {
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            bio: true,
            field: true,
          },
        },
        reviews: {
          select: {
            rating: true,
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    
    console.log('Found courses:', courses.length);
    return courses.map(course => {
      const avg = course.reviews.length > 0
        ? course.reviews.reduce((acc, curr) => acc + curr.rating, 0) / course.reviews.length
        : 0;
      return {
        ...course,
        averageRating: parseFloat(avg.toFixed(1)),
        totalReviews: course.reviews.length,
      };
    });
  }

  // ── Get single course by id ───────────────────────────────────
  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            bio: true,
            field: true,
          },
        },
        reviews: {
          select: {
            rating: true,
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!course) throw new NotFoundException(`Course with id ${id} not found`);

    let signedPdfUrl: string | null = null;
    const courseAny = course as any;
    if (courseAny.pdfUrl) {
      signedPdfUrl = this.bunnyService.getSignedPdfUrl(courseAny.pdfUrl);
    }

    const avg = course.reviews.length > 0
      ? course.reviews.reduce((acc, curr) => acc + curr.rating, 0) / course.reviews.length
      : 0;

    return {
      ...course,
      signedPdfUrl,
      averageRating: parseFloat(avg.toFixed(1)),
      totalReviews: course.reviews.length,
    };
  }

  // ── Get courses by instructor ─────────────────────────────────
  async findByInstructor(instructorId: string) {
    const courses = await this.prisma.course.findMany({
      where: { instructorId },
      include: {
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            bio: true,
            field: true,
          },
        },
        reviews: {
          select: {
            rating: true,
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return courses.map(course => {
      const avg = course.reviews.length > 0
        ? course.reviews.reduce((acc, curr) => acc + curr.rating, 0) / course.reviews.length
        : 0;
      return {
        ...course,
        averageRating: parseFloat(avg.toFixed(1)),
        totalReviews: course.reviews.length,
      };
    });
  }

  // ── Create course (instructor only) ──────────────────────────
  async create(instructorId: string, dto: CreateCourseDto) {
    const course = await this.prisma.course.create({
      data: {
        ...dto,
        instructorId,
      },
    });

    // Invalidate list cache
    await this.cacheManager.del("all_courses");
    return course;
  }

  // ── Update course (instructor only) ──────────────────────────
  async update(courseId: string, instructorId: string, dto: UpdateCourseDto) {
    // 1. check course exists
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException(`Course with id ${courseId} not found`);

    // 2. check the instructor owns this course
    if (course.instructorId !== instructorId) {
      throw new ForbiddenException("You can only update your own courses");
    }

    // 3. update and return
    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { ...dto },
    });

    // Invalidate caches
    await this.cacheManager.del("all_courses");
    await this.cacheManager.del(`/courses/${courseId}`);
    return updated;
  }

  // ── Delete course (instructor only) ──────────────────────────
  async delete(courseId: string, instructorId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException(`Course with id ${courseId} not found`);

    if (course.instructorId !== instructorId) {
      throw new ForbiddenException("You can only delete your own courses");
    }

    await this.prisma.course.delete({ where: { id: courseId } });

    // Invalidate caches
    await this.cacheManager.del("all_courses");
    await this.cacheManager.del(`/courses/${courseId}`);
    return { message: "Course deleted successfully" };
  }

  // ── MODULES ────────────────────────────────────────────────────────
  async getModules(courseId: string, userId: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException("Course not found");

    // Only allow instructor to view all, or enrolled students to view published modules.
    // For now, if instructorId == userId, return all.
    const isOwner = course.instructorId === userId;
    
    const modules = await this.prisma.module.findMany({
      where: { 
        courseId,
        ...(!isOwner && { status: "Published" }) 
      },
      orderBy: { order: "asc" }
    });

    // Provide signed URLs for PDFs
    return modules.map((mod: any) => {
      let signedPdfUrl: string | null = null;
      if (mod.pdfUrl) {
        signedPdfUrl = this.bunnyService.getSignedPdfUrl(mod.pdfUrl);
      }
      return { ...mod, signedPdfUrl };
    });
  }

  async addModule(courseId: string, instructorId: string, dto: any) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException("Course not found");
    if (course.instructorId !== instructorId) throw new ForbiddenException();

    // Get current max order
    const lastModule = await this.prisma.module.findFirst({
      where: { courseId },
      orderBy: { order: "desc" },
    });
    const order = lastModule ? lastModule.order + 1 : 1;

    return this.prisma.module.create({
      data: {
        ...dto,
        order,
        courseId,
      }
    });
  }

  async updateModule(courseId: string, moduleId: string, instructorId: string, dto: any) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.instructorId !== instructorId) throw new ForbiddenException();

    // Special handling for video updates (set the embed URL)
    if (dto.videoId) {
      dto.videoEmbedUrl = this.bunnyService.getVideoEmbedUrl(dto.videoId);
    }

    return this.prisma.module.update({
      where: { id: moduleId },
      data: dto
    });
  }

  // ── Enroll in course ──────────────────────────────────────────
  async enroll(courseId: string, userId: string) {
    // 1. check course exists and is published
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException(`Course with id ${courseId} not found`);
    if (!course.isPublished) throw new NotFoundException("Course is not available");

    // 2. check if already enrolled
    const existing = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    if (existing) throw new ForbiddenException("You are already enrolled in this course");

    // 3. create enrollment
    return this.prisma.enrollment.create({
      data: {
        userId,
        courseId,
        progress: 0,
        completedLessons: 0,
        status: "IN_PROGRESS",
      },
    });
  }

  // ── Get enrollment progress ───────────────────────────────────
  async getProgress(courseId: string, userId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
      include: {
        course: {
          select: {
            title: true,
            lessons: true,
            hours: true,
          },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException("You are not enrolled in this course");
    }

    return enrollment;
  }

  // ── Update enrollment progress ────────────────────────────────
  async updateProgress(
    courseId: string,
    userId: string,
    completedLessons: number,
  ) {
    // 1. check enrollment exists
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
      include: { course: true },
    });

    if (!enrollment) {
      throw new NotFoundException("You are not enrolled in this course");
    }

    // 2. calculate progress percentage
    const totalLessons = enrollment.course.lessons || 1;
    const progress = Math.round((completedLessons / totalLessons) * 100);

    // 3. mark as completed if 100%
    const status = progress >= 100 ? "COMPLETED" : "IN_PROGRESS";

    // 4. Perform atomic update using Transaction
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.enrollment.update({
        where: {
          userId_courseId: { userId, courseId },
        },
        data: {
          completedLessons,
          progress,
          status,
        },
      });

      // 5. If completed — auto issue certificate (within same transaction)
      if (status === "COMPLETED") {
        await tx.certificate.upsert({
          where: {
            userId_courseId: { userId, courseId },
          },
          create: { userId, courseId },
          update: {},
        });

        // 6. Record activity
        await tx.userActivity.create({
          data: {
            userId,
            type: "COMPLETED_LESSON", // Or a new type COMPLETED_COURSE
            courseId,
          },
        });
      }

      return updated;
    });
  }

  // ── Get my enrolled courses ───────────────────────────────────
  async getMyEnrollments(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            _count: {
              select: { enrollments: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Get enrollments for a specific course (instructor only) ──
  async getCourseEnrollments(courseId: string, instructorId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException(`Course with id ${courseId} not found`);

    if (course.instructorId !== instructorId) {
      throw new ForbiddenException("You can only view students for your own courses");
    }

    return this.prisma.enrollment.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });
  }
}