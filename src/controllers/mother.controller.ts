// src/controllers/mother.controller.ts
import { Response, NextFunction } from 'express';
import { MotherService } from '../services/mother.service';
import { AuthenticatedRequest } from '../types/auth.types';
import {
  CreateMotherProfileDto,
  UpdateMotherProfileDto,
  CreatePregnancyDto,
  CreateANCVisitDto,
  LogMoodDto,
} from '../types/mother.types';
import { ApiResponse } from '../types/common.types';

export class MotherController {
  private motherService = new MotherService();

  // ── Profile ──────────────────────────────────────────
  createProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CreateMotherProfileDto = req.body;
      const profile = await this.motherService.createProfile(req.user!.userId, dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Profile created', data: profile });
    } catch (error) { next(error); }
  };

  getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const profile = await this.motherService.getProfile(req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Profile retrieved', data: profile });
    } catch (error) { next(error); }
  };

  updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: UpdateMotherProfileDto = req.body;
      const profile = await this.motherService.updateProfile(req.user!.userId, dto);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Profile updated', data: profile });
    } catch (error) { next(error); }
  };

  // ── Pregnancy ─────────────────────────────────────────
  createPregnancy = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CreatePregnancyDto = req.body;
      const pregnancy = await this.motherService.createPregnancy(req.user!.userId, dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Pregnancy record created', data: pregnancy });
    } catch (error) { next(error); }
  };

  getPregnancies = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const pregnancies = await this.motherService.getPregnancies(req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Pregnancies retrieved', data: pregnancies });
    } catch (error) { next(error); }
  };

  // ── ANC Visits ────────────────────────────────────────
  logANCVisit = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CreateANCVisitDto = req.body;
      const visit = await this.motherService.logANCVisit(req.user!.userId, dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'ANC visit logged', data: visit });
    } catch (error) { next(error); }
  };

  getANCVisits = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { pregnancyId } = req.params;
      const visits = await this.motherService.getANCVisits(pregnancyId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'ANC visits retrieved', data: visits });
    } catch (error) { next(error); }
  };

  // ── Mood ──────────────────────────────────────────────
  logMood = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: LogMoodDto = req.body;
      const log = await this.motherService.logMood(req.user!.userId, dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Mood logged', data: log });
    } catch (error) { next(error); }
  };

  getMoodHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const history = await this.motherService.getMoodHistory(req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Mood history retrieved', data: history });
    } catch (error) { next(error); }
  };
}
