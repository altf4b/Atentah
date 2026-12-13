import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import { createProjectSchema, updateProjectSchema } from '../validators/projectValidators.js';
import { archive, destroy, index, show, store, update } from '../controllers/projectController.js';

const router = Router();
router.use(authMiddleware);

router.get('/', index);
router.post('/', validateBody(createProjectSchema), store);
router.get('/:id', show);
router.put('/:id', validateBody(updateProjectSchema), update);
router.patch('/:id/archive', archive);
router.delete('/:id', destroy);

export default router;
