// frontend/src/services/subscriptionService.js
import apiClient from './apiClient';

/**
 * Subscription Service
 * Handles all subscription-related API calls
 */
const subscriptionService = {
  /**
   * Get all available subscription plans
   * @returns {Promise<Array>} List of available plans
   */
  async getPlans() {
    try {
      const response = await apiClient.get('/subscriptions/plans');
      return response.data;
    } catch (error) {
      console.error('Get plans error:', error);
      throw error;
    }
  },

  /**
   * Get current user's subscription
   * @returns {Promise<Object>} Current subscription details
   */
  async getCurrentSubscription() {
    try {
      const response = await apiClient.get('/subscriptions/current');
      return response.data;
    } catch (error) {
      console.error('Get current subscription error:', error);
      throw error;
    }
  },

  /**
   * Subscribe to a plan
   * @param {string} planId - Plan ID to subscribe to
   * @param {string} paymentMethodId - Stripe payment method ID
   * @returns {Promise<Object>} Subscription details
   */
  async subscribe(planId, paymentMethodId) {
    try {
      const response = await apiClient.post('/subscriptions/subscribe', {
        plan_id: planId,
        payment_method_id: paymentMethodId
      });
      return response.data;
    } catch (error) {
      console.error('Subscribe error:', error);
      throw error;
    }
  },

  /**
   * Change subscription plan
   * @param {string} newPlanId - New plan ID
   * @returns {Promise<Object>} Updated subscription
   */
  async changePlan(newPlanId) {
    try {
      const response = await apiClient.put('/subscriptions/change-plan', {
        new_plan_id: newPlanId
      });
      return response.data;
    } catch (error) {
      console.error('Change plan error:', error);
      throw error;
    }
  },

  /**
   * Cancel subscription (at period end)
   * @returns {Promise<Object>} Updated subscription
   */
  async cancelSubscription() {
    try {
      const response = await apiClient.post('/subscriptions/cancel');
      return response.data;
    } catch (error) {
      console.error('Cancel subscription error:', error);
      throw error;
    }
  },

  /**
   * Reactivate a cancelled subscription
   * @returns {Promise<Object>} Updated subscription
   */
  async reactivateSubscription() {
    try {
      const response = await apiClient.post('/subscriptions/reactivate');
      return response.data;
    } catch (error) {
      console.error('Reactivate subscription error:', error);
      throw error;
    }
  },

  /**
   * Update payment method
   * @param {string} paymentMethodId - New Stripe payment method ID
   * @returns {Promise<Object>} Updated subscription
   */
  async updatePaymentMethod(paymentMethodId) {
    try {
      const response = await apiClient.put('/subscriptions/payment-method', {
        payment_method_id: paymentMethodId
      });
      return response.data;
    } catch (error) {
      console.error('Update payment method error:', error);
      throw error;
    }
  },

  /**
   * Get usage statistics for current period
   * @returns {Promise<Object>} Usage data
   */
  async getUsage() {
    try {
      const response = await apiClient.get('/subscriptions/usage');
      return response.data;
    } catch (error) {
      console.error('Get usage error:', error);
      throw error;
    }
  },

  /**
   * Get billing history
   * @returns {Promise<Array>} List of invoices
   */
  async getBillingHistory() {
    try {
      const response = await apiClient.get('/subscriptions/invoices');
      return response.data;
    } catch (error) {
      console.error('Get billing history error:', error);
      throw error;
    }
  },

  /**
   * Download invoice PDF
   * @param {string} invoiceId - Invoice ID
   * @returns {Promise<Blob>} PDF blob
   */
  async downloadInvoice(invoiceId) {
    try {
      const response = await apiClient.get(`/subscriptions/invoices/${invoiceId}/pdf`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Download invoice error:', error);
      throw error;
    }
  }
};

export default subscriptionService;