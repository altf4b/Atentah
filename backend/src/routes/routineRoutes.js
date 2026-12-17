import { Router } from "express";
import * as controller from "../controllers/routineController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { completeSchema, routineSchema } from "../validators/routineValidator.js";

const router = Router();
router.use(requireAuth);

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.get("/:id/history", controller.history);
router.post("/", validate(routineSchema), controller.create);
router.put("/:id", validate(routineSchema), controller.update);
router.delete("/:id", controller.remove);
router.post("/items/:id/complete", validate(completeSchema), controller.complete);

export default router;