import { Router } from 'express';
import { login, logout, me, register } from '../controllers/authController.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import { loginSchema, registerSchema } from '../validators/authValidators.js';
import { loginRateLimit, registerRateLimit } from '../middlewares/rateLimits.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', registerRateLimit, validateBody(registerSchema), register);
router.post('/login', loginRateLimit, validateBody(loginSchema), login);
router.post('/logout', logout); // público e idempotente
router.get('/me', authMiddleware, me); // protegida

export default router;
