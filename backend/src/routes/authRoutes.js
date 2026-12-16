import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as controller from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { loginSchema, registerSchema } from "../validators/authValidator.js";

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { success: false, message: "Muitas tentativas. Aguarde alguns minutos." },
});

router.post("/register", limiter, validate(registerSchema), controller.register);
router.post("/login", limiter, validate(loginSchema), controller.login);
router.post("/logout", requireAuth, controller.logout);
router.get("/me", requireAuth, controller.me);

export default router;