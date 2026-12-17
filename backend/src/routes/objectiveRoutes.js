import { Router } from "express";
import * as c from "../controllers/objectiveController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { milestoneSchema, objectiveSchema, updateSchema } from "../validators/objectiveValidator.js";

const router = Router();
router.use(requireAuth);

router.get("/", c.list);
router.get("/:id", c.getById);
router.post("/", validate(objectiveSchema), c.create);
router.put("/:id", validate(objectiveSchema), c.update);
router.delete("/:id", c.remove);
router.post("/:id/updates", validate(updateSchema), c.addUpdate);
router.post("/:id/milestones", validate(milestoneSchema), c.addMilestone);
router.put("/:id/milestones/:milestoneId", validate(milestoneSchema), c.updateMilestone);
router.delete("/:id/milestones/:milestoneId", c.removeMilestone);

export default router;