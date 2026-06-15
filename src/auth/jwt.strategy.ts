// src/auth/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy }                  from '@nestjs/passport';
import { ExtractJwt, Strategy }              from 'passport-jwt';
import { ConfigService }                     from '@nestjs/config';
import { PrismaService }                     from 'src/prisma.service';

interface JwtPayload {
  sub:          string;
  email:        string;
  role:         string;
  isMentor:     boolean;
  isTutor:      boolean;
  isInstructor: boolean;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      // Extracts JWT from Authorization: Bearer <token> header
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET')!,
    });
  }

  /**
   * Runs after token signature is verified.
   * We do a lightweight DB hit to ensure the user still exists
   * (handles deleted / deactivated accounts).
   * The result is attached to req.user on every protected route.
   */
  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where:  { id: payload.sub },
      select: {
        id:           true,
        email:        true,
        role:         true,
        firstName:    true,
        lastName:     true,
        avatar:       true,
        isVip:        true,
        isMentor:     true,
        isTutor:      true,
        isInstructor: true,
        field:        true,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        'Your account no longer exists. Please sign up again.',
      );
    }

    // Return the user object — this becomes req.user in all controllers
    return user;
  }
}