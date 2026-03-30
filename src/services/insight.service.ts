// src/services/insight.service.ts
import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import {
  GenerateInsightDto,
  DashboardStatsResponse,
} from "../types/insight.types";
import { AlertLevel } from "../types/common.types";
import { TrendType } from "@prisma/client";

export class InsightService {
  async generateReport(dto: GenerateInsightDto) {
    // Aggregate anonymized data per district
    const district = dto.regionName;

    let affectedCount = 0;
    let summary = "";
    let alertLevel: AlertLevel = "LOW";

    switch (dto.trendType) {
      case "HIGH_NAUSEA": {
        const logs = await prisma.symptomLog.findMany({
          where: { symptoms: { has: "nausea" } },
          include: { pregnancy: { include: { mother: true } } },
        });
        const filtered = logs.filter(
          (l) => l.pregnancy?.mother?.district === district,
        );
        affectedCount = filtered.length;
        alertLevel =
          affectedCount > 20 ? "HIGH" : affectedCount > 10 ? "MEDIUM" : "LOW";
        summary = `${affectedCount} mothers in ${district} reported high nausea in the last 30 days.`;
        break;
      }
      case "POOR_FEEDING": {
        const logs = await prisma.feedingLog.findMany({
          where: { feedingType: "COMPLEMENTARY" },
          include: { child: { include: { mother: true } } },
        });
        const filtered = logs.filter(
          (l) => l.child?.mother?.district === district,
        );
        affectedCount = filtered.length;
        alertLevel = affectedCount > 15 ? "MEDIUM" : "LOW";
        summary = `${affectedCount} poor feeding incidents reported in ${district}.`;
        break;
      }
      case "MALNUTRITION_RISK": {
        const records = await prisma.growthRecord.findMany({
          where: { OR: [{ isStunted: true }, { isWasted: true }] },
          include: { child: { include: { mother: true } } },
        });
        const filtered = records.filter(
          (r) => r.child?.mother?.district === district,
        );
        affectedCount = filtered.length;
        alertLevel =
          affectedCount > 10
            ? "CRITICAL"
            : affectedCount > 5
              ? "HIGH"
              : "MEDIUM";
        summary = `${affectedCount} children at malnutrition risk detected in ${district}.`;
        break;
      }
      case "MISSED_ANC": {
        const mothers = await prisma.mother.findMany({
          where: { district },
          include: {
            ancVisits: true,
            pregnancies: { where: { isActive: true } },
          },
        });
        const missed = mothers.filter(
          (m) => m.pregnancies.length > 0 && m.ancVisits.length < 4,
        );
        affectedCount = missed.length;
        alertLevel = affectedCount > 15 ? "HIGH" : "MEDIUM";
        summary = `${affectedCount} pregnant mothers in ${district} have fewer than 4 ANC visits.`;
        break;
      }
      case "HIGH_STRESS": {
        const logs = await prisma.moodLog.findMany({
          where: { mood: { in: ["STRESSED", "ANXIOUS"] } },
          include: { mother: true },
        });
        const filtered = logs.filter((l) => l.mother?.district === district);
        affectedCount = filtered.length;
        alertLevel = affectedCount > 20 ? "HIGH" : "MEDIUM";
        summary = `${affectedCount} mothers in ${district} reported stress or anxiety recently.`;
        break;
      }
      default:
        summary = `Trend report for ${district}.`;
    }

    return prisma.insightReport.create({
      data: {
        regionId: dto.regionId,
        regionName: dto.regionName,
        trendType: dto.trendType,
        alertLevel,
        affectedCount,
        summary,
      },
    });
  }

  async getReports(params: { page: number; limit: number; region?: string }) {
    const { page, limit, region } = params;
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      prisma.insightReport.findMany({
        where: region
          ? { regionName: { contains: region, mode: "insensitive" } }
          : {},
        orderBy: { generatedAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.insightReport.count({
        where: region
          ? { regionName: { contains: region, mode: "insensitive" } }
          : {},
      }),
    ]);

    return {
      reports,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getDashboardStats(): Promise<DashboardStatsResponse> {
    const [
      totalMothers,
      activePregnancies,
      alertsThisWeek,
      childrenAtRisk,
      recentReports,
    ] = await Promise.all([
      prisma.mother.count(),
      prisma.pregnancy.count({ where: { isActive: true } }),
      prisma.healthAlert.count({
        where: {
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          isResolved: false,
        },
      }),
      prisma.growthRecord.count({
        where: { OR: [{ isStunted: true }, { isWasted: true }] },
      }),
      prisma.insightReport.findMany({
        orderBy: { generatedAt: "desc" },
        take: 5,
      }),
    ]);

    // Mothers who completed >= 4 ANC visits
    const ancCompleted = await prisma.mother.count({
      where: { ancVisits: { some: { visitNumber: { gte: 4 } } } },
    });

    return {
      totalMothers,
      activePregnancies,
      completedANCVisits: ancCompleted,
      childrenAtRisk,
      alertsThisWeek,
      recentReports: recentReports.map((r) => ({
        id: r.id,
        regionName: r.regionName,
        trendType: r.trendType as TrendType,
        alertLevel: r.alertLevel as AlertLevel,
        affectedCount: r.affectedCount,
        summary: r.summary,
        generatedAt: r.generatedAt.toISOString(),
      })),
    };
  }

  async publishReport(reportId: string) {
    const report = await prisma.insightReport.findUnique({
      where: { id: reportId },
    });
    if (!report) throw new AppError("Report not found", 404);
    return prisma.insightReport.update({
      where: { id: reportId },
      data: { isPublished: true },
    });
  }
}
