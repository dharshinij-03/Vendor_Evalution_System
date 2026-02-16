import api from './api';

/**
 * Vendor service
 * Handles all vendor-related API calls
 */
export const vendorService = {
  /**
   * Get all vendors
   */
  getVendors: async () => {
    const response = await api.get('/vendors');
    return response.data;
  },

  /**
   * Get single vendor
   */
  getVendor: async (id) => {
    const response = await api.get(`/vendors/${id}`);
    return response.data;
  },

  /**
   * Create new vendor
   */
  createVendor: async (vendorData) => {
    const response = await api.post('/vendors', vendorData);
    return response.data;
  },

  /**
   * Update vendor
   */
  updateVendor: async (id, vendorData) => {
    const response = await api.put(`/vendors/${id}`, vendorData);
    return response.data;
  },

  /**
   * Delete vendor
   */
  deleteVendor: async (id) => {
    const response = await api.delete(`/vendors/${id}`);
    return response.data;
  },

  /**
   * Get vendor statistics
   */
  getVendorStats: async () => {
    const response = await api.get('/vendors/stats/summary');
    return response.data;
  },
};
