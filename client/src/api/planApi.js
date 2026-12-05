import axiosClient from './axiosClient.js';

export const planApi = {
  getPublicPlans: () => axiosClient.get('/plans'),
  getPlanById: (id) => axiosClient.get(`/plans/${id}`),
  getAdminPlans: () => axiosClient.get('/plans/admin/all'),
  createPlan: (payload) => axiosClient.post('/plans', payload),
  updatePlan: (id, payload) => axiosClient.patch(`/plans/${id}`, payload),
  togglePlanStatus: (id, isActive) =>
    axiosClient.patch(`/plans/${id}/status`, { isActive }),
  deletePlan: (id) => axiosClient.delete(`/plans/${id}`),
};
