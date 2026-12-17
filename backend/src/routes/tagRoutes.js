import { Router } from "express";
import * as controller from "../controllers/tagController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { tagSchema } from "../validators/tagValidator.js";

const router = Router();
router.use(requireAuth);

router.get("/", controller.list);
router.post("/", validate(tagSchema), controller.create);
router.put("/:id", validate(tagSchema), controller.update);
router.delete("/:id", controller.remove);

export default router;