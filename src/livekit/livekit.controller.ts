// src/livekit/livekit.controller.ts
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { LivekitService } from "./livekit.service";
import { CreateRoomDto, JoinRoomDto } from "./dto/create-room.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@UseGuards(JwtAuthGuard)
@Controller("livekit")
export class LivekitController {
  constructor(private livekitService: LivekitService) {}

  // POST /livekit/rooms — create a new room
  @Post("rooms")
  createRoom(@Request() req: any, @Body() dto: CreateRoomDto) {
    return this.livekitService.createRoom(req.user.id, dto);
  }

  // POST /livekit/rooms/:name/join — join existing room
  @Post("rooms/:name/join")
  joinRoom(
    @Param("name") name: string,
    @Request() req: any,
    @Body() dto: JoinRoomDto,
  ) {
    return this.livekitService.joinRoom(req.user.id, name, dto);
  }

  // POST /livekit/sessions/:sessionId/join — join a live-session room
  // The frontend uses this to get a token for a specific session page
  @Post("sessions/:sessionId/join")
  joinLiveSession(
    @Param("sessionId") sessionId: string,
    @Request() req: any,
    @Body() dto: Partial<JoinRoomDto>,
  ) {
    return this.livekitService.joinLiveSession(req.user.id, sessionId, dto);
  }

  // GET /livekit/rooms — list all active rooms
  @Get("rooms")
  listRooms() {
    return this.livekitService.listRooms();
  }

  // GET /livekit/rooms/:name/participants
  @Get("rooms/:name/participants")
  getParticipants(@Param("name") name: string) {
    return this.livekitService.getParticipants(name);
  }

  // DELETE /livekit/rooms/:name/participants/:identity
  @Delete("rooms/:name/participants/:identity")
  removeParticipant(
    @Param("name") name: string,
    @Param("identity") identity: string,
    @Request() req: any,
  ) {
    return this.livekitService.removeParticipant(req.user.id, name, identity);
  }

  // DELETE /livekit/rooms/:name — end room
  @Delete("rooms/:name")
  endRoom(@Param("name") name: string, @Request() req: any) {
    return this.livekitService.endRoom(req.user.id, name);
  }

  // POST /livekit/forum/:forumId/join — join forum call
  @Post("forum/:forumId/join")
  joinForumCall(
    @Param("forumId") forumId: string,
    @Request() req: any,
  ) {
    return this.livekitService.joinForumCall(req.user.id, forumId);
  }

  // POST /livekit/mentorship/:requestId/join — join mentorship session
  @Post("mentorship/:requestId/join")
  joinMentorshipSession(
    @Param("requestId") requestId: string,
    @Request() req: any,
  ) {
    return this.livekitService.joinMentorshipSession(req.user.id, requestId);
  }
}