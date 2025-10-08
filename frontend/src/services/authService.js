// frontend/src/services/authService.js
// UPDATED VERSION - Works with fixed apiClient.js (no circular dependency)
import apiClient, { 
  setAuthTokens, 
  clearAuthTokens, 
  getCurrentToken, 
  getCurrentRefreshToken,
  isAuthenticated as checkAuth 
} from './apiClient';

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
      
      // If login successful (no 2FA), store tokens
      if (response.data.token) {
        this.setSession(response.data.token, response.data.refreshToken);
      }
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @param {string} userData.name - Full name
   * @param {string} userData.email - Email address
   * @param {string} userData.password - Password
   * @returns {Promise<Object>} User data and tokens
   */
  async register(userData) {
    try {
      const response = await apiClient.post('/api/v1/auth/register', userData);
      
      // Auto-login after registration
      if (response.data.token) {
        this.setSession(response.data.token, response.data.refreshToken);
      }
      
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
      
      // Store session token after successful 2FA
      if (response.data.token) {
        this.setSession(response.data.token, response.data.refreshToken);
      }
      
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Resend 2FA code
   * @param {string} sessionToken - Session token
   * @param {string} method - 2FA method ('email' | 'sms')
   * @returns {Promise<Object>} Response with contact info
   */
  async resend2FACode(sessionToken, method) {
    try {
      const response = await apiClient.post('/api/v1/auth/2fa/resend', {
        session_token: sessionToken,
        method
      });
      return response.data;
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Get current user profile
   * @returns {Promise<Object>} User data
   */
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/api/v1/auth/me');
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
   * Change password (for authenticated users)
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Success message
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await apiClient.post('/api/v1/auth/change-password', {
        currentPassword,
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
      // Call logout endpoint (best effort)
      await apiClient.post('/api/v1/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with local logout even if API call fails
    } finally {
      this.clearSession();
    }
  }

  /**
   * Refresh access token
   * NOTE: This is now handled automatically by apiClient.js interceptor
   * Kept here for backwards compatibility
   * @returns {Promise<string>} New access token
   */
  async refreshToken() {
    // Token refresh is now handled automatically in apiClient.js
    // This method is kept for backwards compatibility but should not be called directly
    console.warn('authService.refreshToken() is deprecated. Token refresh happens automatically.');
    
    try {
      const refreshToken = this.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await apiClient.post('/api/v1/auth/refresh', {
        refreshToken
      });
      
      if (response.data.token) {
        this.setSession(response.data.token, response.data.refreshToken);
        return response.data.token;
      }
      
      throw new Error('No token in refresh response');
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
    setAuthTokens(token, refreshToken);
  }

  /**
   * Clear session tokens
   */
  clearSession() {
    clearAuthTokens();
  }

  /**
   * Get access token
   * @returns {string|null} Access token
   */
  getAccessToken() {
    return getCurrentToken();
  }

  /**
   * Get refresh token
   * @returns {string|null} Refresh token
   */
  getRefreshToken() {
    return getCurrentRefreshToken();
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return checkAuth();
  }

  /**
   * Handle authentication errors
   * @param {Error} error - Error object
   * @returns {Error} Formatted error
   */
  handleAuthError(error) {
    // Handle network errors
    if (error.code === 'NETWORK_ERROR') {
      return new Error(error.message || 'Network error. Please check your connection.');
    }

    // Handle HTTP errors
    if (error.response) {
      const { status, data } = error.response;
      
      // Extract error message from various possible formats
      const errorMessage = data?.detail || data?.message || data?.error;
      
      switch (status) {
        case 400:
          return new Error(errorMessage || 'Invalid request. Please check your input.');
        
        case 401:
          return new Error(errorMessage || 'Invalid email or password. Please try again.');
        
        case 403:
          return new Error(errorMessage || 'Access forbidden. Please contact support.');
        
        case 404:
          return new Error(errorMessage || 'Resource not found.');
        
        case 409:
          return new Error(errorMessage || 'Email already exists. Please use a different email.');
        
        case 422:
          return new Error(errorMessage || 'Validation error. Please check your input.');
        
        case 429:
          return new Error(errorMessage || 'Too many requests. Please try again later.');
        
        case 500:
          return new Error('Server error. Please try again later.');
        
        case 503:
          return new Error('Service temporarily unavailable. Please try again later.');
        
        default:
          return new Error(errorMessage || 'An error occurred. Please try again.');
      }
    }
    
    // Generic error fallback
    return new Error(error.message || 'An unexpected error occurred. Please try again.');
  }
}

// Export singleton instance
const authService = new AuthService();
export default authService;