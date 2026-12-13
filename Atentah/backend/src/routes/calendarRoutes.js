import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { index } from '../controllers/calendarController.js';

const router = Router();
router.use(authMiddleware);

router.get('/', index);

export default router;
