import {
  IsString,
  IsOptional,
  IsBoolean,
  IsEnum,
} from "class-validator";
import { PostType } from "./create-post.dto";

export class UpdatePostDto {
  @IsString()
  @IsOptional()
  text?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsString()
  @IsOptional()
  videoUrl?: string;

  @IsString()
  @IsOptional()
  videoDuration?: string;

  @IsEnum(PostType)
  @IsOptional()
  type?: PostType;

  @IsBoolean()
  @IsOptional()
  isPinned?: boolean;
}