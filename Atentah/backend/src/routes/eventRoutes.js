import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import { createEventSchema, updateEventSchema } from '../validators/eventValidators.js';
import { destroy, index, show, store, update } from '../controllers/eventController.js';

const router = Router();
router.use(authMiddleware);

router.get('/', index);
router.post('/', validateBody(createEventSchema), store);
router.get('/:id', show);
router.put('/:id', validateBody(updateEventSchema), update);
router.delete('/:id', destroy);

export default router;
