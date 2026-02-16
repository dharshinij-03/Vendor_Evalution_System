import api from './api';

export const agreementService = {
  getAgreements: async (params = {}) => {
    const response = await api.get('/agreements', { params });
    return response.data;
  },

  getAgreement: async (id) => {
    const response = await api.get(`/agreements/${id}`);
    return response.data;
  },

  createAgreement: async (data) => {
    const response = await api.post('/agreements', data);
    return response.data;
  },

  sendAgreement: async (id) => {
    const response = await api.put(`/agreements/${id}/send`);
    return response.data;
  },

  acceptAgreement: async (id, signatureName) => {
    const response = await api.put(`/agreements/${id}/accept`, { signatureName });
    return response.data;
  },

  signAgreement: async (id) => {
    const response = await api.put(`/agreements/${id}/sign`);
    return response.data;
  },

  requestNegotiation: async (id, comment) => {
    const response = await api.put(`/agreements/${id}/negotiate`, { comment });
    return response.data;
  },

  updateAgreement: async (id, data) => {
    const response = await api.put(`/agreements/${id}`, data);
    return response.data;
  }
};
