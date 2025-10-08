// frontend/src/services/chatService.js
import apiClient from './apiClient';

const chatService = {
  async sendMessage(message, conversationId = null) {
    const response = await apiClient.post('/chat/message', {
      message,
      conversation_id: conversationId
    });
    return response.data;
  },

  async getConversation(conversationId) {
    const response = await apiClient.get(`/chat/conversations/${conversationId}`);
    return response.data;
  },

  async getConversations() {
    const response = await apiClient.get('/chat/conversations');
    return response.data;
  },

  async deleteConversation(conversationId) {
    await apiClient.delete(`/chat/conversations/${conversationId}`);
  }
};

export default chatService;