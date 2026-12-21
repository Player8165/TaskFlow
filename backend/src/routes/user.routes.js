import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate);

// Managers and Admins can view team members
router.get('/', authorize('Admin', 'Manager'), userController.listUsers);

// Only Admins can promote/demote user roles
router.patch('/:id/role', authorize('Admin'), userController.updateUserRole);

export default router;