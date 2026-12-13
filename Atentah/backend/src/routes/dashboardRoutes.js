import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { activity, day, summary } from '../controllers/dashboardController.js';

const router = Router();
router.use(authMiddleware);

router.get('/summary', summary);
router.get('/activity', activity);
router.get('/day', day);

export default router;
