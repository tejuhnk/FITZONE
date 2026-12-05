import { Router } from 'express';
import {
  getPublicPlans,
  getPublicPlanById,
  getAdminPlans,
  createPlan,
  updatePlan,
  togglePlanStatus,
  deletePlan,
} from '../controllers/planController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Admin plan listing (must precede /:id)
router.get('/admin/all', requireAuth, requireAdmin, getAdminPlans);

// Public plan routes
router.get('/', getPublicPlans);
router.get('/:id', getPublicPlanById);

// Admin plan management routes
router.post('/', requireAuth, requireAdmin, createPlan);
router.patch('/:id', requireAuth, requireAdmin, updatePlan);
router.patch('/:id/status', requireAuth, requireAdmin, togglePlanStatus);
router.delete('/:id', requireAuth, requireAdmin, deletePlan);

export default router;
