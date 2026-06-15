// src/main.ts
import { NestFactory, Reflector }  from "@nestjs/core";
import { AppModule }               from "./app.module";
import { ConfigService }           from "@nestjs/config";
import { ValidationPipe }          from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { WinstonModule }           from "nest-winston";
import helmet                      from "helmet";
import * as winston                from "winston";
import { RolesGuard }              from "./guards/roles.guard";
import { HttpExceptionFilter }     from "./filters/http-exception.filter";
import { PrismaExceptionFilter }   from "./filters/prisma-exception.filter";
import * as Sentry                 from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import { NestExpressApplication }  from "@nestjs/platform-express";
import { Catch, ArgumentsHost }    from '@nestjs/common';
import { BaseExceptionFilter }     from '@nestjs/core';

@Catch()
export class SentryFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    Sentry.captureException(exception);
    super.catch(exception, host);
  }
}

async function bootstrap() {
  const sentryDsn = process.env.SENTRY_DSN;
  if (sentryDsn) {
    Sentry.init({
      dsn: sentryDsn,
      integrations: [
        nodeProfilingIntegration(),
      ],
      tracesSampleRate: 1.0, 
      profilesSampleRate: 1.0,
    });
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: WinstonModule.createLogger({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, context }) =>
              `[${timestamp}] ${level} [${context || "App"}]: ${message}`,
            ),
          ),
        }),
        new winston.transports.File({
          filename: "logs/error.log",
          level:    "error",
          format:   winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
        new winston.transports.File({
          filename: "logs/combined.log",
          format:   winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    }),
  });

  // ── Security Headers (Helmet) ─────────────────────────────
  app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: [`'self'`],
        styleSrc: [`'self'`, `'unsafe-inline'`],
        imgSrc: [`'self'`, "data:", "https:", "http:"],
        scriptSrc: [`'self'`, `https:`, `http:`, `'unsafe-inline'`],
      },
    },
  }));

  // ── Cloudflare / Proxy Integration ────────────────────────
  // Ensure the backend reads the real IP from Cloudflare's X-Forwarded-For headers
  app.set('trust proxy', 1);

  const config    = app.get(ConfigService);
  const reflector = app.get(Reflector);
  const port      = config.get<number>("PORT") || 3000;
  const nodeEnv   = config.get<string>("NODE_ENV");

  // ── Global prefix ─────────────────────────────────────────
  app.setGlobalPrefix("api/v1");

  // ── CORS ──────────────────────────────────────────────────
  app.enableCors({
    origin:      config.get<string>("FRONTEND_URL"),
    methods:     ["GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"],
    credentials: true,
  });

  // ── Validation ────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:            true,
      forbidNonWhitelisted: true,
      transform:            true,
      transformOptions:     { enableImplicitConversion: true },
    }),
  );

  // ── Guards ────────────────────────────────────────────────
  app.useGlobalGuards(new RolesGuard(reflector));

  // ── Exception filters ─────────────────────────────────────
  app.useGlobalFilters(
    new SentryFilter(app.getHttpAdapter()),
    new HttpExceptionFilter(),
    new PrismaExceptionFilter(),
  );

  // ── Swagger (only in development) ─────────────────────────
  if (nodeEnv !== "production") {
    const swaggerConfig = new DocumentBuilder()
      .setTitle("ParseVerse API")
      .setDescription("ParseVerse learning platform REST API")
      .setVersion("1.0")
      .addBearerAuth(
        { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        "JWT-auth",
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup("api/docs", app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  await app.listen(port);

  console.log(`\n ParseVerse API`);
  console.log(`   Server:  http://localhost:${port}/api/v1`);
  console.log(`   Docs:    http://localhost:${port}/api/docs`);
  console.log(`   Env:     ${nodeEnv}\n`);
}
bootstrap();