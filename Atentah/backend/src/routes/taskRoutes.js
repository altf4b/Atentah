import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import {
  checklistItemSchema,
  createTaskSchema,
  updateOrderSchema,
  updateStatusSchema,
  updateTaskSchema,
} from '../validators/taskValidators.js';
import {
  addChecklistItem,
  destroy,
  editChecklistItem,
  index,
  removeChecklistItem,
  show,
  store,
  toggleChecklistItemHandler,
  update,
  updateOrder,
  updateStatus,
} from '../controllers/taskController.js';

const router = Router();
router.use(authMiddleware);

router.get('/', index);
router.post('/', validateBody(createTaskSchema), store);
router.get('/:id', show);
router.put('/:id', validateBody(updateTaskSchema), update);
router.patch('/:id/status', validateBody(updateStatusSchema), updateStatus);
router.patch('/:id/order', validateBody(updateOrderSchema), updateOrder);
router.delete('/:id', destroy);

// Checklist (sempre aninhado na tarefa: uma única verificação de propriedade)
router.post('/:id/checklist', validateBody(checklistItemSchema), addChecklistItem);
router.put('/:id/checklist/:itemId', validateBody(checklistItemSchema), editChecklistItem);
router.patch('/:id/checklist/:itemId/toggle', toggleChecklistItemHandler);
router.delete('/:id/checklist/:itemId', removeChecklistItem);

export default router;
