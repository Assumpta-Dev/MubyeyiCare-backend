// src/types/payment.types.ts

export type PlanType = 'FREE' | 'PREMIUM';
export type PaymentGateway = 'MTN_MOMO' | 'AIRTEL_MONEY' | 'CARD';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export interface InitiatePaymentDto {
  motherId: string;
  amount: number;
  gateway: PaymentGateway;
  featureToUnlock: string; // e.g. "SPECIALIST_CHAT" | "VIDEO_TUTORIAL"
  phone: string;
}

export interface CarrierBillingCallbackDto {
  externalRef: string;
  status: 'SUCCESS' | 'FAILED';
  gateway: PaymentGateway;
  amount: number;
}

export interface CheckSubscriptionDto {
  motherId: string;
  feature: string;
}

export interface SubscriptionStatusResponse {
  planType: PlanType;
  isActive: boolean;
  expiryDate?: string;
  feature?: string;
  amountRequired?: number; // if not subscribed
}

export interface TransactionResponse {
  id: string;
  amount: number;
  currency: string;
  paymentGateway: PaymentGateway;
  status: PaymentStatus;
  featureUnlocked?: string;
  createdAt: string;
}

// Mock MNO API payload
export interface MnoApiPayload {
  phone: string;
  amount: number;
  currency: string;
  reference: string;
  description: string;
}

export interface MnoApiResponse {
  success: boolean;
  transactionId: string;
  message: string;
}
