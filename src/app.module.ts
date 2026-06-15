// src/app.module.ts
import { Module }           from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { ScheduleModule }   from "@nestjs/schedule";
import { APP_GUARD }        from "@nestjs/core";

import { configValidationSchema } from "./config/config.schema";

// ── Core ──────────────────────────────────────────────────────
import { PrismaModule }     from "../prisma/prisma.module";

// ── Features ──────────────────────────────────────────────────
import { AuthModule }           from "./auth/auth.module";
import { UsersModule }          from "./users/users.module";
import { CoursesModule }        from "./course/course.module";
import { PostsModule }          from "./post/post.module";
import { CommentsModule }       from "./comments/comments.module";
import { MentorshipModule }     from "./mentorship/mentorship.module";
import { TutoringModule }       from "./tutoring/tutoring.module";
import { ForumsModule }         from "./forum/forums.module";
// import { CallsModule }          from "./calls/calls.module";
import { NotificationsModule }  from "./notifications/notifications.module";
import { UploadsModule }        from "./uploads/uploads.module";
import { VideosModule }         from "./videos/videos.module";
import { LivekitModule }        from "./livekit/livekit.module";
import { BadgesModule }         from "./badge/badge.module";
import { ScheduledSessionsModule } from "./schedule/schedule.module";
import { BunnyModule }          from "./bunny/bunny.module";
import { RecommendationsModule } from "./recommendations/recommendations.module";
import { ReviewsModule }        from './reviews/reviews.module';
import { LiveSessionsModule }   from './live-sessions/live-sessions.module';
import { CacheModule }          from "@nestjs/cache-manager";
import { redisStore }           from "cache-manager-redis-yet";

@Module({
  imports: [
    // ── Config ──────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal:         true,
      envFilePath:      ".env",
      validationSchema: configValidationSchema,
    }),

    // ── Redis Caching ────────────────────────────────────────
    CacheModule.registerAsync({
      isGlobal: true,
      imports:  [ConfigModule],
      inject:   [ConfigService],
      useFactory: async (config: ConfigService) => ({
        store: await redisStore({
          socket: {
            host: config.get<string>("REDIS_HOST"),
            port: config.get<number>("REDIS_PORT"),
          },
          ttl: config.get<number>("REDIS_TTL"),
        }),
      }),
    }),

    // ── Rate limiting ────────────────────────────────────────
    ThrottlerModule.forRoot([
      { name: "short",  ttl: 1000,    limit: 10   },
      { name: "medium", ttl: 60000,   limit: 100  },
      { name: "long",   ttl: 3600000, limit: 1000 },
    ]),

    // ── Scheduler (for nightly ML retraining) ────────────────
    ScheduleModule.forRoot(),

    // ── Database ─────────────────────────────────────────────
    PrismaModule,

    // ── Feature modules ──────────────────────────────────────
    AuthModule,
    UsersModule,
    CoursesModule,
    PostsModule,
    CommentsModule,
    MentorshipModule,
    TutoringModule,
    ForumsModule,
    // CallsModule,
    NotificationsModule,
    UploadsModule,
    VideosModule,
    LivekitModule,
    BadgesModule,
    ScheduledSessionsModule,
    BunnyModule,
    ReviewsModule,
    LiveSessionsModule,
    RecommendationsModule,
  ],
  providers: [
    // ✅ rate limiting applied globally
    {
      provide:  APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}