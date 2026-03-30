// src/routes/health.routes.ts
import { Router } from 'express';
import { HealthController } from '../controllers/health.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  symptomSchema,
  mentalHealthTriggerSchema,
  heartRateSchema,
} from '../validators/health.validator';

const router = Router();
const ctrl = new HealthController();

router.use(authenticate);

/**
 * @openapi
 * /health/symptoms:
 *   post:
 *     tags: [Health]
 *     summary: Log symptoms and trigger rule engine
 *     description: Authenticated endpoint. In normal testing, log in as a mother and pass a pregnancyId from GET or POST /mothers/pregnancies.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SymptomRequest'
 *     responses:
 *       201:
 *         description: Symptom logged
 */
router.post('/symptoms', validate(symptomSchema), ctrl.logSymptom);

/**
 * @openapi
 * /health/alerts:
 *   get:
 *     tags: [Health]
 *     summary: List alerts for the current user
 *     description: Authenticated endpoint. Returns unresolved pregnancy or child alerts for the logged-in mother. If the list is empty, no alert has been triggered yet.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Alerts retrieved
 */
router.get('/alerts', ctrl.getAlerts);

/**
 * @openapi
 * /health/alerts/{alertId}/resolve:
 *   patch:
 *     tags: [Health]
 *     summary: Resolve an alert
 *     description: Authenticated endpoint. Use an alertId returned by GET /health/alerts.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: alertId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Alert resolved
 */
router.patch('/alerts/:alertId/resolve', ctrl.resolveAlert);

/**
 * @openapi
 * /health/mental-health:
 *   post:
 *     tags: [Health]
 *     summary: Trigger a mental health support session
 *     description: Authenticated endpoint. Typically tested as a mother after logging in. You do not need to send motherId manually because it is taken from your login token.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MentalHealthRequest'
 *     responses:
 *       201:
 *         description: Mental health session started
 */
router.post('/mental-health', validate(mentalHealthTriggerSchema), ctrl.triggerMentalHealth);

/**
 * @openapi
 * /health/mental-health/history:
 *   get:
 *     tags: [Health]
 *     summary: Get mental health session history
 *     description: Authenticated endpoint. Returns past mental-health sessions for the logged-in user context.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: History retrieved
 */
router.get('/mental-health/history', ctrl.getMentalHealthHistory);

/**
 * @openapi
 * /health/nutrition-tips:
 *   get:
 *     tags: [Health]
 *     summary: Get personalized nutrition tips
 *     description: Authenticated endpoint. Useful after creating mother or child records so you can test filters like ageGroup or pregnancy stage. For stage, use enum values like FIRST_TRIMESTER, not week numbers.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ageGroup
 *         description: Child age group filter. Choose one value from the list.
 *         schema:
 *           type: string
 *           enum: [NEWBORN, INFANT, EARLY_INFANT, TODDLER, PRESCHOOL]
 *         example: INFANT
 *       - in: query
 *         name: stage
 *         description: Pregnancy stage filter. Choose one value from the list. Do not use numbers.
 *         schema:
 *           type: string
 *           enum: [FIRST_TRIMESTER, SECOND_TRIMESTER, THIRD_TRIMESTER, POSTPARTUM]
 *         example: FIRST_TRIMESTER
 *     responses:
 *       200:
 *         description: Nutrition tips retrieved
 */
router.get('/nutrition-tips', ctrl.getNutritionTips);

/**
 * @openapi
 * /health/tips:
 *   get:
 *     tags: [Health]
 *     summary: Get general health tips
 *     description: Authenticated endpoint. Returns weekly or age-based health tips and is simple to test early.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: weekNumber
 *         schema:
 *           type: integer
 *       - in: query
 *         name: ageGroup
 *         description: Child age group filter. Choose one value from the list.
 *         schema:
 *           type: string
 *           enum: [NEWBORN, INFANT, EARLY_INFANT, TODDLER, PRESCHOOL]
 *         example: INFANT
 *     responses:
 *       200:
 *         description: Health tips retrieved
 */
router.get('/tips', ctrl.getHealthTips);

/**
 * @openapi
 * /health/heart-rate:
 *   post:
 *     tags: [Health]
 *     summary: Record heart rate
 *     description: Authenticated endpoint. Typically tested as a mother with a simple bpm value such as 82. You do not need to send motherId manually because it is taken from your login token.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HeartRateRequest'
 *     responses:
 *       201:
 *         description: Heart rate recorded
 */
router.post('/heart-rate', validate(heartRateSchema), ctrl.recordHeartRate);

export default router;
