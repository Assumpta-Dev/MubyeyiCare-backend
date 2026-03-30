// src/validators/insight.validator.ts
import { z } from 'zod';

export const generateInsightSchema = z.object({
  regionId: z.string().min(1, 'Region ID is required'),
  regionName: z.string().min(1, 'Region name is required'),
  trendType: z.enum([
    'HIGH_NAUSEA',
    'POOR_FEEDING',
    'LOW_WEIGHT_GAIN',
    'HIGH_STRESS',
    'MISSED_ANC',
    'MALNUTRITION_RISK',
  ]),
});
