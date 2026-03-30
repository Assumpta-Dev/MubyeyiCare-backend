// src/validators/mother.validator.ts
import { z } from 'zod';

export const createMotherSchema = z.object({
  firstName:      z.string().min(1),
  lastName:       z.string().min(1),
  dateOfBirth:    z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  district:       z.string().min(1),
  sector:         z.string().optional(),
  isAdolescent:   z.boolean().optional(),
  isUnplannedPreg: z.boolean().optional(),
});

export const pregnancySchema = z.object({
  estimatedDueDate:    z.string(),
  lastMenstrualPeriod: z.string().optional(),
  isHighRisk:          z.boolean().optional(),
});

export const ancVisitSchema = z.object({
  pregnancyId:  z.string().uuid(),
  visitNumber:  z.number().min(1).max(10),
  visitDate:    z.string(),
  facilityName: z.string().optional(),
  notes:        z.string().optional(),
});

export const moodSchema = z.object({
  mood:  z.enum(['HAPPY', 'SAD', 'STRESSED', 'ANXIOUS', 'NEUTRAL']),
  notes: z.string().optional(),
});
