// src/services/health.service.ts
import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import { RuleEngine } from "../utils/rule-engine";
import { ChildAgeGroup, PregnancyStage } from "@prisma/client";
import {
  LogSymptomDto,
  MentalHealthTriggerDto,
  HeartRateDto,
} from "../types/health.types";

export class HealthService {
  // ── Symptom Logging ─────────────────────────────────────
  async logSymptom(dto: LogSymptomDto) {
    const pregnancy = await prisma.pregnancy.findUnique({
      where: { id: dto.pregnancyId },
    });
    if (!pregnancy) throw new AppError("Pregnancy record not found", 404);

    const ruleResult = RuleEngine.evaluate({
      symptoms: dto.symptoms,
      pregnancyStage: pregnancy.currentStage,
    });

    const symptomLog = await prisma.symptomLog.create({
      data: {
        pregnancyId: dto.pregnancyId,
        symptoms: dto.symptoms,
        severity: ruleResult.alertLevel,
        notes: dto.notes,
      },
    });

    // Auto-create health alert if needed
    if (ruleResult.alertLevel !== "LOW") {
      await prisma.healthAlert.create({
        data: {
          pregnancyId: dto.pregnancyId,
          symptomLogId: symptomLog.id,
          alertLevel: ruleResult.alertLevel,
          message: ruleResult.message,
        },
      });
    }

    return { symptomLog, ruleResult };
  }

  async getAlerts(userId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Profile not found", 404);

    const pregnancyIds = (
      await prisma.pregnancy.findMany({
        where: { motherId: mother.id },
        select: { id: true },
      })
    ).map((p) => p.id);

    const childIds = (
      await prisma.child.findMany({
        where: { motherId: mother.id },
        select: { id: true },
      })
    ).map((c) => c.id);

    const alerts = await prisma.healthAlert.findMany({
      where: {
        OR: [
          { pregnancyId: { in: pregnancyIds } },
          { childId: { in: childIds } },
        ],
        isResolved: false,
      },
      orderBy: { createdAt: "desc" },
    });

    return alerts;
  }

  async resolveAlert(alertId: string) {
    const alert = await prisma.healthAlert.findUnique({
      where: { id: alertId },
    });
    if (!alert) throw new AppError("Alert not found", 404);
    return prisma.healthAlert.update({
      where: { id: alertId },
      data: { isResolved: true, resolvedAt: new Date() },
    });
  }

  // ── Mental Health ──────────────────────────────────────
  async triggerMentalHealthSession(dto: MentalHealthTriggerDto) {
    const mother = await prisma.mother.findUnique({
      where: { userId: dto.motherId },
    });
    if (!mother) throw new AppError("Mother profile not found", 404);

    const lang = dto.preferredLang ?? "KINYARWANDA";

    const content = this.getMentalHealthContent(dto.trigger, lang);

    return prisma.mentalHealthSession.create({
      data: {
        motherId: mother.id,
        trigger: dto.trigger,
        exerciseType: content.exerciseType,
        contentKin: content.kin,
        contentEn: content.en,
      },
    });
  }

  async getMentalHealthHistory(userId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Profile not found", 404);
    return prisma.mentalHealthSession.findMany({
      where: { motherId: mother.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
  }

  private getMentalHealthContent(trigger: string, _lang: string) {
    const content: Record<
      string,
      { exerciseType: string; kin: string; en: string }
    > = {
      UNPLANNED_PREGNANCY: {
        exerciseType: "BREATHING",
        kin: "Humurira. Wagiriwe impano nziza. Tugufi gusabira ubufasha.",
        en: "Take a deep breath. You are not alone. We are here to support you.",
      },
      HIGH_STRESS: {
        exerciseType: "BREATHING",
        kin: "Shira mu mutima: Winjira umwuka buhoro, umusohore buhoro. Uzabasha.",
        en: "Breathe in slowly for 4 counts, hold for 4, out for 4. You are strong.",
      },
      ADOLESCENT_RISK: {
        exerciseType: "AFFIRMATION",
        kin: "Uri intwari. Tuzaguha ubufasha bwose ukeneye.",
        en: "You are brave. We will walk this journey with you.",
      },
      GRIEF: {
        exerciseType: "AFFIRMATION",
        kin: "Umujinya wawe ni normal. Turikuwe nawe.",
        en: "Your feelings are valid. We are with you.",
      },
    };
    return content[trigger] ?? content["HIGH_STRESS"];
  }

  // ── Nutrition Tips ─────────────────────────────────────
  async getNutritionTips(ageGroup?: string, stage?: string, lang?: string) {
    const tips = await prisma.nutritionTip.findMany({
      where: {
        isActive: true,
        ...(ageGroup ? { ageGroup: ageGroup as ChildAgeGroup } : {}),
        ...(stage ? { stage: stage as PregnancyStage } : {}),
      },
      take: 10,
    });

    return tips.map((t) => ({
      id: t.id,
      title:
        lang === "FRENCH"
          ? t.titleFr
          : lang === "KINYARWANDA"
            ? t.titleKin
            : t.titleEn,
      content:
        lang === "FRENCH"
          ? t.contentFr
          : lang === "KINYARWANDA"
            ? t.contentKin
            : t.contentEn,
      ageGroup: t.ageGroup,
      stage: t.stage,
    }));
  }

  // ── Health Tips (Free Tier) ────────────────────────────
  async getHealthTips(weekNumber?: number, ageGroup?: string) {
    return prisma.healthTip.findMany({
      where: {
        isPremium: false,
        ...(weekNumber ? { weekNumber } : {}),
        ...(ageGroup ? { ageGroup: ageGroup as ChildAgeGroup } : {}),
      },
      take: 5,
    });
  }

  // ── Heart Rate ─────────────────────────────────────────
  async recordHeartRate(dto: HeartRateDto) {
    const mother = await prisma.mother.findUnique({
      where: { userId: dto.motherId },
    });
    if (!mother) throw new AppError("Mother profile not found", 404);

    const isAnomaly = dto.bpm < 60 || dto.bpm > 100;

    const record = await prisma.heartRateRecord.create({
      data: {
        motherId: mother.id,
        bpm: dto.bpm,
        method: dto.method ?? "CAMERA_FLASH",
        isAnomaly,
      },
    });

    if (isAnomaly) {
      // Notify user via notification
      const user = await prisma.user.findUnique({ where: { id: dto.motherId } });
      if (user) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: "Heart Rate Alert",
            body: `Your heart rate of ${dto.bpm} BPM is outside normal range. Please consult a health worker.`,
            type: "ALERT",
          },
        });
      }
    }

    return record;
  }
}
