import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateMentorshipRequestDto } from "./dto/create-mentorship-request.dto";
import { UpdateMentorshipRequestDto } from "./dto/update-mentorship-request.dto";
import { NotificationsService } from "../notifications/notifictons.service";

@Injectable()
export class MentorshipService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  // ── Create a mentorship request (student) ─────────────────────
  async createRequest(studentId: string, dto: CreateMentorshipRequestDto) {
    // 1. check if mentorId provided — verify they exist and have right role
    if (dto.mentorId) {
      const mentor = await this.prisma.user.findUnique({
        where: { id: dto.mentorId },
      });

      if (!mentor) {
        throw new NotFoundException(`Mentor with id ${dto.mentorId} not found`);
      }

      if (mentor.role !== "MENTOR" && mentor.role !== "TUTOR") {
        throw new BadRequestException(
          "The selected user is not a mentor or tutor",
        );
      }
    }

    // 2. check student is not requesting themselves
    if (dto.mentorId === studentId) {
      throw new BadRequestException("You cannot request yourself as a mentor");
    }

    // 3. check no duplicate pending request
    if (dto.mentorId) {
      const existing = await this.prisma.mentorshipRequest.findFirst({
        where: {
          studentId,
          mentorId: dto.mentorId,
          status: "PENDING",
        },
      });

      if (existing) {
        throw new BadRequestException(
          "You already have a pending request with this mentor",
        );
      }
    }

    // 4. create the request
    const newRequest = await this.prisma.mentorshipRequest.create({
      data: {
        studentId,
        mentorId: dto.mentorId ?? null,
        field: dto.field,
        topic: dto.topic,
        level: dto.level ?? "BEGINNER",
        sessionType: dto.sessionType ?? "ONLINE",
        sessionDate: dto.sessionDate ? new Date(dto.sessionDate) : null,
        duration: dto.duration ?? null,
        suggestedPrice: dto.suggestedPrice ?? null,
        notes: dto.notes ?? null,
        role: dto.role ?? "MENTOR",
        status: "PENDING",
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
        mentor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    // 5. Determine who to notify
    if (dto.mentorId) {
      // Notify only the specific mentor requested
      await this.notificationsService.sendRecommendationPush(
        dto.mentorId,
        `Direct ${dto.role === "TUTOR" ? "Tutoring" : "Mentorship"} Request!`,
        `${newRequest.student?.firstName} sent you a direct request for help in ${dto.field}: ${dto.topic}`,
        "SYSTEM",
        newRequest.id,
      );
    } else {
      // Find all mentors/tutors matching the requested field and role
      const matchingEducators = await this.prisma.user.findMany({
        where: {
          role: dto.role || { in: ["MENTOR", "TUTOR"] },
          field: dto.field,
          id: { not: studentId }, // don't notify the student themselves if they are a mentor
        },
        select: { id: true },
      });

      // 6. Create notifications for all matching educators
      if (matchingEducators.length > 0) {
        await Promise.all(
          matchingEducators.map((educator) =>
            this.notificationsService.sendRecommendationPush(
              educator.id,
              `New ${dto.role === "TUTOR" ? "Tutoring" : "Mentorship"} Request in your field!`,
              `${newRequest.student?.firstName} is looking for help in ${dto.field}: ${dto.topic}`,
              "SYSTEM",
              newRequest.id,
            )
          )
        );
      }
    }

    // 7. Create notification for the student (sender)
    await this.notificationsService.sendRecommendationPush(
      studentId,
      "Request Sent Successfully",
      `Your request for ${dto.field}: "${dto.topic}" is pending approval. Waiting for a ${dto.role?.toLowerCase() || "mentor"} to respond.`,
      "SYSTEM",
      newRequest.id,
    );

    return newRequest;
  }

  // ── Get all requests sent by student ──────────────────────────
  async getMyRequests(studentId: string) {
    return this.prisma.mentorshipRequest.findMany({
      where: { studentId },
      include: {
        mentor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Get all requests received by mentor ───────────────────────
  async getReceivedRequests(mentorId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: mentorId },
      select: { role: true }
    });

    if (!user) throw new NotFoundException("User not found");

    return this.prisma.mentorshipRequest.findMany({
      where: {
        OR: [
          { mentorId },
          {
            mentorId: null,
            role: user.role as any,
            status: "PENDING"
          }
        ]
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Get single request by id ──────────────────────────────────
  async findOne(requestId: string, userId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        mentor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    //  only the student or mentor involved can view it
    if (request.studentId !== userId && request.mentorId !== userId) {
      if (request.mentorId === null) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (user?.role !== "MENTOR" && user?.role !== "TUTOR") {
          throw new ForbiddenException("You do not have access to this request");
        }
      } else {
        throw new ForbiddenException("You do not have access to this request");
      }
    }

    return request;
  }

  // ── Mentor responds to an open request ───────────────────────
  async respondToRequest(requestId: string, mentorId: string, message?: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
      include: {
        student: { select: { firstName: true, lastName: true } },
      }
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.mentorId) {
      throw new BadRequestException("This request is already assigned to a mentor");
    }

    if (request.status !== "PENDING") {
      throw new BadRequestException("Only pending requests can be responded to");
    }

    const mentor = await this.prisma.user.findUnique({ where: { id: mentorId } });
    if (!mentor || (mentor.role !== "MENTOR" && mentor.role !== "TUTOR")) {
      throw new ForbiddenException("Only mentors or tutors can respond to requests");
    }

    // Check if already responded
    const existing = await this.prisma.mentorshipResponse.findUnique({
      where: {
        requestId_mentorId: {
          requestId,
          mentorId,
        }
      }
    });

    if (existing) {
      throw new BadRequestException("You have already responded to this request");
    }

    const response = await this.prisma.mentorshipResponse.create({
      data: {
        requestId,
        mentorId,
        message,
      }
    });

    // Notify student
    await this.notificationsService.sendRecommendationPush(
      request.studentId,
      "New Mentor Response!",
      `${mentor.firstName} ${mentor.lastName} has responded to your request for ${request.topic}.`,
      "SYSTEM",
      requestId,
    );

    return response;
  }

  // ── Get responses for a request ──────────────────────────────
  async getRequestResponses(requestId: string, userId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    // allow student to see responses
    if (request.studentId !== userId) {
      throw new ForbiddenException("You do not have access to these responses");
    }

    return this.prisma.mentorshipResponse.findMany({
      where: { requestId },
      include: {
        mentor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            field: true,
            city: true,
            country: true,
            isVip: true,
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Accept request (mentor only) ──────────────────────────────
  async acceptRequest(requestId: string, mentorId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    //  only the mentor the request was sent to can accept
    if (request.mentorId !== mentorId) {
      throw new ForbiddenException("You can only accept requests sent to you");
    }

    if (request.status !== "PENDING") {
      throw new BadRequestException(
        `Request is already ${request.status.toLowerCase()}`,
      );
    }

    // Use Transaction to update status
    const updated = await this.prisma.$transaction(async (tx) => {
      return tx.mentorshipRequest.update({
        where: { id: requestId },
        data: { status: "ACCEPTED" },
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          mentor: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      });
    });

    // Notify the student
    await this.notificationsService.sendRecommendationPush(
      request.studentId,
      "Mentorship Accepted!",
      `${updated.mentor?.firstName} ${updated.mentor?.lastName} has accepted your mentorship request.`,
      "MENTOR_RECOMMENDATION",
      requestId,
    );

    return updated;
  }

  // ── Reject request (mentor only) ──────────────────────────────
  async rejectRequest(requestId: string, mentorId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.mentorId !== mentorId) {
      throw new ForbiddenException("You can only reject requests sent to you");
    }

    if (request.status !== "PENDING") {
      throw new BadRequestException(
        `Request is already ${request.status.toLowerCase()}`,
      );
    }

    return this.prisma.mentorshipRequest.update({
      where: { id: requestId },
      data: { status: "REJECTED" },
    });
  }

  // ── Complete request (mentor only) ────────────────────────────
  async completeRequest(requestId: string, mentorId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.mentorId !== mentorId) {
      throw new ForbiddenException("You can only complete requests sent to you");
    }

    if (request.status !== "ACCEPTED") {
      throw new BadRequestException(
        "Only accepted requests can be marked as completed",
      );
    }

    return this.prisma.mentorshipRequest.update({
      where: { id: requestId },
      data: { status: "COMPLETED" },
    });
  }

  // ── Cancel request (student only) ─────────────────────────────
  async cancelRequest(requestId: string, studentId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.studentId !== studentId) {
      throw new ForbiddenException("You can only cancel your own requests");
    }

    if (request.status !== "PENDING") {
      throw new BadRequestException(
        "Only pending requests can be cancelled",
      );
    }

    await this.prisma.mentorshipRequest.delete({
      where: { id: requestId },
    });

    return { message: "Request cancelled successfully" };
  }

  // ── Get all available mentors ─────────────────────────────────
  async getAvailableMentors() {
    return this.prisma.user.findMany({
      where: {
        role: {
          in: ["MENTOR", "TUTOR"],
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        avatar: true,
        role: true,
        isVip: true,
        country: true,
        city: true,
        //  include count of completed sessions
        _count: {
          select: {
            mentorshipsReceived: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}