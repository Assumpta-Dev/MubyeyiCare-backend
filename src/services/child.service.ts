// src/services/child.service.ts
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { AppError } from "../utils/errors";
import { uploadAudioBuffer } from "../utils/cloudinary.helper";
import { CryInferenceService } from "./cry-inference.service";
import { ChildAgeGroup } from "@prisma/client";
import {
  CreateChildDto,
  RecordGrowthDto,
  LogFeedingDto,
  LogActivityDto,
  SubmitCryAnalysisDto,
  GrowthSummaryResponse,
} from "../types/child.types";

export class ChildService {
  private cryInferenceService = new CryInferenceService();

  private computeAgeGroup(dateOfBirth: Date): ChildAgeGroup {
    const months = Math.floor(
      (Date.now() - dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30),
    );
    if (months < 1) return "NEWBORN";
    if (months < 6) return "INFANT";
    if (months < 12) return "EARLY_INFANT";
    if (months < 36) return "TODDLER";
    return "PRESCHOOL";
  }

  private computeStunting(
    heightCm: number | undefined,
    ageMonths: number,
  ): boolean | undefined {
    if (!heightCm) return undefined;
    // Simplified WHO thresholds
    const expected = 50 + ageMonths * 1.5;
    return heightCm < expected * 0.9;
  }

  private computeWasting(
    weightKg: number | undefined,
    heightCm: number | undefined,
  ): boolean | undefined {
    if (!weightKg || !heightCm) return undefined;
    const bmi = weightKg / Math.pow(heightCm / 100, 2);
    return bmi < 14;
  }

  async addChild(userId: string, dto: CreateChildDto) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Mother profile not found", 404);

    const dob = new Date(dto.dateOfBirth);
    const ageGroup = this.computeAgeGroup(dob);

