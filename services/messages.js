import api from './api';

export const messagesService = {
  // Send a message
  sendMessage: async (groupId, text, messageType = 'text', mediaUrl = null) => {
    try {
      const response = await api.post('/messages', {
        groupId,
        text,
        messageType,
        mediaUrl
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to send message' };
    }
  },

  // Get messages for a group
  getMessages: async (groupId, page = 1, limit = 50) => {
    try {
      const response = await api.get(`/messages/${groupId}?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get messages' };
    }
  },
};

