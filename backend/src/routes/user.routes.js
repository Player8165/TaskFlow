import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createTeamMemberSchema, userIdParamSchema } from '../validators/auth.validator.js';

const router = Router();

router.use(authenticate);

// Managers and Admins can view team members
router.get('/', authorize('Admin', 'Manager'), userController.listUsers);

// Only Admins can create team members, promote/demote roles, or remove members
router.post('/', authorize('Admin'), validate(createTeamMemberSchema), userController.createUser);
router.patch('/:id/role', authorize('Admin'), validate(userIdParamSchema), userController.updateUserRole);
router.delete('/:id', authorize('Admin'), validate(userIdParamSchema), userController.deleteUser);

export default router;