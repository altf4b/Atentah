import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import * as service from "../services/dashboardService.js";

const router = Router();
router.use(requireAuth);

// Três consultas simples, sem controller separado
for (const name of ["summary", "activity", "today"]) {
  router.get(`/${name}`, async (req, res) => {
    res.json({ success: true, data: await service[name](req.userId) });
  });
}

export default router;