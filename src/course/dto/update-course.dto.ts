import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  Min,
} from "class-validator";
import { CourseLevel } from "./create-course.dto";

export class UpdateCourseDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @IsString()
  @IsOptional()
  category?: string;

  @IsEnum(CourseLevel)
  @IsOptional()
  level?: CourseLevel;

  @IsNumber()
  @Min(0)
  @IsOptional()
  lessons?: number;

  @IsString()
  @IsOptional()
  hours?: string;

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}