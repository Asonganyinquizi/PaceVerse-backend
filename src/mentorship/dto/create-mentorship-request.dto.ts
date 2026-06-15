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

export enum MentorshipRole {
  MENTOR = "MENTOR",
  TUTOR = "TUTOR",
}

export enum Level {
  BEGINNER = "BEGINNER",
  INTERMEDIATE = "INTERMEDIATE",
  ADVANCED = "ADVANCED",
}

export class CreateMentorshipRequestDto {
  @IsString()
  @MinLength(2, { message: "Field of study must be at least 2 characters" })
  field: string;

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

  @IsEnum(MentorshipRole)
  @IsOptional()
  role?: MentorshipRole;

  //  optional — student can target a specific mentor
  @IsString()
  @IsOptional()
  mentorId?: string;
}