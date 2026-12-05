import axiosClient from './axiosClient.js';

export const paymentApi = {
  createOrder: (planId) => axiosClient.post('/payments/create-order', { planId }),
  verifyPayment: (payload) => axiosClient.post('/payments/verify', payload),
  reportFailure: (payload) => axiosClient.post('/payments/failure', payload),
  getMyHistory: (page = 1, limit = 10) =>
    axiosClient.get(`/payments/my-history?page=${page}&limit=${limit}`),
};
