// src/auth/auth.service.ts
import {
  Injectable,
  Inject,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma.service';
import { ConfigService } from '@nestjs/config';
import { SignUpDto, Role } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

// ── Shape of the JWT payload ─────────────────────────────────────────
interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  // role-specific flags encoded directly in the token
  isMentor: boolean;
  isTutor: boolean;
  isInstructor: boolean;
}

// ── Role-specific profile data returned after auth ───────────────────
const ROLE_PROFILE_SELECT = {
  id:           true,
  email:        true,
  firstName:    true,
  lastName:     true,
  avatar:       true,
  role:         true,
  isVip:        true,
  points:       true,
  isMentor:     true,
  isTutor:      true,
  isInstructor: true,
  field:        true,
  bio:          true,
  country:      true,
  city:         true,
  phone:        true,
  createdAt:    true,
};

@Injectable()
export class AuthService {
  constructor(
    private prisma:  PrismaService,
    private jwt:     JwtService,
    private config:  ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // ── SIGNUP ────────────────────────────────────────────────────────
  async signup(dto: SignUpDto) {
    // 1. Prevent duplicate accounts
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    // 2. Enforce strong password hashing (bcrypt cost = 12)
    const hashedPassword = await bcrypt.hash(dto.password, 12);

    // 3. Derive role-specific boolean flags from the chosen role
    const isMentor     = dto.role === Role.MENTOR;
    const isTutor      = dto.role === Role.TUTOR;
    const isInstructor = dto.role === Role.INSTRUCTOR;

    // 4. Handle name vs firstName/lastName logic and capitalization
    let firstName = dto.firstName || '';
    let lastName = dto.lastName || '';

    if (dto.name && !firstName) {
      const parts = dto.name.trim().split(' ');
      firstName = parts[0] || 'User';
      lastName = parts.slice(1).join(' ') || '';
    }
    
    // Fallback if neither was provided
    if (!firstName) firstName = 'User';

    const capitalize = (str: string) => str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';

    // 5. Create the user record
    const user = await this.prisma.user.create({
      data: {
        firstName:    capitalize(firstName.trim()),
        lastName:     capitalize(lastName.trim()),
        email:        dto.email.toLowerCase().trim(),
        password:     hashedPassword,
        role:         dto.role,

        // role-specific flags
        isMentor,
        isTutor,
        isInstructor,

        // profile fields — required for educators, optional for students
        field:        dto.field        ?? null,
        bio:          dto.bio          ?? null,
        country:      dto.country      ?? null,
        city:         dto.city         ?? null,
        phone:        dto.phone        ?? null,
        deviceToken:  dto.deviceToken  ?? null,
      },
      select: ROLE_PROFILE_SELECT,
    });

    // 5. Issue token pair and return enriched profile
    const tokens = await this.issueTokens(user.id, user.email, user.role, {
      isMentor:     user.isMentor,
      isTutor:      user.isTutor,
      isInstructor: user.isInstructor,
    });

    return {
      message: 'Account created successfully',
      ...tokens,
      user: this.buildRoleProfile(user),
    };
  }

  // ── LOGIN ─────────────────────────────────────────────────────────
  async login(dto: LoginDto) {
    // 1. Find by email (case-insensitive)
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    // Use identical error for both "not found" and "wrong password"
    // to prevent user-enumeration attacks
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Verify password
    const passwordMatch = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. Issue token pair
    const tokens = await this.issueTokens(user.id, user.email, user.role, {
      isMentor:     user.isMentor,
      isTutor:      user.isTutor,
      isInstructor: user.isInstructor,
    });

    // 4. Return enriched role-aware profile
    return {
      message: 'Login successful',
      ...tokens,
      user: this.buildRoleProfile(user),
    };
  }

  // ── REFRESH TOKEN ─────────────────────────────────────────────────
  async refreshToken(refreshToken: string) {
    try {
      // 1. Verify the refresh token using the REFRESH secret
      const payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });

      // 2. Confirm user still exists & is active
      const user = await this.prisma.user.findUnique({
        where:  { id: payload.sub },
        select: ROLE_PROFILE_SELECT,
      });

      if (!user) {
        throw new UnauthorizedException('User no longer exists');
      }

      // 3. 🛡️ Redis-based Revocation Check
      // Check if this token matches the one currently stored in Redis
      const storedToken = await this.cacheManager.get(`refresh_token:${user.id}`);
      if (!storedToken || storedToken !== refreshToken) {
        throw new ForbiddenException('This session has been revoked or logged out.');
      }

      // 4. Issue a fresh token pair (token rotation)
      const tokens = await this.issueTokens(user.id, user.email, user.role, {
        isMentor:     user.isMentor,
        isTutor:      user.isTutor,
        isInstructor: user.isInstructor,
      });

      return {
        message: 'Tokens refreshed successfully',
        ...tokens,
        user: this.buildRoleProfile(user),
      };
    } catch (error) {
      if (error instanceof ForbiddenException || error instanceof UnauthorizedException) {
        throw error;
      }
      throw new ForbiddenException('Refresh token is invalid or expired. Please log in again.');
    }
  }

  // ── LOGOUT ────────────────────────────────────────────────────────
  async logout(userId: string) {
    // Revoke the session by deleting the refresh token from Redis
    await this.cacheManager.del(`refresh_token:${userId}`);
    return { message: 'Logged out successfully. Session revoked.' };
  }

  // ── ME (get current user from token) ─────────────────────────────
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where:  { id: userId },
      select: ROLE_PROFILE_SELECT,
    });

    if (!user) throw new UnauthorizedException('User not found');

    return { user: this.buildRoleProfile(user) };
  }

  // ── HELPERS ───────────────────────────────────────────────────────

  /**
   * Issue both an access token (15min) and refresh token (7d).
   * Role flags are embedded in the payload so the frontend
   * can route to the correct dashboard immediately without an
   * extra HTTP round-trip.
   */
  private async issueTokens(
    userId:  string,
    email:   string,
    role:    string,
    flags:   { isMentor: boolean; isTutor: boolean; isInstructor: boolean },
  ) {
    const payload: JwtPayload = {
      sub:          userId,
      email,
      role,
      isMentor:     flags.isMentor,
      isTutor:      flags.isTutor,
      isInstructor: flags.isInstructor,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret:    this.config.get<string>('JWT_SECRET'),
        expiresIn: '5d',   // short-lived access token
      }),
      this.jwt.signAsync(payload, {
        secret:    this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',    // long-lived refresh token
      }),
    ]);

    //  Store the valid refresh token in Redis (Revocation List)
    // Key format: refresh_token:uuid
    // TTL: 7 days in milliseconds
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    await this.cacheManager.set(`refresh_token:${userId}`, refreshToken, SEVEN_DAYS_MS);

    return { accessToken, refreshToken };
  }

  /**
   * Builds a clean, role-aware profile object.
   * Only exposes fields that are relevant to the user's role.
   */
  private buildRoleProfile(user: any) {
    const base = {
      id:        user.id,
      email:     user.email,
      firstName: user.firstName,
      lastName:  user.lastName,
      avatar:    user.avatar   ?? null,
      role:      user.role,
      isVip:     user.isVip,
      points:    user.points,
      country:   user.country  ?? null,
      city:      user.city     ?? null,
      phone:     user.phone    ?? null,
      createdAt: user.createdAt,

      // Always include role flags — frontend uses these to
      // redirect to the correct dashboard (student vs instructor etc.)
      isMentor:     user.isMentor,
      isTutor:      user.isTutor,
      isInstructor: user.isInstructor,
    };

    // Attach educator-specific fields only when applicable
    if (user.isMentor || user.isTutor || user.isInstructor) {
      return {
        ...base,
        field: user.field ?? null,
        bio:   user.bio   ?? null,
      };
    }

    return base;
  }
}