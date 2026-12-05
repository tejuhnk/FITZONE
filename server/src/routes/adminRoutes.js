import { Router } from 'express';
import {
  getAdminStats,
  getAdminUsers,
  updateAdminUserStatus,
  getAdminMemberships,
  getAdminPayments,
} from '../controllers/adminController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAdminUsers);
router.patch('/users/:id', updateAdminUserStatus);
router.get('/memberships', getAdminMemberships);
router.get('/payments', getAdminPayments);

export default router;
