import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  MinLength,
  Min,
} from "class-validator";

export enum CourseLevel {
  BEGINNER = "BEGINNER",
  INTERMEDIATE = "INTERMEDIATE",
  ADVANCED = "ADVANCED",
}

export class CreateCourseDto {
  @IsString()
  @MinLength(3, { message: "Title must be at least 3 characters" })
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsNumber()
  @Min(0, { message: "Price cannot be negative" })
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