    return prisma.child.create({
      data: {
        motherId: mother.id,
        firstName: dto.firstName,
        dateOfBirth: dob,
        gender: dto.gender,
        ageGroup,
      },
    });
  }

  async getChildren(userId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Mother profile not found", 404);
    return prisma.child.findMany({
      where: { motherId: mother.id },
      include: { growthRecords: { orderBy: { recordedAt: "desc" }, take: 1 } },
    });
  }

  async getChild(childId: string, userId: string) {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Mother profile not found", 404);

    // Fetch the child first, then load related collections separately.
    // This avoids one large relation query being the only point of failure.
    const child = await prisma.child.findFirst({
      where: { id: childId, motherId: mother.id },
    });
    if (!child) throw new AppError("Child not found", 404);

    const [growthRecords, feedingLogs, activityLogs, healthAlerts] =
      await Promise.all([
        prisma.growthRecord.findMany({
          where: { childId: child.id },
          orderBy: { recordedAt: "desc" },
          take: 5,
        }),
        prisma.feedingLog.findMany({
          where: { childId: child.id },
          orderBy: { loggedAt: "desc" },
          take: 10,
        }),
        prisma.activityLog.findMany({
          where: { childId: child.id },
          orderBy: { loggedAt: "desc" },
          take: 10,
        }),
        prisma.healthAlert.findMany({
          where: { childId: child.id, isResolved: false },
          orderBy: { createdAt: "desc" },
        }),
      ]);

    return {
      ...child,
      growthRecords,
      feedingLogs,
      activityLogs,
      healthAlerts,
    };
  }

  async recordGrowth(dto: RecordGrowthDto) {
    const child = await prisma.child.findUnique({ where: { id: dto.childId } });
    if (!child) throw new AppError("Child not found", 404);

    const ageMonths = Math.floor(
      (Date.now() - child.dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30),
    );
    const isStunted = this.computeStunting(dto.heightCm, ageMonths);
    const isWasted = this.computeWasting(dto.weightKg, dto.heightCm);

    const record = await prisma.growthRecord.create({
      data: {
        childId: dto.childId,
        recordedAt: dto.recordedAt ? new Date(dto.recordedAt) : new Date(),
        weightKg: dto.weightKg,
        heightCm: dto.heightCm,
        headCircumferenceCm: dto.headCircumferenceCm,
        muacCm: dto.muacCm,
        isStunted,
        isWasted,
        notes: dto.notes,
      },
    });

    // Trigger alert if malnutrition detected
    if (isStunted || isWasted) {
      await prisma.healthAlert.create({
        data: {
          childId: dto.childId,
          alertLevel: "HIGH",
          message: isStunted
            ? `${child.firstName} may be stunted. Please consult a health worker.`
            : `${child.firstName} may be wasted. Urgent nutrition support needed.`,
        },
      });
    }

    return record;
  }

  async getGrowthHistory(childId: string): Promise<GrowthSummaryResponse> {
    const child = await prisma.child.findUnique({ where: { id: childId } });
    if (!child) throw new AppError("Child not found", 404);

    const records = await prisma.growthRecord.findMany({
      where: { childId },
      orderBy: { recordedAt: "asc" },
    });

    return {
      child: {
        id: child.id,
        firstName: child.firstName,
        ageGroup: child.ageGroup,
      },
      latestGrowth: records[records.length - 1]
        ? {
            weightKg: records[records.length - 1].weightKg ?? undefined,
            heightCm: records[records.length - 1].heightCm ?? undefined,
            isStunted: records[records.length - 1].isStunted ?? undefined,
            isWasted: records[records.length - 1].isWasted ?? undefined,
            recordedAt: records[records.length - 1].recordedAt.toISOString(),
          }
        : undefined,
      growthTrend: records.map((r) => ({
        recordedAt: r.recordedAt.toISOString(),
        weightKg: r.weightKg ?? undefined,
        heightCm: r.heightCm ?? undefined,
      })),
    };
  }

  async logFeeding(dto: LogFeedingDto) {
    const child = await prisma.child.findUnique({ where: { id: dto.childId } });
    if (!child) throw new AppError("Child not found", 404);

    return prisma.feedingLog.create({
      data: {
        childId: dto.childId,
        feedingType: dto.feedingType,
        durationMinutes: dto.durationMinutes,
        foodItems: dto.foodItems ?? [],
        notes: dto.notes,
      },
    });
  }

  async getFeedingLogs(childId: string) {
    return prisma.feedingLog.findMany({
      where: { childId },
      orderBy: { loggedAt: "desc" },
      take: 30,
    });
  }

  async logActivity(dto: LogActivityDto) {
    const child = await prisma.child.findUnique({ where: { id: dto.childId } });
    if (!child) throw new AppError("Child not found", 404);

    return prisma.activityLog.create({
      data: {
        childId: dto.childId,
        activityType: dto.activityType,
        durationMins: dto.durationMins,
        notes: dto.notes,
      },
    });
  }

  async submitCryAnalysis(dto: SubmitCryAnalysisDto) {
    const child = await prisma.child.findUnique({ where: { id: dto.childId } });
    if (!child) throw new AppError("Child not found", 404);

    return prisma.cryAnalysis.create({
      data: {
        childId: dto.childId,
        rawAudioRef: dto.rawAudioRef,
        detectedPattern: dto.detectedPattern ?? "UNKNOWN",
        confidence: dto.confidence,
        notes: dto.notes,
      },
    });
  }

  async submitCryAnalysisUpload(
    dto: SubmitCryAnalysisDto,
    file?: Express.Multer.File,
  ) {
    if (!file && !dto.rawAudioRef) {
      throw new AppError("Provide an audio file or rawAudioRef", 400);
    }

    let rawAudioRef = dto.rawAudioRef;
    let detectedPattern = dto.detectedPattern;
    let confidence = dto.confidence;
    let notes = dto.notes;

    if (file) {
      if (!detectedPattern) {
        const inference = await this.cryInferenceService.analyzeAudio(file);
        detectedPattern = inference.detectedPattern;
        confidence = confidence ?? inference.confidence;
        notes = notes ?? inference.notes;
      }

      if (
        !env.CLOUDINARY_CLOUD_NAME ||
        !env.CLOUDINARY_API_KEY ||
        !env.CLOUDINARY_API_SECRET
      ) {
        throw new AppError("Cloudinary is not configured", 500);
      }

      const uploaded = await uploadAudioBuffer(file.buffer);
      rawAudioRef = uploaded.secure_url;
    }

    return this.submitCryAnalysis({
      ...dto,
      rawAudioRef,
      detectedPattern,
      confidence,
      notes,
    });
  }
}
