import {
  IsEnum,
  IsOptional,
  IsString,
} from "class-validator";

export enum MentorshipStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
}

export class UpdateMentorshipRequestDto {
  @IsEnum(MentorshipStatus)
  @IsOptional()
  status?: MentorshipStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}