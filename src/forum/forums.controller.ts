import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ForbiddenException,
} from "@nestjs/common";
import { ForumsService } from "./forums.service";
import { CreateForumDto } from "./dto/create-forum.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("forums")
export class ForumsController {
  constructor(private forumsService: ForumsService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Request() req: any) { return this.forumsService.findAll(req.user.id); }

  @Get(":id")
  findOne(@Param("id") id: string) { return this.forumsService.findOne(id); }

  @UseGuards(JwtAuthGuard)
  @Get(":id/messages")
  getMessages(@Param("id") id: string, @Query("take") take?: string) {
    return this.forumsService.getMessages(id, take ? parseInt(take) : 50);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req: any, @Body() dto: CreateForumDto) {
    const role = req.user.role as string;
    if (role !== "TUTOR" && role !== "MENTOR") {
      throw new ForbiddenException("Only tutors and mentors can create groups.");
    }
    return this.forumsService.create(req.user.id, dto);
  }

  //  update forum name / image / description
  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  updateForum(
    @Param("id") id: string,
    @Request() req: any,
    @Body() body: { name?: string; description?: string; image?: string },
  ) {
    return this.forumsService.updateForum(id, req.user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":id/join")
  join(@Param("id") id: string, @Request() req: any) {
    return this.forumsService.join(id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id/leave")
  leave(@Param("id") id: string, @Request() req: any) {
    return this.forumsService.leave(id, req.user.id);
  }

  // ✅ admin removes a member
  @UseGuards(JwtAuthGuard)
  @Delete(":id/members/:memberId")
  removeMember(
    @Param("id") id: string,
    @Param("memberId") memberId: string,
    @Request() req: any,
  ) {
    return this.forumsService.removeMember(id, req.user.id, memberId);
  }

  // ✅ admin adds a member
  @UseGuards(JwtAuthGuard)
  @Post(":id/members")
  addMember(
    @Param("id") id: string,
    @Body("userId") userId: string,
    @Request() req: any,
  ) {
    return this.forumsService.addMember(id, req.user.id, userId);
  }

  //  admin mutes forum
  @UseGuards(JwtAuthGuard)
  @Patch(":id/mute")
  muteForum(@Param("id") id: string, @Request() req: any) {
    return this.forumsService.muteForum(id, req.user.id);
  }

  //  admin unmutes forum
  @UseGuards(JwtAuthGuard)
  @Patch(":id/unmute")
  unmuteForum(@Param("id") id: string, @Request() req: any) {
    return this.forumsService.unmuteForum(id, req.user.id);
  }

  //  get shareable link
  @UseGuards(JwtAuthGuard)
  @Get(":id/share")
  shareForum(@Param("id") id: string) {
    return this.forumsService.shareForum(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Param("id") id: string, @Request() req: any) {
    return this.forumsService.delete(id, req.user.id);
  }
}