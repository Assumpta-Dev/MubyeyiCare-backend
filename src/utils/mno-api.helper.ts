// src/utils/mno-api.helper.ts
import { env } from '../config/env';
import { MnoApiPayload, MnoApiResponse } from '../types/payment.types';
import { logger } from '../config/logger';

// ─────────────────────────────────────────────────────────────
// MNO API Helper
// Wraps MTN Mobile Money & Airtel Money API calls.
// Falls back to mock simulation in dev/test environments.
// ─────────────────────────────────────────────────────────────

export class MnoApiHelper {
  static async requestDeduction(payload: MnoApiPayload): Promise<MnoApiResponse> {
    if (env.NODE_ENV !== 'production') {
      return this.mockDeduction(payload);
    }

    // Determine gateway from phone prefix
    const isMTN = payload.phone.startsWith('078') || payload.phone.startsWith('079');
    return isMTN
      ? this.callMtnApi(payload)
      : this.callAirtelApi(payload);
  }

  // ── Mock (Dev / Test) ─────────────────────────────────
  private static async mockDeduction(payload: MnoApiPayload): Promise<MnoApiResponse> {
    logger.info(`[MOCK MNO] Simulating deduction of ${payload.amount} RWF from ${payload.phone}`);

    // Simulate network delay
    await new Promise((r) => setTimeout(r, 500));

    // Simulate 90% success rate
    const success = Math.random() > 0.1;

    return {
      success,
      transactionId: `MOCK-TXN-${Date.now()}`,
      message: success ? 'Deduction successful (mock)' : 'Insufficient balance (mock)',
    };
  }

  // ── MTN MoMo API ──────────────────────────────────────
  private static async callMtnApi(payload: MnoApiPayload): Promise<MnoApiResponse> {
    try {
      const response = await fetch(`${env.MTN_API_URL}/collection/v1_0/requesttopay`, {
        method: 'POST',
        headers: {
          'Content-Type':      'application/json',
          'Authorization':     `Bearer ${env.MTN_API_KEY}`,
          'X-Reference-Id':    payload.reference,
          'X-Target-Environment': 'production',
          'Ocp-Apim-Subscription-Key': env.MTN_API_KEY ?? '',
        },
        body: JSON.stringify({
          amount:     String(payload.amount),
          currency:   payload.currency,
          externalId: payload.reference,
          payer: { partyIdType: 'MSISDN', partyId: payload.phone },
          payerMessage: payload.description,
          payeeNote:    'MubyeyiCare',
        }),
      });

      if (response.status === 202) {
        return { success: true, transactionId: payload.reference, message: 'Request accepted' };
      }

      const body = await response.json() as { message?: string };
      return { success: false, transactionId: payload.reference, message: body.message ?? 'MTN error' };
    } catch (error) {
      logger.error('MTN API error', error);
      return { success: false, transactionId: payload.reference, message: 'MTN API unreachable' };
    }
  }

  // ── Airtel Money API ──────────────────────────────────
  private static async callAirtelApi(payload: MnoApiPayload): Promise<MnoApiResponse> {
    try {
      const response = await fetch(`${env.AIRTEL_API_URL}/merchant/v2/payments/`, {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${env.AIRTEL_API_KEY}`,
          'X-Country':     'RW',
          'X-Currency':    'RWF',
        },
        body: JSON.stringify({
          reference:    payload.reference,
          subscriber:   { country: 'RW', currency: 'RWF', msisdn: payload.phone },
          transaction:  { amount: payload.amount, country: 'RW', currency: 'RWF', id: payload.reference },
        }),
      });

      const body = await response.json() as {
        status?: { success?: boolean; message?: string };
        data?: { transaction?: { id?: string } };
      };
      const success = body.status?.success === true;
      return {
        success,
        transactionId: body.data?.transaction?.id ?? payload.reference,
        message: success ? 'Airtel payment initiated' : body.status?.message ?? 'Airtel error',
      };
    } catch (error) {
      logger.error('Airtel API error', error);
      return { success: false, transactionId: payload.reference, message: 'Airtel API unreachable' };
    }
  }
}
