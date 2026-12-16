import { Router } from "express";
import * as controller from "../controllers/projectController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { archiveSchema, projectSchema } from "../validators/projectValidator.js";

const router = Router();
router.use(requireAuth);

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", validate(projectSchema), controller.create);
router.put("/:id", validate(projectSchema), controller.update);
router.patch("/:id/archive", validate(archiveSchema), controller.update);
router.delete("/:id", controller.remove);

export default router;