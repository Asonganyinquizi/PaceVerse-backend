// src/badges/badges.controller.ts
import {
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
} from "@nestjs/common";
import { BadgesService } from "./bage.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { UpdateBadgeDisplayDto, AwardSpecialBadgeDto } from "./dto/award-badge.dto";

@UseGuards(JwtAuthGuard)
@Controller("badges")
export class BadgesController {
  constructor(private badgesService: BadgesService) {}

  // GET /badges — get all badge definitions
  // shows every possible badge on the platform
  @Get()
  getAllBadges() {
    return this.badgesService.getAllBadges();
  }

  // GET /badges/my — get my earned badges
  @Get("my")
  getMyBadges(@Request() req: any) {
    return this.badgesService.getUserBadges(req.user.id);
  }

  // GET /badges/my/progress — see progress towards next badges
  @Get("my/progress")
  getMyProgress(@Request() req: any) {
    return this.badgesService.getBadgeProgress(req.user.id);
  }

  // GET /badges/user/:id — get badges of any user (for profile page)
  @Get("user/:id")
  getUserBadges(@Param("id") id: string) {
    return this.badgesService.getUserBadges(id);
  }

  // GET /badges/user/:id/progress — get progress of any user
  @Get("user/:id/progress")
  getUserProgress(@Param("id") id: string) {
    return this.badgesService.getBadgeProgress(id);
  }

  // PATCH /badges/:badgeId/display — show or hide a badge on profile
  @Patch(":badgeId/display")
  updateBadgeDisplay(
    @Param("badgeId") badgeId: string,
    @Request() req: any,
    @Body() dto: UpdateBadgeDisplayDto,
  ) {
    return this.badgesService.updateBadgeDisplay(
      req.user.id,
      badgeId,
      dto.isDisplayed,
    );
  }

  // POST /badges/check — manually trigger badge check for current user
  // called after any significant action
  @Post("check")
  checkMyBadges(@Request() req: any) {
    return this.badgesService.checkAndAwardBadges(req.user.id);
  }

  // POST /badges/award-special — admin only — award special badges
  // e.g. VERIFIED_EXPERT, EARLY_ADOPTER
  @Post("award-special")
  awardSpecialBadge(@Body() dto: AwardSpecialBadgeDto) {
    return this.badgesService.awardSpecialBadge(dto.userId, dto.badgeType);
  }
}