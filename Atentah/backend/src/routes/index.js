import { Router } from 'express';
import authRoutes from './authRoutes.js';
import projectRoutes from './projectRoutes.js';
import taskRoutes from './taskRoutes.js';
import tagRoutes from './tagRoutes.js';
import eventRoutes from './eventRoutes.js';
import calendarRoutes from './calendarRoutes.js';
import holidayRoutes from './holidayRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import { healthCheck } from '../controllers/healthController.js';

/**
 * Todas as rotas da aplicação ficam sob /api/v1.
 */
const router = Router();

router.get('/health', healthCheck);
router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/tags', tagRoutes);
router.use('/events', eventRoutes);
router.use('/calendar', calendarRoutes);
router.use('/holidays', holidayRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
