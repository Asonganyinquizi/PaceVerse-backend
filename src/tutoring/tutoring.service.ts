import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateTutoringRequestDto } from "./dto/create-tutoring-requesty.dto";

@Injectable()
export class TutoringService {
  constructor(private prisma: PrismaService) {}

  // ── Create a tutoring request (student) ───────────────────────
  async createRequest(studentId: string, dto: CreateTutoringRequestDto) {
    // 1. check if tutorId provided — verify they exist and have right role
    if (dto.tutorId) {
      const tutor = await this.prisma.user.findUnique({
        where: { id: dto.tutorId },
      });

      if (!tutor) {
        throw new NotFoundException(`Tutor with id ${dto.tutorId} not found`);
      }

      //  only TUTOR role can receive tutoring requests
      if (tutor.role !== "TUTOR") {
        throw new BadRequestException("The selected user is not a tutor");
      }
    }

    // 2. check student is not requesting themselves
    if (dto.tutorId === studentId) {
      throw new BadRequestException("You cannot request yourself as a tutor");
    }

    // 3. check no duplicate pending request to same tutor
    if (dto.tutorId) {
      const existing = await this.prisma.mentorshipRequest.findFirst({
        where: {
          studentId,
          mentorId: dto.tutorId,
          status: "PENDING",
          role: "TUTOR",
        },
      });

      if (existing) {
        throw new BadRequestException(
          "You already have a pending request with this tutor",
        );
      }
    }

    // 4. create the request — reuses mentorshipRequest table with role: TUTOR
    return this.prisma.mentorshipRequest.create({
      data: {
        studentId,
        mentorId: dto.tutorId ?? null,
        field: dto.subject,
        topic: dto.topic,
        level: dto.level ?? "BEGINNER",
        sessionType: dto.sessionType ?? "ONLINE",
        sessionDate: dto.sessionDate ? new Date(dto.sessionDate) : null,
        duration: dto.duration ?? null,
        suggestedPrice: dto.suggestedPrice ?? null,
        notes: dto.notes ?? null,
        role: "TUTOR", //  key difference from mentorship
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
            role: true,
          },
        },
      },
    });
  }

  // ── Get all tutoring requests sent by student ─────────────────
  async getMyRequests(studentId: string) {
    return this.prisma.mentorshipRequest.findMany({
      where: {
        studentId,
        role: "TUTOR", //  only tutoring requests
      },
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

  // ── Get all tutoring requests received by tutor ───────────────
  async getReceivedRequests(tutorId: string) {
    return this.prisma.mentorshipRequest.findMany({
      where: {
        mentorId: tutorId,
        role: "TUTOR", //  only tutoring requests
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

    //  only the student or tutor involved can view it
    if (request.studentId !== userId && request.mentorId !== userId) {
      throw new ForbiddenException("You do not have access to this request");
    }

    return request;
  }

  // ── Accept request (tutor only) ───────────────────────────────
  async acceptRequest(requestId: string, tutorId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.mentorId !== tutorId) {
      throw new ForbiddenException("You can only accept requests sent to you");
    }

    if (request.status !== "PENDING") {
      throw new BadRequestException(
        `Request is already ${request.status.toLowerCase()}`,
      );
    }

    return this.prisma.mentorshipRequest.update({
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
      },
    });
  }

  // ── Reject request (tutor only) ───────────────────────────────
  async rejectRequest(requestId: string, tutorId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.mentorId !== tutorId) {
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

  // ── Complete request (tutor only) ─────────────────────────────
  async completeRequest(requestId: string, tutorId: string) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException(`Request with id ${requestId} not found`);
    }

    if (request.mentorId !== tutorId) {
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
      throw new BadRequestException("Only pending requests can be cancelled");
    }

    await this.prisma.mentorshipRequest.delete({
      where: { id: requestId },
    });

    return { message: "Tutoring request cancelled successfully" };
  }

  // ── Get all available tutors ──────────────────────────────────
  async getAvailableTutors() {
    return this.prisma.user.findMany({
      where: {
        role: "TUTOR", //  only TUTOR role — unlike mentorship which includes MENTOR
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