import { Router } from "express";
import * as controller from "../controllers/calendarController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", requireAuth, controller.list);

export default router;