// src/forums/dto/create-message.dto.ts
import { IsString, IsUUID, MinLength } from "class-validator";

export class CreateMessageDto {
  @IsString()
  @MinLength(1, { message: "Message cannot be empty" })
  text: string;

  @IsUUID()
  forumId: string;
}