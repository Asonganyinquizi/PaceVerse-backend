// src/uploads/dto/upload-file.dto.ts
import { IsString, IsOptional, IsIn } from "class-validator";

export class UploadFileDto {
  @IsString()
  @IsIn(["image", "video", "audio", "document"])
  type: string;

  @IsString()
  @IsOptional()
  folder?: string; // e.g. "avatars", "courses", "posts", "forums"
}