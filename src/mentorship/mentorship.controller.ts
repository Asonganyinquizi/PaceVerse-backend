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
import { MentorshipService } from "./mentorship.service";
import { CreateMentorshipRequestDto } from "./dto/create-mentorship-request.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@UseGuards(JwtAuthGuard) //  all mentorship routes require login
@Controller("mentorship")
export class MentorshipController {
  constructor(private mentorshipService: MentorshipService) {}

  // GET /mentorship/mentors — get all available mentors
  @Get("mentors")
  getAvailableMentors() {
    return this.mentorshipService.getAvailableMentors();
  }

  // GET /mentorship/my-requests — get requests I sent as student
  @Get("my-requests")
  getMyRequests(@Request() req: any) {
    return this.mentorshipService.getMyRequests(req.user.id);
  }

  // GET /mentorship/received — get requests I received as mentor
  @Get("received")
  getReceivedRequests(@Request() req: any) {
    return this.mentorshipService.getReceivedRequests(req.user.id);
  }

  // GET /mentorship/:id — get single request
  @Get(":id")
  findOne(@Param("id") id: string, @Request() req: any) {
    return this.mentorshipService.findOne(id, req.user.id);
  }

  // POST /mentorship — create a request
  @Post()
  createRequest(
    @Request() req: any,
    @Body() dto: CreateMentorshipRequestDto,
  ) {
    return this.mentorshipService.createRequest(req.user.id, dto);
  }

  // POST /mentorship/:id/respond — mentor responds to an open request
  @Post(":id/respond")
  respondToRequest(
    @Param("id") id: string,
    @Request() req: any,
    @Body("message") message?: string,
  ) {
    return this.mentorshipService.respondToRequest(id, req.user.id, message);
  }

  // GET /mentorship/:id/responses — get all responses for a request
  @Get(":id/responses")
  getResponses(@Param("id") id: string, @Request() req: any) {
    return this.mentorshipService.getRequestResponses(id, req.user.id);
  }

  // PATCH /mentorship/:id/accept — accept a request
  @Patch(":id/accept")
  acceptRequest(@Param("id") id: string, @Request() req: any) {
    return this.mentorshipService.acceptRequest(id, req.user.id);
  }

  // PATCH /mentorship/:id/reject — reject a request
  @Patch(":id/reject")
  rejectRequest(@Param("id") id: string, @Request() req: any) {
    return this.mentorshipService.rejectRequest(id, req.user.id);
  }

  // PATCH /mentorship/:id/complete — complete a request
  @Patch(":id/complete")
  completeRequest(@Param("id") id: string, @Request() req: any) {
    return this.mentorshipService.completeRequest(id, req.user.id);
  }

  // DELETE /mentorship/:id/cancel — cancel a request
  @Delete(":id/cancel")
  cancelRequest(@Param("id") id: string, @Request() req: any) {
    return this.mentorshipService.cancelRequest(id, req.user.id);
  }
}