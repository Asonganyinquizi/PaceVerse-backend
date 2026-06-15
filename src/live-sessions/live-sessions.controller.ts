import { Controller, Post, Get, Body, Param, UseGuards, Req, Patch } from '@nestjs/common';
import { LiveSessionsService } from './live-sessions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('live-sessions')
@UseGuards(JwtAuthGuard)
export class LiveSessionsController {
  constructor(private readonly liveSessionsService: LiveSessionsService) {}

  @Post()
  createSession(@Req() req, @Body() data: any) {
    return this.liveSessionsService.createSession(req.user.id, data);
  }

  @Get('my-sessions')
  getMySessions(@Req() req) {
    return this.liveSessionsService.getSessionsByTutor(req.user.id);
  }

  @Get('relevant')
  getRelevantSessions(@Req() req) {
    return this.liveSessionsService.getRelevantSessions(req.user.id);
  }

  @Get('student-dashboard')
  getStudentDashboard(@Req() req) {
    return this.liveSessionsService.getStudentLiveDashboard(req.user.id);
  }

  @Get('active')
  getActiveSessions() {
    return this.liveSessionsService.getActiveSessions();
  }

  @Get(':id')
  getSessionById(@Param('id') id: string) {
    return this.liveSessionsService.getSessionById(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.liveSessionsService.updateSessionStatus(id, status);
  }
}
