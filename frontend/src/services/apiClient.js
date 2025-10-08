// frontend/src/services/apiClient.js
// FIXED VERSION - No duplicate exports
import axios from 'axios';

/**
 * API Client Configuration
 * Axios instance with automatic token handling and refresh
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==================== TOKEN MANAGEMENT ====================
// Moved here to avoid circular dependency with authService

/**
 * Get access token from localStorage
 * @returns {string|null}
 */
const getAccessToken = () => {
  return localStorage.getItem('access_token');
};

/**
 * Get refresh token from localStorage
 * @returns {string|null}
 */
const getRefreshToken = () => {
  return localStorage.getItem('refresh_token');
};

/**
 * Store session tokens
 * @param {string} accessToken
 * @param {string} refreshToken
 */
const setTokens = (accessToken, refreshToken) => {
  localStorage.setItem('access_token', accessToken);
  if (refreshToken) {
    localStorage.setItem('refresh_token', refreshToken);
  }
};

/**
 * Clear session tokens
 */
const clearTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

// ==================== REQUEST INTERCEPTOR ====================

apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add correlation ID for tracing
    config.headers['X-Correlation-ID'] = generateCorrelationId();
    
    // Add timestamp for debugging
    config.metadata = { startTime: new Date() };
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==================== RESPONSE INTERCEPTOR ====================

let isRefreshing = false;
let failedQueue = [];

/**
 * Process queued requests after token refresh
 */
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => {
    // Log response time in development
    if (import.meta.env.DEV && response.config.metadata) {
      const duration = new Date() - response.config.metadata.startTime;
      console.log(`[API] ${response.config.method.toUpperCase()} ${response.config.url} - ${duration}ms`);
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // ==================== NETWORK ERRORS ====================
    if (!error.response) {
      // Network error (no internet, timeout, etc.)
      console.error('[API] Network error:', error.message);
      
      return Promise.reject({
        message: 'Network error. Please check your internet connection.',
        code: 'NETWORK_ERROR',
        originalError: error
      });
    }

    // ==================== 401 UNAUTHORIZED (Token Refresh) ====================
    if (error.response.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue the request while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = getRefreshToken();
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Call refresh endpoint directly (avoid circular dependency)
        const response = await axios.post(
          `${API_BASE_URL}/api/v1/auth/refresh`,
          { refreshToken },
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        const { token: newAccessToken, refreshToken: newRefreshToken } = response.data;
        
        // Store new tokens
        setTokens(newAccessToken, newRefreshToken);
        
        // Process queued requests
        processQueue(null, newAccessToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
        
      } catch (refreshError) {
        // Refresh failed - clear tokens and redirect to login
        processQueue(refreshError, null);
        clearTokens();
        
        // Redirect to login (only if not already there)
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login?session_expired=true';
        }
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // ==================== OTHER ERRORS ====================
    
    // Log errors in development
    if (import.meta.env.DEV) {
      console.error('[API] Error:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url,
        method: error.config?.method
      });
    }

    return Promise.reject(error);
  }
);

// ==================== HELPER FUNCTIONS ====================

/**
 * Generate correlation ID for request tracing
 * @returns {string} Correlation ID
 */
function generateCorrelationId() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
const checkAuthenticated = () => {
  return !!getAccessToken();
};

/**
 * Manually set tokens (used by authService after login)
 * @param {string} accessToken
 * @param {string} refreshToken
 */
const setAuthTokens = (accessToken, refreshToken) => {
  setTokens(accessToken, refreshToken);
};

/**
 * Manually clear tokens (used by authService after logout)
 */
const clearAuthTokens = () => {
  clearTokens();
};

/**
 * Get current access token (used by authService)
 * @returns {string|null}
 */
const getCurrentToken = () => {
  return getAccessToken();
};

/**
 * Get current refresh token (used by authService)
 * @returns {string|null}
 */
const getCurrentRefreshToken = () => {
  return getRefreshToken();
};

// ==================== EXPORTS ====================

export default apiClient;

// Export helper functions for use in other services
// FIXED: Only export each function once
export {
  checkAuthenticated as isAuthenticated,
  setAuthTokens,
  clearAuthTokens,
  getCurrentToken,
  getCurrentRefreshToken
};