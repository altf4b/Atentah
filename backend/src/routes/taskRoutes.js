import { Router } from "express";
import * as controller from "../controllers/taskController.js";
import * as checklistController from "../controllers/checklistController.js";
import { checklistSchema } from "../validators/checklistValidator.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { statusSchema, taskSchema } from "../validators/taskValidator.js";

const router = Router();
router.use(requireAuth);

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", validate(taskSchema), controller.create);
router.put("/:id", validate(taskSchema), controller.update);
router.patch("/:id/status", validate(statusSchema), controller.updateStatus);
router.delete("/:id", controller.remove);
router.post("/:id/checklist", validate(checklistSchema), checklistController.create);

export default router;