import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  taskIdParamSchema,
  listTasksQuerySchema,
  createCommentSchema,
} from '../validators/task.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', validate(createTaskSchema), taskController.createTask);
router.get('/', validate(listTasksQuerySchema), taskController.listTasks);
router.get('/:id', validate(taskIdParamSchema), taskController.getTaskById);
router.put('/:id', validate(updateTaskSchema), taskController.updateTask);
router.patch('/:id/status', validate(updateTaskStatusSchema), taskController.updateTaskStatus);
router.delete('/:id', validate(taskIdParamSchema), taskController.deleteTask);

// Comments & read-only Activity History
router.post('/:id/comments', validate(createCommentSchema), taskController.addComment);
router.get('/:id/comments', validate(taskIdParamSchema), taskController.listComments);
router.get('/:id/activity', validate(taskIdParamSchema), taskController.listActivity);

export default router;