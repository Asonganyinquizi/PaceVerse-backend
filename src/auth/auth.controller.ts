// src/auth/auth.controller.ts
import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService }      from './auth.service';
import { SignUpDto }        from './dto/signup.dto';
import { LoginDto }         from './dto/login.dto';
import { RefreshTokenDto }  from './dto/refresh-token.dto';
import { JwtAuthGuard }     from './jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // ── POST /api/v1/auth/signup ──────────────────────────────────────
  @ApiOperation({
    summary: 'Register a new user',
    description:
      'Creates an account for a STUDENT, MENTOR, TUTOR, or INSTRUCTOR. ' +
      'Educator roles (MENTOR, TUTOR, INSTRUCTOR) require field and bio fields.',
  })
  @ApiResponse({ status: 201, description: 'Account created successfully' })
  @ApiResponse({ status: 409, description: 'Email already in use' })
  @ApiResponse({ status: 400, description: 'Validation errors' })
  @Post('signup')
  signup(@Body() dto: SignUpDto) {
    return this.authService.signup(dto);
  }

  // ── POST /api/v1/auth/login ───────────────────────────────────────
  @ApiOperation({
    summary: 'Login with email & password',
    description:
      'Returns an access token (15min), a refresh token (7d), and the full ' +
      'role-aware user profile so the frontend can route to the correct dashboard.',
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid email or password' })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // ── POST /api/v1/auth/refresh ─────────────────────────────────────
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Exchange a valid refresh token for a fresh access + refresh token pair ' +
      '(token rotation). Previous tokens are implicitly invalidated.',
  })
  @ApiResponse({ status: 200, description: 'Tokens refreshed' })
  @ApiResponse({ status: 403, description: 'Refresh token invalid or expired' })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  // ── GET /api/v1/auth/me ───────────────────────────────────────────
  @ApiOperation({
    summary: 'Get authenticated user profile',
    description:
      'Returns the full role-aware profile of the currently authenticated user. ' +
      'Requires a valid Bearer access token.',
  })
  @ApiBearerAuth('JWT-auth')
  @ApiResponse({ status: 200, description: 'User profile returned' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@Req() req: any) {
    return this.authService.getMe(req.user.id);
  }

  // ── POST /api/v1/auth/logout ──────────────────────────────────────
  @ApiOperation({
    summary: 'Logout and revoke session',
    description:
      'Immediately invalidates the current refresh token in Redis. ' +
      'Requires a valid Bearer access token.',
  })
  @ApiBearerAuth('JWT-auth')
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Req() req: any) {
    return this.authService.logout(req.user.id);
  }
}