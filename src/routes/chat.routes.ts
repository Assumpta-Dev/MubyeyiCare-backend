// src/routes/chat.routes.ts
import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
const ctrl = new ChatController();

router.use(authenticate);

/**
 * @openapi
 * /chat/specialists:
 *   get:
 *     tags: [Chat]
 *     summary: List available specialists
 *     description: Authenticated endpoint. Use this first to get a healthWorkerId before starting a chat session.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Specialists retrieved
 */
router.get('/specialists', ctrl.getAvailableSpecialists);

/**
 * @openapi
 * /chat/sessions:
 *   post:
 *     tags: [Chat]
 *     summary: Start a chat session
 *     description: Authenticated endpoint. Usually tested by a mother using a healthWorkerId from GET /chat/specialists.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChatSessionRequest'
 *     responses:
 *       201:
 *         description: Chat session started
 */
router.post('/sessions', ctrl.startSession);

/**
 * @openapi
 * /chat/sessions/{sessionId}/messages:
 *   get:
 *     tags: [Chat]
 *     summary: Get chat session messages
 *     description: Authenticated endpoint. Use the sessionId returned by POST /chat/sessions.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Messages retrieved
 */
router.get('/sessions/:sessionId/messages', ctrl.getSessionMessages);

/**
 * @openapi
 * /chat/sessions/{sessionId}/messages:
 *   post:
 *     tags: [Chat]
 *     summary: Send a chat message
 *     description: Authenticated endpoint. Use the sessionId returned by POST /chat/sessions.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChatMessageRequest'
 *     responses:
 *       201:
 *         description: Message sent
 */
router.post('/sessions/:sessionId/messages', ctrl.sendMessage);

/**
 * @openapi
 * /chat/sessions/{sessionId}/end:
 *   patch:
 *     tags: [Chat]
 *     summary: End a chat session
 *     description: Authenticated endpoint. Ends an active chat session by sessionId.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Session ended
 */
router.patch('/sessions/:sessionId/end', ctrl.endSession);

export default router;
