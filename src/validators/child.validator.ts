// src/validators/child.validator.ts
import { z } from 'zod';

export const addChildSchema = z.object({
  firstName:   z.string().min(1),
  dateOfBirth: z.string(),
  gender:      z.enum(['MALE', 'FEMALE']),
});

export const growthSchema = z.object({
  childId:              z.string().uuid(),
  recordedAt:           z.string().optional(),
  weightKg:             z.number().min(0).max(50).optional(),
  heightCm:             z.number().min(0).max(200).optional(),
  headCircumferenceCm:  z.number().min(0).max(100).optional(),
  muacCm:               z.number().min(0).max(50).optional(),
  notes:                z.string().optional(),
});

export const feedingSchema = z.object({
  childId:        z.string().uuid(),
  feedingType:    z.enum(['BREASTFEED', 'FORMULA', 'COMPLEMENTARY']),
  durationMinutes: z.number().min(0).optional(),
  foodItems:      z.array(z.string()).optional(),
  notes:          z.string().optional(),
});

export const activitySchema = z.object({
  childId:      z.string().uuid(),
  activityType: z.enum(['SLEEP', 'PLAY', 'CRY', 'BATH']),
  durationMins: z.number().min(0).optional(),
  notes:        z.string().optional(),
});

// src/validators/health.validator.ts
export const symptomSchema = z.object({
  pregnancyId: z.string().uuid(),
  symptoms:    z.array(z.string()).min(1),
  severity:    z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  notes:       z.string().optional(),
});

export const paymentSchema = z.object({
  motherId:        z.string().uuid(),
  amount:          z.number().min(1),
  gateway:         z.enum(['MTN_MOMO', 'AIRTEL_MONEY', 'CARD']),
  featureToUnlock: z.string().min(1),
  phone:           z.string().min(10),
});
