// src/routes/index.ts
import { Router } from 'express';
import authRoutes    from './auth.routes';
import motherRoutes  from './mother.routes';
import childRoutes   from './child.routes';
import healthRoutes  from './health.routes';
import paymentRoutes from './payment.routes';
import chatRoutes    from './chat.routes';
import insightRoutes from './insight.routes';

const router = Router();

router.use('/auth',     authRoutes);
router.use('/mothers',  motherRoutes);
router.use('/children', childRoutes);
router.use('/health',   healthRoutes);
router.use('/payments', paymentRoutes);
router.use('/chat',     chatRoutes);
router.use('/insights', insightRoutes);

export default router;
