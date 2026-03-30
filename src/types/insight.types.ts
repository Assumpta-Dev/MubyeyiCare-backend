// src/types/insight.types.ts
import { AlertLevel } from './common.types';

export type TrendType =
  | 'HIGH_NAUSEA'
  | 'POOR_FEEDING'
  | 'LOW_WEIGHT_GAIN'
  | 'HIGH_STRESS'
  | 'MISSED_ANC'
  | 'MALNUTRITION_RISK';

export interface GenerateInsightDto {
  regionId: string;
  regionName: string;
  trendType: TrendType;
}

export interface InsightReportResponse {
  id: string;
  regionName: string;
  trendType: TrendType;
  alertLevel: AlertLevel;
  affectedCount: number;
  summary: string;
  generatedAt: string;
}

export interface DashboardStatsResponse {
  totalMothers: number;
  activePregnancies: number;
  completedANCVisits: number; // who completed 4 visits
  childrenAtRisk: number;     // stunted or wasted
  alertsThisWeek: number;
  recentReports: InsightReportResponse[];
}
