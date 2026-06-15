// src/config/config.schema.ts
import * as Joi from "joi";

export const configValidationSchema = Joi.object({
  DATABASE_URL:              Joi.string().required(),
  JWT_SECRET:                Joi.string().required(),
  JWT_REFRESH_SECRET:        Joi.string().required(),
  JWT_EXPIRES_IN:            Joi.string().default("7d"),
  PORT:                      Joi.number().default(3000),
  NODE_ENV:                  Joi.string().valid("development", "production", "test").default("development"),
  FRONTEND_URL:              Joi.string().default("http://localhost:3000"),
  ML_SERVICE_URL:            Joi.string().default("http://localhost:8000"),
  SENTRY_DSN:                Joi.string().optional(),

  //  R2 (Deprecated - using Bunny)
  CLOUDFLARE_ACCOUNT_ID:     Joi.string().optional(),
  CLOUDFLARE_R2_ACCESS_KEY:  Joi.string().optional(),
  CLOUDFLARE_R2_SECRET_KEY:  Joi.string().optional(),
  CLOUDFLARE_R2_BUCKET_NAME: Joi.string().optional(),
  CLOUDFLARE_R2_PUBLIC_URL:  Joi.string().optional(),

  //  Cloudflare Stream (Step 10b)
  CLOUDFLARE_STREAM_TOKEN:       Joi.string().optional(),
  CLOUDFLARE_STREAM_SIGNING_KEY: Joi.string().optional(),

  //  LiveKit (Step 10c)
  LIVEKIT_API_KEY:    Joi.string().optional(),
  LIVEKIT_API_SECRET: Joi.string().optional(),
  LIVEKIT_URL:        Joi.string().optional(),

  //  Firebase (notifications)
  FIREBASE_PROJECT_ID:    Joi.string().optional(),
  FIREBASE_CLIENT_EMAIL:  Joi.string().optional(),
  FIREBASE_PRIVATE_KEY:   Joi.string().optional(),

  // ✅ Bunny Storage
  BUNNY_STORAGE_API_KEY:    Joi.string().required(),
  BUNNY_STORAGE_ZONE_NAME:  Joi.string().required(),
  BUNNY_STORAGE_REGION:     Joi.string().default("de"),
  BUNNY_CDN_URL:            Joi.string().required(),

  // ✅ Bunny Stream
  BUNNY_STREAM_API_KEY:     Joi.string().required(),
  BUNNY_STREAM_LIBRARY_ID:  Joi.string().required(),
  BUNNY_STREAM_SECURITY_KEY: Joi.string().required(),
  BUNNY_STREAM_CDN_URL:     Joi.string().default("https://iframe.mediadelivery.net"),
  
  // ✅ Redis
  REDIS_HOST:               Joi.string().default("localhost"),
  REDIS_PORT:               Joi.number().default(6379),
  REDIS_TTL:                Joi.number().default(3600),
});