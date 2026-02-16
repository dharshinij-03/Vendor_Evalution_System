import api from './api';

export const requirementService = {
  getRequirements: async (params = {}) => {
    const response = await api.get('/requirements', { params });
    return response.data;
  },

  getRequirement: async (id) => {
    const response = await api.get(`/requirements/${id}`);
    return response.data;
  },

  createRequirement: async (data) => {
    const response = await api.post('/requirements', data);
    return response.data;
  },

  updateRequirement: async (id, data) => {
    const response = await api.put(`/requirements/${id}`, data);
    return response.data;
  },

  deleteRequirement: async (id) => {
    const response = await api.delete(`/requirements/${id}`);
    return response.data;
  }
};
