import { Router } from 'express';
import * as projectController from '../controllers/project.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createProjectSchema,
  updateProjectSchema,
  projectIdParamSchema,
  projectMemberSchema,
  listProjectsQuerySchema,
  projectActivityQuerySchema,
} from '../validators/project.validator.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('Admin', 'Manager'),
  validate(createProjectSchema),
  projectController.createProject
);

router.get('/', validate(listProjectsQuerySchema), projectController.listProjects);

router.get('/:id', validate(projectIdParamSchema), projectController.getProjectById);

router.get(
  '/:id/activity',
  validate(projectActivityQuerySchema),
  projectController.getProjectActivity
);

router.put(
  '/:id',
  authorize('Admin', 'Manager'),
  validate(updateProjectSchema),
  projectController.updateProject
);

router.delete(
  '/:id',
  authorize('Admin', 'Manager'),
  validate(projectIdParamSchema),
  projectController.deleteProject
);

// Member management (Manager/Admin only)
router.post(
  '/:id/members',
  authorize('Admin', 'Manager'),
  validate(projectMemberSchema),
  projectController.addMember
);

router.delete(
  '/:id/members/:userId',
  authorize('Admin', 'Manager'),
  projectController.removeMember
);

export default router;