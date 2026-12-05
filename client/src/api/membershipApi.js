import axiosClient from './axiosClient.js';

export const membershipApi = {
  getCurrentMembership: () => axiosClient.get('/memberships/current'),
  getMembershipHistory: (page = 1, limit = 10) =>
    axiosClient.get(`/memberships/history?page=${page}&limit=${limit}`),
};
