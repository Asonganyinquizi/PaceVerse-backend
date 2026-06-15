import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDateString,
  MinLength,
  Min,
} from "class-validator";

export enum SessionType {
  ONLINE = "ONLINE",
  PHYSICAL = "PHYSICAL",
  HYBRID = "HYBRID",
}

export enum Level {
  BEGINNER = "BEGINNER",
  INTERMEDIATE = "INTERMEDIATE",
  ADVANCED = "ADVANCED",
}

export class CreateTutoringRequestDto {
  @IsString()
  @MinLength(2, { message: "Subject must be at least 2 characters" })
  subject: string;

  @IsString()
  @MinLength(2, { message: "Topic must be at least 2 characters" })
  topic: string;

  @IsEnum(Level)
  @IsOptional()
  level?: Level;

  @IsEnum(SessionType)
  @IsOptional()
  sessionType?: SessionType;

  @IsDateString()
  @IsOptional()
  sessionDate?: string;

  @IsString()
  @IsOptional()
  duration?: string;

  @IsNumber()
  @Min(0, { message: "Suggested price cannot be negative" })
  @IsOptional()
  suggestedPrice?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  //  optional — student can target a specific tutor
  @IsString()
  @IsOptional()
  tutorId?: string;
}