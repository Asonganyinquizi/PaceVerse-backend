import { Module } from "@nestjs/common";
import { ScheduledSessionsService } from "./schedule.service";
import { ScheduledSessionsController } from "./schedule.controller";
import { PrismaService } from "../prisma.service";

@Module({
  controllers: [ScheduledSessionsController],
  providers: [ScheduledSessionsService, PrismaService],
  exports: [ScheduledSessionsService],
})
export class ScheduledSessionsModule {}
