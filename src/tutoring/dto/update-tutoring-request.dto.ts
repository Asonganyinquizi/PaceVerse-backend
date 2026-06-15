import {
  IsEnum,
  IsOptional,
  IsString,
} from "class-validator";

export enum TutoringStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
}

export class UpdateTutoringRequestDto {
  @IsEnum(TutoringStatus)
  @IsOptional()
  status?: TutoringStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}