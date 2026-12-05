import { Router } from 'express';
import {
  getCurrentMembership,
  getMembershipHistory,
} from '../controllers/membershipController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/current', requireAuth, getCurrentMembership);
router.get('/history', requireAuth, getMembershipHistory);

export default router;
