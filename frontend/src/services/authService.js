// frontend/src/services/authService.js
import apiClient from './apiClient';

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
class AuthService {
  /**
   * Login with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {boolean} rememberDevice - Whether to remember this device
   * @returns {Promise<Object>} Login response with session or 2FA requirement
   */
  async login(email, password, rememberDevice = false) {
    try {
      const response = await apiClient.post('/api/v1/auth/login', {
        email,
        password,
        rememberDevice
      });
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Request 2FA challenge (for Email/SMS OTP)
   * @param {string} sessionToken - Temporary session token from login
   * @param {string} method - 2FA method ('email' | 'sms' | 'totp')
   * @returns {Promise<Object>} Challenge details with masked contact info
   */
  async request2FAChallenge(sessionToken, method) {
    try {
      const response = await apiClient.post('/api/v1/auth/2fa/challenge', {
        sessionToken,
        method
      });
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Verify 2FA code
   * @param {string} sessionToken - Temporary session token
   * @param {string} code - 2FA verification code
   * @param {string} method - 2FA method used
   * @param {boolean} rememberDevice - Remember this device
   * @returns {Promise<Object>} Session token and user data
   */
  async verify2FA(sessionToken, code, method, rememberDevice = false) {
    try {
      const response = await apiClient.post('/api/v1/auth/2fa/verify', {
        sessionToken,
        code,
        method,
        rememberDevice
      });
      
      // Store session token
      if (response.data.token) {
        this.setSession(response.data.token, response.data.refreshToken);
      }
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<Object>} Success message
   */
  async requestPasswordReset(email) {
    try {
      const response = await apiClient.post('/api/v1/auth/forgot-password', {
        email
      });
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Reset password with token
   * @param {string} token - Reset token from email
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Success message
   */
  async resetPassword(token, newPassword) {
    try {
      const response = await apiClient.post('/api/v1/auth/reset-password', {
        token,
        newPassword
      });
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Logout user
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      await apiClient.post('/api/v1/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearSession();
    }
  }

  /**
   * Refresh access token
   * @returns {Promise<string>} New access token
   */
  async refreshToken() {
    try {
      const refreshToken = this.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await apiClient.post('/api/v1/auth/refresh', {
        refreshToken
      });
      
      this.setSession(response.data.token, response.data.refreshToken);
      
      return response.data.token;
    } catch (error) {
      this.clearSession();
      throw this.handleAuthError(error);
    }
  }

  /**
   * Store session tokens
   * @param {string} token - Access token
   * @param {string} refreshToken - Refresh token
   */
  setSession(token, refreshToken) {
    localStorage.setItem('access_token', token);
    
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    }
  }

  /**
   * Clear session tokens
   */
  clearSession() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  /**
   * Get access token
   * @returns {string|null} Access token
   */
  getAccessToken() {
    return localStorage.getItem('access_token');
  }

  /**
   * Get refresh token
   * @returns {string|null} Refresh token
   */
  getRefreshToken() {
    return localStorage.getItem('refresh_token');
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return !!this.getAccessToken();
  }

  /**
   * Handle authentication errors
   * @param {Error} error - Error object
   * @returns {Error} Formatted error
   */
  handleAuthError(error) {
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          return new Error(data.message || 'Invalid email or password. Please try again.');
        case 429:
          return new Error(data.message || 'Too many failed attempts. Please try again later.');
        case 403:
          return new Error(data.message || 'Account locked. Please contact support.');
        default:
          return new Error(data.message || 'An error occurred. Please try again.');
      }
    }
    
    return new Error('Network error. Please check your connection.');
  }
}

export default new AuthService();