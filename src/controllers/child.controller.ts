// src/controllers/child.controller.ts
import { Response, NextFunction } from 'express';
import { ChildService } from '../services/child.service';
import { AuthenticatedRequest } from '../types/auth.types';
import {
  CreateChildDto,
  RecordGrowthDto,
  LogFeedingDto,
  LogActivityDto,
  SubmitCryAnalysisDto,
} from '../types/child.types';
import { ApiResponse } from '../types/common.types';

export class ChildController {
  private childService = new ChildService();

  // ── Child Profile ─────────────────────────────────────
  addChild = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CreateChildDto = req.body;
      const child = await this.childService.addChild(req.user!.userId, dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Child added', data: child });
    } catch (error) { next(error); }
  };

  getChildren = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const children = await this.childService.getChildren(req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Children retrieved', data: children });
    } catch (error) { next(error); }
  };

  getChild = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const child = await this.childService.getChild(req.params.childId, req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Child retrieved', data: child });
    } catch (error) { next(error); }
  };

  // ── Growth ────────────────────────────────────────────
  recordGrowth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: RecordGrowthDto = req.body;
      const record = await this.childService.recordGrowth(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Growth recorded', data: record });
    } catch (error) { next(error); }
  };

  getGrowthHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const summary = await this.childService.getGrowthHistory(req.params.childId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Growth history retrieved', data: summary });
    } catch (error) { next(error); }
  };

  // ── Feeding ───────────────────────────────────────────
  logFeeding = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: LogFeedingDto = req.body;
      const log = await this.childService.logFeeding(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Feeding logged', data: log });
    } catch (error) { next(error); }
  };

  getFeedingLogs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const logs = await this.childService.getFeedingLogs(req.params.childId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Feeding logs retrieved', data: logs });
    } catch (error) { next(error); }
  };

  // ── Activity ──────────────────────────────────────────
  logActivity = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: LogActivityDto = req.body;
      const log = await this.childService.logActivity(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Activity logged', data: log });
    } catch (error) { next(error); }
  };

  // ── Cry Analysis ──────────────────────────────────────
  submitCryAnalysis = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: SubmitCryAnalysisDto = {
        childId: req.body.childId,
        rawAudioRef: req.body.rawAudioRef,
        detectedPattern: req.body.detectedPattern,
        confidence:
          req.body.confidence !== undefined
            ? Number(req.body.confidence)
            : undefined,
        notes: req.body.notes,
      };
      const analysis = await this.childService.submitCryAnalysisUpload(
        dto,
        req.file,
      );
      res.status(201).json(<ApiResponse>{ success: true, message: 'Cry analysis submitted', data: analysis });
    } catch (error) { next(error); }
  };
}
