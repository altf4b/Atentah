import { Router } from "express";
import * as controller from "../controllers/eventController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { eventSchema } from "../validators/eventValidator.js";

const router = Router();
router.use(requireAuth);

router.get("/", controller.list);
router.get("/:id", controller.getById);
router.post("/", validate(eventSchema), controller.create);
router.put("/:id", validate(eventSchema), controller.update);
router.delete("/:id", controller.remove);

export default router;