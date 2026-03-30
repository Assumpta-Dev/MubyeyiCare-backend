// src/validators/auth.validator.ts
import { z } from 'zod';

export const registerSchema = z.object({
  phone: z
    .string()
    .regex(/^(\+?250|0)(78|79|72|73)\d{7}$/, 'Invalid Rwandan phone number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a number'),
  email:        z.string().email().optional(),
  preferredLang: z.enum(['KINYARWANDA', 'ENGLISH', 'FRENCH']).optional(),
  role:         z.enum(['MOTHER', 'HEALTH_WORKER', 'ADMIN', 'NGO_PARTNER']).optional(),
});

export const loginSchema = z.object({
  phone:    z.string().min(10),
  password: z.string().min(1, 'Password is required'),
});

export const otpSchema = z.object({
  phone: z.string().min(10),
  otp:   z.string().length(4, 'OTP must be 4 digits'),
});
