import { Router } from "express";
import * as controller from "../controllers/checklistController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { checklistSchema } from "../validators/checklistValidator.js";

const router = Router();
router.use(requireAuth);

router.put("/:id", validate(checklistSchema), controller.update);
router.patch("/:id/toggle", controller.toggle);
router.delete("/:id", controller.remove);

export default router;