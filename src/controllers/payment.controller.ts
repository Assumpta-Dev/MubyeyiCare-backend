// src/controllers/payment.controller.ts
import { Response, NextFunction } from 'express';
import { PaymentService } from '../services/payment.service';
import { AuthenticatedRequest } from '../types/auth.types';
import {
  InitiatePaymentDto,
  CarrierBillingCallbackDto,
  CheckSubscriptionDto,
} from '../types/payment.types';
import { ApiResponse } from '../types/common.types';

export class PaymentController {
  private paymentService = new PaymentService();

  // ── Initiate carrier billing (50–100 RWF airtime deduction) ──
  initiatePayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: InitiatePaymentDto = req.body;
      const result = await this.paymentService.initiateCarrierBilling(dto);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Payment initiated', data: result });
    } catch (error) { next(error); }
  };

  // ── MNO webhook callback (MTN/Airtel confirmation) ────
  handleCallback = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CarrierBillingCallbackDto = req.body;
      await this.paymentService.handleMnoCallback(dto);
      res.status(200).json({ received: true }); // MNO expects 200
    } catch (error) { next(error); }
  };

  // ── Check if feature is unlocked ─────────────────────
  checkSubscription = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto: CheckSubscriptionDto = {
        motherId: req.user!.userId,
        feature: req.query.feature as string,
      };
      const status = await this.paymentService.checkSubscription(dto);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Subscription status', data: status });
    } catch (error) { next(error); }
  };

  // ── Get transaction history ───────────────────────────
  getTransactions = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const transactions = await this.paymentService.getTransactions(req.user!.userId);
      res.status(200).json(<ApiResponse>{ success: true, message: 'Transactions retrieved', data: transactions });
    } catch (error) { next(error); }
  };
}
