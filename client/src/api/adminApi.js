import axiosClient from './axiosClient.js';

export const adminApi = {
  getStats: () => axiosClient.get('/admin/stats'),
  getUsers: ({ search = '', page = 1, limit = 15 } = {}) =>
    axiosClient.get('/admin/users', { params: { search, page, limit } }),
  toggleUserStatus: (id, isActive) =>
    axiosClient.patch(`/admin/users/${id}`, { isActive }),
  getMemberships: ({ status = '', search = '', page = 1, limit = 15 } = {}) =>
    axiosClient.get('/admin/memberships', { params: { status, search, page, limit } }),
  getPayments: ({ status = '', search = '', page = 1, limit = 15 } = {}) =>
    axiosClient.get('/admin/payments', { params: { status, search, page, limit } }),
};
