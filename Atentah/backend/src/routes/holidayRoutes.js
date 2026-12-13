import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { index, sync } from '../controllers/holidayController.js';

const syncRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Muitas sincronizações de feriados. Tente novamente mais tarde.',
  },
});

const router = Router();
router.use(authMiddleware);

router.get('/', index);
router.post('/sync', syncRateLimit, sync);

export default router;
