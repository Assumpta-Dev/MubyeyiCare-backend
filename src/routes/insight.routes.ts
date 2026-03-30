// src/routes/insight.routes.ts
import { Router } from 'express';
import { InsightController } from '../controllers/insight.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import { validate } from '../middlewares/validate.middleware';
import { generateInsightSchema } from '../validators/insight.validator';

const router = Router();
const ctrl = new InsightController();

router.use(authenticate);
router.use(authorize('ADMIN', 'NGO_PARTNER'));

/**
 * @openapi
 * /insights/dashboard:
 *   get:
 *     tags: [Insights]
 *     summary: Get dashboard stats
 *     description: Admin or NGO Partner only. Use the seeded admin account to test this route.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard stats retrieved
 */
router.get('/dashboard', ctrl.getDashboardStats);

/**
 * @openapi
 * /insights/reports:
 *   get:
 *     tags: [Insights]
 *     summary: List insight reports
 *     description: Admin or NGO Partner only. Supports basic pagination and region filtering.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reports retrieved
 */
router.get('/reports', ctrl.getReports);

/**
 * @openapi
 * /insights/reports:
 *   post:
 *     tags: [Insights]
 *     summary: Generate an insight report
 *     description: Admin or NGO Partner only. Use the seeded admin account if you want to test this route in Swagger.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/InsightReportRequest'
 *     responses:
 *       201:
 *         description: Report generated
 */
router.post('/reports', validate(generateInsightSchema), ctrl.generateReport);

/**
 * @openapi
 * /insights/reports/{reportId}/publish:
 *   patch:
 *     tags: [Insights]
 *     summary: Publish an insight report
 *     description: Admin or NGO Partner only. Use a reportId returned by the insight report list or creation endpoint.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Report published
 */
router.patch('/reports/:reportId/publish', ctrl.publishReport);

export default router;
