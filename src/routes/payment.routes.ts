// src/routes/payment.routes.ts
import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { paymentLimiter } from '../middlewares/rate-limit.middleware';
import { initiatePaymentSchema, callbackSchema } from '../validators/payment.validator';

const router = Router();
const ctrl = new PaymentController();

/**
 * @openapi
 * /payments/callback:
 *   post:
 *     tags: [Payments]
 *     summary: MNO payment callback webhook
 *     description: Public webhook used by MTN or Airtel to confirm payment results. This is not a user-facing Swagger test route in most manual testing sessions.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentCallbackRequest'
 *     responses:
 *       200:
 *         description: Webhook acknowledged
 */
router.post('/callback', validate(callbackSchema), ctrl.handleCallback);

router.use(authenticate);

/**
 * @openapi
 * /payments/initiate:
 *   post:
 *     tags: [Payments]
 *     summary: Initiate a payment
 *     description: Authenticated endpoint. Use this after login to simulate unlocking a premium feature for the current user. amount is the charge in Rwandan francs. In development, payment uses the mock flow instead of real MTN or Airtel charging.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentInitiateRequest'
 *     responses:
 *       200:
 *         description: Payment initiated
 */
router.post('/initiate', paymentLimiter, validate(initiatePaymentSchema), ctrl.initiatePayment);

/**
 * @openapi
 * /payments/subscription:
 *   get:
 *     tags: [Payments]
 *     summary: Check feature subscription status
 *     description: Authenticated endpoint. Pass a feature query value such as SPECIALIST_CHAT to see if the logged-in user has access after initiating a payment.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: feature
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Subscription status
 */
router.get('/subscription', ctrl.checkSubscription);

/**
 * @openapi
 * /payments/transactions:
 *   get:
 *     tags: [Payments]
 *     summary: Get transaction history
 *     description: Authenticated endpoint. Returns payment records for the logged-in user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Transactions retrieved
 */
router.get('/transactions', ctrl.getTransactions);

export default router;
