// src/livekit/dto/create-room.dto.ts
import {
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsNumber,
  Min,
  Max,
} from "class-validator";

export enum RoomType {
  FORUM_CALL   = "FORUM_CALL",   // group call in a forum
  MENTORSHIP   = "MENTORSHIP",   // one-on-one mentorship session
  TUTORING     = "TUTORING",     // one-on-one tutoring session
  WEBINAR      = "WEBINAR",      // instructor teaching many students
}

export class CreateRoomDto {
  @IsString()
  roomName: string;

  @IsEnum(RoomType)
  type: RoomType;

  @IsString()
  @IsOptional()
  forumId?: string;

  @IsString()
  @IsOptional()
  mentorshipRequestId?: string;

  @IsBoolean()
  @IsOptional()
  enableVideo?: boolean;

  @IsBoolean()
  @IsOptional()
  enableAudio?: boolean;

  @IsBoolean()
  @IsOptional()
  enableScreenShare?: boolean;

  @IsNumber()
  @Min(2)
  @Max(500)
  @IsOptional()
  maxParticipants?: number;
}

export class JoinRoomDto {
  @IsString()
  roomName: string;

  @IsBoolean()
  @IsOptional()
  enableVideo?: boolean;

  @IsBoolean()
  @IsOptional()
  enableAudio?: boolean;
}