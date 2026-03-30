// src/routes/mother.routes.ts
import { Router } from 'express';
import { MotherController } from '../controllers/mother.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/authorize.middleware';

const router = Router();
const ctrl = new MotherController();

router.use(authenticate);
router.use(authorize('MOTHER'));

/**
 * @openapi
 * /mothers:
 *   post:
 *     tags: [Mothers]
 *     summary: Create mother profile
 *     description: Mother only. After logging in as a user with role MOTHER, create the mother profile before testing pregnancy or child flows.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MotherProfileCreateRequest'
 *     responses:
 *       201:
 *         description: Profile created
 */
router.post('/', ctrl.createProfile);

/**
 * @openapi
 * /mothers:
 *   get:
 *     tags: [Mothers]
 *     summary: Get current mother profile
 *     description: Mother only. Returns the logged-in mother's profile.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 */
router.get('/', ctrl.getProfile);

/**
 * @openapi
 * /mothers:
 *   patch:
 *     tags: [Mothers]
 *     summary: Update current mother profile
 *     description: Mother only. Update the profile created with POST /mothers.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MotherProfileCreateRequest'
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.patch('/', ctrl.updateProfile);

/**
 * @openapi
 * /mothers/pregnancies:
 *   post:
 *     tags: [Mothers]
 *     summary: Create a pregnancy record
 *     description: Mother only. Use this after creating the mother profile. estimatedDueDate means the expected delivery date, and lastMenstrualPeriod means the first day of the mother's last period.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PregnancyRequest'
 *     responses:
 *       201:
 *         description: Pregnancy record created
 */
router.post('/pregnancies', ctrl.createPregnancy);

/**
 * @openapi
 * /mothers/pregnancies:
 *   get:
 *     tags: [Mothers]
 *     summary: List current user pregnancies
 *     description: Mother only. Use this to fetch pregnancy IDs for later symptom and ANC testing.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pregnancies retrieved
 */
router.get('/pregnancies', ctrl.getPregnancies);

/**
 * @openapi
 * /mothers/anc-visits:
 *   post:
 *     tags: [Mothers]
 *     summary: Log an ANC visit
 *     description: Mother only. Requires a pregnancyId from GET or POST /mothers/pregnancies.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AncVisitRequest'
 *     responses:
 *       201:
 *         description: ANC visit logged
 */
router.post('/anc-visits', ctrl.logANCVisit);

/**
 * @openapi
 * /mothers/pregnancies/{pregnancyId}/anc-visits:
 *   get:
 *     tags: [Mothers]
 *     summary: Get ANC visits for a pregnancy
 *     description: Mother only. Use the pregnancyId returned by GET or POST /mothers/pregnancies.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: pregnancyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: ANC visits retrieved
 */
router.get('/pregnancies/:pregnancyId/anc-visits', ctrl.getANCVisits);

/**
 * @openapi
 * /mothers/mood:
 *   post:
 *     tags: [Mothers]
 *     summary: Log current mood
 *     description: Mother only. Stores a mood check-in for the logged-in mother.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MoodRequest'
 *     responses:
 *       201:
 *         description: Mood logged
 */
router.post('/mood', ctrl.logMood);

/**
 * @openapi
 * /mothers/mood/history:
 *   get:
 *     tags: [Mothers]
 *     summary: Get mood history
 *     description: Mother only. Returns previous mood logs for the logged-in mother.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Mood history retrieved
 */
router.get('/mood/history', ctrl.getMoodHistory);

export default router;
