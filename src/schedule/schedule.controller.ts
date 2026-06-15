import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { ScheduledSessionsService } from "./schedule.service";
import { CreateSessionDto } from "./dto/create-session.dto";
import { UpdateSessionDto } from "./dto/update-session.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@UseGuards(JwtAuthGuard)
@Controller("schedule")
export class ScheduledSessionsController {
  constructor(private scheduleService: ScheduledSessionsService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.scheduleService.findAll(req.user.id);
  }

  @Post()
  create(@Request() req: any, @Body() dto: CreateSessionDto) {
    return this.scheduleService.create(req.user.id, dto);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Request() req: any,
    @Body() dto: UpdateSessionDto,
  ) {
    return this.scheduleService.update(req.user.id, id, dto);
  }

  @Delete(":id")
  delete(@Param("id") id: string, @Request() req: any) {
    return this.scheduleService.delete(req.user.id, id);
  }
}
