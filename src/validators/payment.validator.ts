// src/validators/payment.validator.ts
import { z } from 'zod';

export const initiatePaymentSchema = z.object({
  amount: z
    .number()
    .min(50, 'Minimum payment is 50 RWF')
    .max(10000, 'Maximum single payment is 10,000 RWF'),
  gateway: z.enum(['MTN_MOMO', 'AIRTEL_MONEY', 'CARD']),
  featureToUnlock: z.enum([
    'SPECIALIST_CHAT',
    'VIDEO_TUTORIAL',
    'DETAILED_NUTRITION_PLAN',
    'PREMIUM_TIPS',
  ]),
  phone: z
    .string()
    .regex(
      /^(\+?250|0)(78|79|72|73)\d{7}$/,
      'Invalid Rwandan phone number'
    ),
});

export const callbackSchema = z.object({
  externalRef: z.string().min(1),
  status: z.enum(['SUCCESS', 'FAILED']),
  gateway: z.enum(['MTN_MOMO', 'AIRTEL_MONEY', 'CARD']),
  amount: z.number().min(1),
});
