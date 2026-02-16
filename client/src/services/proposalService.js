import api from './api';

export const proposalService = {
  getProposals: async (params = {}) => {
    const response = await api.get('/proposals', { params });
    return response.data;
  },

  getProposal: async (id) => {
    const response = await api.get(`/proposals/${id}`);
    return response.data;
  },

  createProposal: async (data) => {
    const response = await api.post('/proposals', data);
    return response.data;
  },

  reviewProposal: async (id, action, comments) => {
    const response = await api.put(`/proposals/${id}/review`, {
      action,
      comments
    });
    return response.data;
  }
};
