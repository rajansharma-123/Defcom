import api from './api';

export const hqService = {
  // Generate new credentials
  generateCredentials: async (count = 1, expiresInDays = 365) => {
    try {
      const response = await api.post('/hq/generate-credentials', {
        count,
        expiresInDays
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to generate credentials' };
    }
  },

  // Get all credentials
  getCredentials: async (status = 'all', page = 1, limit = 20) => {
    try {
      const response = await api.get(`/hq/credentials?status=${status}&page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get credentials' };
    }
  },

  // Assign credential to user
  assignCredential: async (uniqueId, userId) => {
    try {
      const response = await api.post('/hq/assign-credential', {
        uniqueId,
        userId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to assign credential' };
    }
  },

  // Revoke credential
  revokeCredential: async (uniqueId) => {
    try {
      const response = await api.post('/hq/revoke-credential', {
        uniqueId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to revoke credential' };
    }
  },

  // Login with HQ credential
  loginWithCredential: async (uniqueId, password) => {
    try {
      const response = await api.post('/hq/login-with-credential', {
        uniqueId,
        password
      });
      if (response.data.success && response.data.token) {
        // Store token and user data
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('authToken', response.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Login failed' };
    }
  },
};
