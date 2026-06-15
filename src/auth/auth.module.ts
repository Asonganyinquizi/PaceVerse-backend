// src/auth/auth.module.ts
import { Module }                        from '@nestjs/common';
import { JwtModule }                     from '@nestjs/jwt';
import { PassportModule }                from '@nestjs/passport';
import { ConfigModule, ConfigService }   from '@nestjs/config';
import { AuthService }                   from './auth.service';
import { AuthController }                from './auth.controller';
import { JwtStrategy }                   from './jwt.strategy';
import { JwtAuthGuard }                  from './jwt-auth.guard';
import { PrismaService }                 from 'src/prisma.service';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // Access token configuration — short-lived (15 minutes)
    JwtModule.registerAsync({
      imports:    [ConfigModule],
      inject:     [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret:        config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  providers:   [AuthService, JwtStrategy, JwtAuthGuard, PrismaService],
  controllers: [AuthController],
  exports:     [AuthService, JwtModule, JwtStrategy, JwtAuthGuard],
})
export class AuthModule {}