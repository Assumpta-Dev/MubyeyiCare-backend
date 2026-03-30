// src/controllers/health.controller.ts
import { Response, NextFunction } from 'express';
import { HealthService } from '../services/health.service';
import { AuthenticatedRequest } from '../types/auth.types';
import { LogSymptomDto, MentalHealthTriggerDto, HeartRateDto } from '../types/health.types';
import { ApiResponse } from '../types/common.types';
import { AppError } from '../utils/errors';

const VALID_CHILD_AGE_GROUPS = ['NEWBORN', 'INFANT', 'EARLY_INFANT', 'TODDLER', 'PRESCHOOL'] as const;
const VALID_PREGNANCY_STAGES = ['FIRST_TRIMESTER', 'SECOND_TRIMESTER', 'THIRD_TRIMESTER', 'POSTPARTUM'] as const;

export class HealthController {
  private healthService = new HealthService();

  // ── Symptoms & Alerts ─────────────────────────────────
  logSymptom = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: LogSymptomDto = req.body;
      const result = await this.healthService.logSymptom(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Symptom logged', data: result });
    } catch (error) { next(error); }
  };

  getAlerts = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const alerts = await this.healthService.getAlerts(req.user!.userId);
      res.status(200).json(<ApiResponse>{
        success: true,
        message: alerts.length > 0 ? 'Alerts retrieved' : 'No alerts found',
        data: alerts,
      });
    } catch (error) { next(error); }
  };

  resolveAlert = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { alertId } = req.params;
      await this.healthService.resolveAlert(alertId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Alert resolved' });
    } catch (error) { next(error); }
  };

  // ── Mental Health ─────────────────────────────────────
  triggerMentalHealth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: MentalHealthTriggerDto = {
        ...req.body,
        motherId: req.user!.userId,
      };
      const session = await this.healthService.triggerMentalHealthSession(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Mental health session started', data: session });
    } catch (error) { next(error); }
  };

  getMentalHealthHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const history = await this.healthService.getMentalHealthHistory(req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'History retrieved', data: history });
    } catch (error) { next(error); }
  };

  // ── Nutrition Tips ────────────────────────────────────
  getNutritionTips = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { ageGroup, stage } = req.query;
      if (
        ageGroup &&
        !VALID_CHILD_AGE_GROUPS.includes(ageGroup as (typeof VALID_CHILD_AGE_GROUPS)[number])
      ) {
        throw new AppError(
          'Invalid ageGroup. Use one of: NEWBORN, INFANT, EARLY_INFANT, TODDLER, PRESCHOOL.',
          400,
        );
      }

      if (
        stage &&
        !VALID_PREGNANCY_STAGES.includes(stage as (typeof VALID_PREGNANCY_STAGES)[number])
      ) {
        throw new AppError(
          'Invalid stage. Use one of: FIRST_TRIMESTER, SECOND_TRIMESTER, THIRD_TRIMESTER, POSTPARTUM.',
          400,
        );
      }

      const lang = req.user ? undefined : 'ENGLISH'; // default
      const tips = await this.healthService.getNutritionTips(
        ageGroup as string | undefined,
        stage as string | undefined,
        lang
      );
      res.status(200).json(<ApiResponse>{ success: true, message: 'Nutrition tips retrieved', data: tips });
    } catch (error) { next(error); }
  };

  // ── Health Tips (Weekly, Free) ────────────────────────
  getHealthTips = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { weekNumber, ageGroup } = req.query;
      if (
        ageGroup &&
        !VALID_CHILD_AGE_GROUPS.includes(ageGroup as (typeof VALID_CHILD_AGE_GROUPS)[number])
      ) {
        throw new AppError(
          'Invalid ageGroup. Use one of: NEWBORN, INFANT, EARLY_INFANT, TODDLER, PRESCHOOL.',
          400,
        );
      }

      const tips = await this.healthService.getHealthTips(
        weekNumber ? parseInt(weekNumber as string) : undefined,
        ageGroup as string | undefined
      );
      res.status(200).json(<ApiResponse>{ success: true, message: 'Health tips retrieved', data: tips });
    } catch (error) { next(error); }
  };

  // ── Heart Rate (Camera-based) ─────────────────────────
  recordHeartRate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: HeartRateDto = {
        ...req.body,
        motherId: req.user!.userId,
      };
      const record = await this.healthService.recordHeartRate(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Heart rate recorded', data: record });
    } catch (error) { next(error); }
  };
}
