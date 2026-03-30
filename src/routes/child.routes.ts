// src/routes/child.routes.ts
import { Router } from 'express';
import { ChildController } from '../controllers/child.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import { audioUpload } from '../middlewares/upload.middleware';

const router = Router();
const ctrl = new ChildController();

router.use(authenticate);
router.use(authorize('MOTHER'));

/**
 * @openapi
 * /children:
 *   post:
 *     tags: [Children]
 *     summary: Add a child profile
 *     description: Mother only. Create a child record first, then use the returned childId for growth, feeding, activity, and cry analysis endpoints.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChildCreateRequest'
 *     responses:
 *       201:
 *         description: Child added
 */
router.post('/', ctrl.addChild);

/**
 * @openapi
 * /children:
 *   get:
 *     tags: [Children]
 *     summary: List children for current mother
 *     description: Mother only. Use this to get child IDs needed for growth, feeding, activity, and cry analysis testing.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Children retrieved
 */
router.get('/', ctrl.getChildren);

/**
 * @openapi
 * /children/{childId}:
 *   get:
 *     tags: [Children]
 *     summary: Get child details
 *     description: Mother only. Returns one child by ID for the logged-in mother.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Child retrieved
 */
router.get('/:childId', ctrl.getChild);

/**
 * @openapi
 * /children/growth:
 *   post:
 *     tags: [Children]
 *     summary: Record child growth metrics
 *     description: Mother only. Requires a childId from GET or POST /children.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GrowthRecordRequest'
 *     responses:
 *       201:
 *         description: Growth recorded
 */
router.post('/growth', ctrl.recordGrowth);

/**
 * @openapi
 * /children/{childId}/growth:
 *   get:
 *     tags: [Children]
 *     summary: Get growth history for a child
 *     description: Mother only. Use the childId returned by POST /children or GET /children.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Growth history retrieved
 */
router.get('/:childId/growth', ctrl.getGrowthHistory);

/**
 * @openapi
 * /children/feeding:
 *   post:
 *     tags: [Children]
 *     summary: Log child feeding
 *     description: Mother only. Requires a childId and is used to track breastfeeding, formula, or complementary feeding events.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FeedingLogRequest'
 *     responses:
 *       201:
 *         description: Feeding logged
 */
router.post('/feeding', ctrl.logFeeding);

/**
 * @openapi
 * /children/{childId}/feeding:
 *   get:
 *     tags: [Children]
 *     summary: Get child feeding logs
 *     description: Mother only. Returns feeding history for one child using the childId from GET or POST /children.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: childId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Feeding logs retrieved
 */
router.get('/:childId/feeding', ctrl.getFeedingLogs);

/**
 * @openapi
 * /children/activity:
 *   post:
 *     tags: [Children]
 *     summary: Log child activity
 *     description: Mother only. Use this for sleep, play, cry, or bath activity tracking.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActivityLogRequest'
 *     responses:
 *       201:
 *         description: Activity logged
 */
router.post('/activity', ctrl.logActivity);

/**
 * @openapi
 * /children/cry-analysis:
 *   post:
 *     tags: [Children]
 *     summary: Save baby cry record
 *     description: Mother only. Upload a baby cry audio file and select the matching pattern manually. The audio file is stored in Cloudinary and the selected pattern is saved with the record.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               childId:
 *                 type: string
 *                 format: uuid
 *                 description: Child ID.
 *               audio:
 *                 type: string
 *                 format: binary
 *                 description: Audio recording file from the phone or computer.
 *               rawAudioRef:
 *                 type: string
 *                 description: Existing audio URL if the file was uploaded elsewhere.
 *               detectedPattern:
 *                 type: string
 *                 enum: [HUNGRY, PAIN, TIRED, UNKNOWN]
 *                 description: Select the cry pattern.
 *               confidence:
 *                 type: number
 *                 format: float
 *                 description: Optional confidence for your selected pattern.
 *               notes:
 *                 type: string
 *                 description: Optional note.
 *     responses:
 *       201:
 *         description: Cry record saved
 */
router.post('/cry-analysis', audioUpload.single('audio'), ctrl.submitCryAnalysis);

export default router;
