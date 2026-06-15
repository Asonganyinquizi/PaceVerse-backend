import {
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsArray,
  MinLength,
} from "class-validator";

export enum PostType {
  IMAGE = "IMAGE",
  VIDEO = "VIDEO",
  TEXT = "TEXT",
}

export class CreatePostDto {
  @IsString()
  @MinLength(1, { message: "Post text cannot be empty" })
  text: string;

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

  //  tags array e.g. ["Python", "Programming"]
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}