import { Router } from "express";
import { z } from "zod";
import * as controller from "../controllers/holidayController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/", controller.list);
router.post("/sync", validate(z.object({ year: z.number().int().min(1900).max(2199) })), controller.sync);

export default router;