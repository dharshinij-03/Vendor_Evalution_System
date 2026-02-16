import api from './api';

export const vendorRequestService = {
  getVendorRequests: async (params = {}) => {
    const response = await api.get('/vendor-requests', { params });
    return response.data;
  },

  getVendorRequest: async (id) => {
    const response = await api.get(`/vendor-requests/${id}`);
    return response.data;
  },

  createVendorRequest: async (data) => {
    const response = await api.post('/vendor-requests', data);
    return response.data;
  },

  reviewVendorRequest: async (id, action, rejectionReason) => {
    const response = await api.put(`/vendor-requests/${id}/review`, {
      action,
      rejectionReason
    });
    return response.data;
  },

  linkVendorRequestToUser: async (id) => {
    const response = await api.put(`/vendor-requests/${id}/link-user`);
    return response.data;
  }
};
