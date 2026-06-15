// src/forums/dto/create-forum.dto.ts
import { IsString, IsOptional, MinLength } from "class-validator";

export class CreateForumDto {
  @IsString()
  @MinLength(3, { message: "Forum name must be at least 3 characters" })
  name: string;

  @IsString()
  @IsOptional()
  description?: string;
}