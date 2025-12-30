import api from './api';

export const groupsService = {
  // Get all groups for current user
  getGroups: async () => {
    try {
      const response = await api.get('/groups');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get groups' };
    }
  },

  // Get group details
  getGroup: async (groupId) => {
    try {
      const response = await api.get(`/groups/${groupId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get group' };
    }
  },

  // Create a new group (Admin only)
  createGroup: async (groupData) => {
    try {
      const response = await api.post('/groups', groupData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create group' };
    }
  },
};

