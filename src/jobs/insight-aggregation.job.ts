// src/jobs/insight-aggregation.job.ts
// Runs weekly - auto-generates district-level insight reports
import { prisma } from '../config/prisma';
import { InsightService } from '../services/insight.service';
import { logger } from '../config/logger';
import { TrendType } from '../types/insight.types';

const insightService = new InsightService();

export async function runInsightAggregationJob() {
  logger.info('[JOB] Running Insight Aggregation job...');

  // Get all distinct districts from mothers
  const districts = await prisma.mother.findMany({
    select: { district: true },
    distinct: ['district'],
  });

  const trendTypes: TrendType[] = [
    'HIGH_NAUSEA',
    'POOR_FEEDING',
    'MALNUTRITION_RISK',
    'MISSED_ANC',
    'HIGH_STRESS',
  ];

  let generated = 0;

  for (const { district } of districts) {
    for (const trendType of trendTypes) {
      try {
        await insightService.generateReport({
          regionId:   district.toLowerCase().replace(/\s+/g, '_'),
          regionName: district,
          trendType,
        });
        generated++;
      } catch (err) {
        logger.warn(`[JOB] Failed to generate ${trendType} report for ${district}`, err);
      }
    }
  }

  logger.info(`[JOB] Insight Aggregation: generated ${generated} reports.`);
}
