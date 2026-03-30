// src/services/payment.service.ts
import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import { MnoApiHelper } from "../utils/mno-api.helper";
import { PaymentGateway, PaymentStatus } from "@prisma/client";
import {
  InitiatePaymentDto,
  CarrierBillingCallbackDto,
  CheckSubscriptionDto,
  SubscriptionStatusResponse,
  TransactionResponse,
} from "../types/payment.types";

const FEATURE_PRICES: Record<string, number> = {
  SPECIALIST_CHAT: 100,
  VIDEO_TUTORIAL: 50,
  DETAILED_REPORT: 75,
};

const FEATURE_DURATION_DAYS: Record<string, number> = {
  SPECIALIST_CHAT: 1,
  VIDEO_TUTORIAL: 7,
  DETAILED_REPORT: 30,
};

export class PaymentService {
  // ── Step 1: Initiate carrier billing ──────────────────
  async initiateCarrierBilling(dto: InitiatePaymentDto) {
    const mother = await prisma.mother.findUnique({
      where: { id: dto.motherId },
    });
    if (!mother) throw new AppError("Mother not found", 404);

    const expectedAmount = FEATURE_PRICES[dto.featureToUnlock];
    if (!expectedAmount) throw new AppError("Unknown feature", 400);
    if (dto.amount < expectedAmount)
      throw new AppError(`Minimum amount is ${expectedAmount} RWF`, 400);

    // Create a PENDING transaction
    const transaction = await prisma.transaction.create({
      data: {
        motherId: dto.motherId,
        amount: dto.amount,
        currency: "RWF",
        paymentGateway: dto.gateway,
        status: "PENDING",
        featureUnlocked: dto.featureToUnlock,
      },
    });

    // Call mock/real MNO API
    const mnoResponse = await MnoApiHelper.requestDeduction({
      phone: dto.phone,
      amount: dto.amount,
      currency: "RWF",
      reference: transaction.id,
      description: `MubyeyiCare: Unlock ${dto.featureToUnlock}`,
    });

    if (!mnoResponse.success) {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: "FAILED", externalRef: mnoResponse.transactionId },
      });
      throw new AppError("Payment failed: " + mnoResponse.message, 402);
    }

    // Update transaction with MNO reference
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: { externalRef: mnoResponse.transactionId },
    });

    return {
      transactionId: transaction.id,
      externalRef: mnoResponse.transactionId,
      status: "PENDING",
      message: "Payment initiated. Awaiting MNO confirmation.",
    };
  }

  // ── Step 2: MNO webhook callback ──────────────────────
  async handleMnoCallback(dto: CarrierBillingCallbackDto) {
    const transaction = await prisma.transaction.findFirst({
      where: { externalRef: dto.externalRef },
    });
    if (!transaction) throw new AppError("Transaction not found", 404);

    if (dto.status === "SUCCESS") {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: "SUCCESS" },
      });

      // Unlock feature by updating/creating subscription
      const durationDays =
        FEATURE_DURATION_DAYS[transaction.featureUnlocked ?? ""] ?? 1;
      const expiryDate = new Date(
        Date.now() + durationDays * 24 * 60 * 60 * 1000,
      );

      const existing = await prisma.subscriptionRecord.findUnique({
        where: { motherId: transaction.motherId },
      });

      if (existing) {
        await prisma.subscriptionRecord.update({
          where: { motherId: transaction.motherId },
          data: {
            planType: "PREMIUM",
            feature: transaction.featureUnlocked,
            expiryDate,
          },
        });
      } else {
        await prisma.subscriptionRecord.create({
          data: {
            motherId: transaction.motherId,
            planType: "PREMIUM",
            feature: transaction.featureUnlocked,
            expiryDate,
            transactions: { connect: { id: transaction.id } },
          },
        });
      }

      // Send notification
      const user = await prisma.user.findFirst({
        where: { mother: { id: transaction.motherId } },
      });
      if (user) {
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: "Feature Unlocked!",
            body: `${transaction.featureUnlocked?.replace("_", " ")} is now active until ${expiryDate.toLocaleDateString()}.`,
            type: "PROMO",
          },
        });
      }
    } else {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: { status: "FAILED" },
      });
    }
  }

  // ── Check subscription status ─────────────────────────
  async checkSubscription(
    dto: CheckSubscriptionDto,
  ): Promise<SubscriptionStatusResponse> {
    const subscription = await prisma.subscriptionRecord.findUnique({
      where: { motherId: dto.motherId },
    });

    if (!subscription || subscription.planType === "FREE") {
      return {
        planType: "FREE",
        isActive: false,
        amountRequired: FEATURE_PRICES[dto.feature] ?? 100,
      };
    }

    const isActive =
      subscription.feature === dto.feature &&
      !!subscription.expiryDate &&
      subscription.expiryDate > new Date();

    return {
      planType: isActive ? "PREMIUM" : "FREE",
      isActive,
      expiryDate: subscription.expiryDate?.toISOString(),
      feature: subscription.feature ?? undefined,
      amountRequired: isActive
        ? undefined
        : (FEATURE_PRICES[dto.feature] ?? 100),
    };
  }

  // ── Transaction history ───────────────────────────────
  async getTransactions(userId: string): Promise<TransactionResponse[]> {
    const mother = await prisma.mother.findUnique({ where: { userId } });
    if (!mother) throw new AppError("Profile not found", 404);

    const transactions = await prisma.transaction.findMany({
      where: { motherId: mother.id },
      orderBy: { createdAt: "desc" },
    });

    return transactions.map((t) => ({
      id: t.id,
      amount: t.amount,
      currency: t.currency,
      paymentGateway: t.paymentGateway as PaymentGateway,
      status: t.status as PaymentStatus,
      featureUnlocked: t.featureUnlocked ?? undefined,
      createdAt: t.createdAt.toISOString(),
    }));
  }
}
