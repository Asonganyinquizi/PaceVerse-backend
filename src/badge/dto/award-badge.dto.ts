// src/badges/dto/award-badge.dto.ts
import { IsString, IsBoolean, IsOptional } from "class-validator";

export class UpdateBadgeDisplayDto {
  @IsBoolean()
  isDisplayed: boolean;
}

export class AwardSpecialBadgeDto {
  @IsString()
  userId: string;

  @IsString()
  badgeType: string;
}