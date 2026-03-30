// src/config/env.ts
import { z } from 'zod';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config({
  path: fs.existsSync('.env') ? '.env' : '.env.example',
});

const envSchema = z.object({
  NODE_ENV:            z.enum(['development', 'production', 'test']).default('development'),
  PORT:                z.string().default('3000'),
  DATABASE_URL:        z.string().min(1, 'DATABASE_URL is required'),

  // JWT
  JWT_ACCESS_SECRET:   z.string().min(32, 'JWT_ACCESS_SECRET must be >= 32 chars'),
  JWT_REFRESH_SECRET:  z.string().min(32, 'JWT_REFRESH_SECRET must be >= 32 chars'),
  JWT_ACCESS_EXPIRES:  z.string().default('15m'),
  JWT_REFRESH_EXPIRES: z.string().default('7d'),

  // MNO (Mobile Network Operators)
  MTN_API_URL:         z.string().url().optional(),
  MTN_API_KEY:         z.string().optional(),
  MTN_COLLECTION_USER: z.string().optional(),
  AIRTEL_API_URL:      z.string().url().optional(),
  AIRTEL_API_KEY:      z.string().optional(),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY:    z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Cry analysis
  HF_TOKEN:              z.string().optional(),
  CRY_ANALYSIS_MODEL_ID: z.string().optional(),
  CRY_ANALYSIS_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),

  // Misc
  CORS_ORIGIN:         z.string().default('*'),
  LOG_LEVEL:           z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  parsed.error.errors.forEach((e) => console.error(`  ${e.path.join('.')}: ${e.message}`));
  process.exit(1);
}

export const env = parsed.data;
