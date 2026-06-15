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
import { TutoringService } from "./tutoring.service";
import { CreateTutoringRequestDto } from "./dto/create-tutoring-requesty.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@UseGuards(JwtAuthGuard)
@Controller("tutoring")
export class TutoringController {
  constructor(private tutoringService: TutoringService) {}

  // GET /tutoring/tutors — get all available tutors
  @Get("tutors")
  getAvailableTutors() {
    return this.tutoringService.getAvailableTutors();
  }

  // GET /tutoring/my-requests — requests I sent as student
  @Get("my-requests")
  getMyRequests(@Request() req: any) {
    return this.tutoringService.getMyRequests(req.user.id);
  }

  // GET /tutoring/received — requests I received as tutor
  @Get("received")
  getReceivedRequests(@Request() req: any) {
    return this.tutoringService.getReceivedRequests(req.user.id);
  }

  // GET /tutoring/:id — get single request
  @Get(":id")
  findOne(@Param("id") id: string, @Request() req: any) {
    return this.tutoringService.findOne(id, req.user.id);
  }

  // POST /tutoring — create a tutoring request
  @Post()
  createRequest(
    @Request() req: any,
    @Body() dto: CreateTutoringRequestDto,
  ) {
    return this.tutoringService.createRequest(req.user.id, dto);
  }

  // PATCH /tutoring/:id/accept — accept a request
  @Patch(":id/accept")
  acceptRequest(@Param("id") id: string, @Request() req: any) {
    return this.tutoringService.acceptRequest(id, req.user.id);
  }

  // PATCH /tutoring/:id/reject — reject a request
  @Patch(":id/reject")
  rejectRequest(@Param("id") id: string, @Request() req: any) {
    return this.tutoringService.rejectRequest(id, req.user.id);
  }

  // PATCH /tutoring/:id/complete — complete a session
  @Patch(":id/complete")
  completeRequest(@Param("id") id: string, @Request() req: any) {
    return this.tutoringService.completeRequest(id, req.user.id);
  }

  // DELETE /tutoring/:id/cancel — cancel a request
  @Delete(":id/cancel")
  cancelRequest(@Param("id") id: string, @Request() req: any) {
    return this.tutoringService.cancelRequest(id, req.user.id);
  }
}