import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  reportFailure,
  getMyPaymentHistory,
} from '../controllers/paymentController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { paymentLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = Router();

router.post('/create-order', requireAuth, paymentLimiter, createOrder);
router.post('/verify', requireAuth, paymentLimiter, verifyPayment);
router.post('/failure', requireAuth, reportFailure);
router.get('/my-history', requireAuth, getMyPaymentHistory);

export default router;
