// src/controllers/insight.controller.ts
import { Response, NextFunction } from 'express';
import { InsightService } from '../services/insight.service';
import { AuthenticatedRequest } from '../types/auth.types';
import { GenerateInsightDto } from '../types/insight.types';
import { ApiResponse } from '../types/common.types';

export class InsightController {
  private insightService = new InsightService();

  // ── Admin: generate region report ────────────────────
  generateReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: GenerateInsightDto = req.body;
      const report = await this.insightService.generateReport(dto);
      res.status(201).json(<ApiResponse>{ success: true, message: 'Report generated', data: report });
    } catch (error) { next(error); }
  };

  // ── Get all insight reports (paginated) ───────────────
  getReports = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page = 1, limit = 20, region } = req.query;
      const reports = await this.insightService.getReports({
        page: Number(page),
        limit: Number(limit),
        region: region as string | undefined,
      });
      res.status(200).json(<ApiResponse>{ success: true, message: 'Reports retrieved', data: reports });
    } catch (error) { next(error); }
  };

  // ── Dashboard stats ───────────────────────────────────
  getDashboardStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.insightService.getDashboardStats();
      res.status(200).json(<ApiResponse>{ success: true, message: 'Dashboard stats retrieved', data: stats });
    } catch (error) { next(error); }
  };

  // ── Publish report to NGO/MoH partners ───────────────
  publishReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { reportId } = req.params;
      await this.insightService.publishReport(reportId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Report published' });
    } catch (error) { next(error); }
  };
}
