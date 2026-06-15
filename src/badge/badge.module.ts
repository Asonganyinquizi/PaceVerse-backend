// src/badges/badges.module.ts
import { Module } from "@nestjs/common";
import { BadgesService } from "./bage.service";
import { BadgesController } from "./badge.controller";

@Module({
  controllers: [BadgesController],
  providers: [BadgesService],
  exports: [BadgesService], // exported so other modules can call checkAndAwardBadges
})
export class BadgesModule {}