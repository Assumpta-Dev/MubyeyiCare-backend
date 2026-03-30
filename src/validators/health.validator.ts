// src/validators/health.validator.ts
import { z } from 'zod';

export const symptomSchema = z.object({
  pregnancyId: z.string().uuid('Invalid pregnancy ID'),
  symptoms: z
    .array(z.string().min(1))
    .min(1, 'At least one symptom is required'),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  notes: z.string().max(500).optional(),
});

export const mentalHealthTriggerSchema = z.object({
  motherId: z.string().uuid().optional(), // taken from JWT in controller
  trigger: z.enum(['UNPLANNED_PREGNANCY', 'HIGH_STRESS', 'ADOLESCENT_RISK', 'GRIEF']),
  preferredLang: z.enum(['KINYARWANDA', 'ENGLISH', 'FRENCH']).optional(),
});

export const heartRateSchema = z.object({
  motherId: z.string().uuid().optional(),
  bpm: z.number().min(30).max(220, 'BPM value seems invalid'),
  method: z.enum(['CAMERA_FLASH', 'MANUAL']).optional(),
});

export const resolveAlertSchema = z.object({
  alertId: z.string().uuid(),
});
