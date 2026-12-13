import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import { createTagSchema, updateTagSchema } from '../validators/tagValidators.js';
import { destroy, index, store, update } from '../controllers/tagController.js';

const router = Router();
router.use(authMiddleware);

router.get('/', index);
router.post('/', validateBody(createTagSchema), store);
router.put('/:id', validateBody(updateTagSchema), update);
router.delete('/:id', destroy);

export default router;
