import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateSessionDto } from "./dto/create-session.dto";
import { UpdateSessionDto } from "./dto/update-session.dto";

@Injectable()
export class ScheduledSessionsService {
  constructor(private prisma: PrismaService) {}

  // Get all scheduled sessions for the logged-in user (as mentor/tutor)
  async findAll(userId: string) {
    return this.prisma.scheduledSession.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  // Create a new scheduled session for the user
  async create(userId: string, dto: CreateSessionDto) {
    return this.prisma.scheduledSession.create({
      data: {
        userId,
        dateTime: dto.dateTime,
        student: dto.student,
        subject: dto.subject,
        type: dto.type,
        duration: dto.duration,
        status: dto.status || "Confirmed",
      },
    });
  }

  // Update a scheduled session
  async update(userId: string, sessionId: string, dto: UpdateSessionDto) {
    const session = await this.prisma.scheduledSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session with id ${sessionId} not found`);
    }

    if (session.userId !== userId) {
      throw new ForbiddenException("You can only modify your own scheduled sessions");
    }

    return this.prisma.scheduledSession.update({
      where: { id: sessionId },
      data: dto,
    });
  }

  // Delete a scheduled session
  async delete(userId: string, sessionId: string) {
    const session = await this.prisma.scheduledSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session with id ${sessionId} not found`);
    }

    if (session.userId !== userId) {
      throw new ForbiddenException("You can only delete your own scheduled sessions");
    }

    await this.prisma.scheduledSession.delete({
      where: { id: sessionId },
    });

    return { message: "Scheduled session deleted successfully" };
  }
}
