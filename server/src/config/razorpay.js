import Razorpay from 'razorpay';
import env from './env.js';
import AppError from '../utils/AppError.js';

let razorpayInstance = null;

export function getRazorpayClient() {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    throw new AppError(
      503,
      'Razorpay Test Mode credentials are not configured on the server',
      'PAYMENT_GATEWAY_NOT_CONFIGURED'
    );
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }

  return razorpayInstance;
}
