// frontend/src/services/analysisService.js
import apiClient from './apiClient';

/**
 * Analysis Service
 * Handles all PageSpeed analysis-related API calls
 */
const analysisService = {
  /**
   * Analyze a single URL
   * @param {string} url - URL to analyze
   * @returns {Promise<Object>} Job details with jobId
   */
  async analyzeSingleURL(url) {
    try {
      const response = await apiClient.post('/api/v1/analysis/url', { url });
      return response.data;
    } catch (error) {
      console.error('Analyze single URL error:', error);
      throw error;
    }
  },

  /**
   * Upload CSV file for batch analysis
   * @param {File} file - CSV file containing URLs
   * @returns {Promise<Object>} Job details with jobId
   */
  async uploadCSV(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/api/v1/analysis/csv', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Upload CSV error:', error);
      throw error;
    }
  },

  /**
   * Analyze URLs from a sitemap
   * @param {string} sitemapUrl - URL of the sitemap.xml
   * @returns {Promise<Object>} Job details with jobId
   */
  async analyzeSitemap(sitemapUrl) {
    try {
      const response = await apiClient.post('/api/v1/analysis/sitemap', {
        sitemap_url: sitemapUrl
      });
      return response.data;
    } catch (error) {
      console.error('Analyze sitemap error:', error);
      throw error;
    }
  },

  /**
   * Get all jobs for current user
   * @param {Object} params - Query parameters (status, limit, offset)
   * @returns {Promise<Array>} List of jobs
   */
  async getJobs(params = {}) {
    try {
      const response = await apiClient.get('/api/v1/analysis/jobs', { params });
      return response.data;
    } catch (error) {
      console.error('Get jobs error:', error);
      throw error;
    }
  },

  /**
   * Get specific job by ID
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} Job details with progress
   */
  async getJob(jobId) {
    try {
      const response = await apiClient.get(`/api/v1/analysis/jobs/${jobId}`);
      return response.data;
    } catch (error) {
      console.error('Get job error:', error);
      throw error;
    }
  },

  /**
   * Get job status (lightweight for polling)
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} Job status and progress
   */
  async getJobStatus(jobId) {
    try {
      const response = await apiClient.get(`/api/v1/analysis/jobs/${jobId}/status`);
      return response.data;
    } catch (error) {
      console.error('Get job status error:', error);
      throw error;
    }
  },

  /**
   * Pause a running job
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} Updated job
   */
  async pauseJob(jobId) {
    try {
      const response = await apiClient.post(`/api/v1/analysis/jobs/${jobId}/pause`);
      return response.data;
    } catch (error) {
      console.error('Pause job error:', error);
      throw error;
    }
  },

  /**
   * Resume a paused job
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} Updated job
   */
  async resumeJob(jobId) {
    try {
      const response = await apiClient.post(`/api/v1/analysis/jobs/${jobId}/resume`);
      return response.data;
    } catch (error) {
      console.error('Resume job error:', error);
      throw error;
    }
  },

  /**
   * Cancel a job
   * @param {string} jobId - Job ID
   * @returns {Promise<Object>} Updated job
   */
  async cancelJob(jobId) {
    try {
      const response = await apiClient.post(`/api/v1/analysis/jobs/${jobId}/cancel`);
      return response.data;
    } catch (error) {
      console.error('Cancel job error:', error);
      throw error;
    }
  },

  /**
   * Get analysis results with pagination
   * @param {number} page - Page number (1-indexed)
   * @param {number} pageSize - Results per page
   * @returns {Promise<Object>} Paginated results
   */
  async getResults(page = 1, pageSize = 20) {
    try {
      const response = await apiClient.get('/api/v1/analysis/results', {
        params: { page, page_size: pageSize }
      });
      return response.data;
    } catch (error) {
      console.error('Get results error:', error);
      throw error;
    }
  },

  /**
   * Get single analysis result by ID
   * @param {string} resultId - Result ID
   * @returns {Promise<Object>} Full analysis result with metrics
   */
  async getResult(resultId) {
    try {
      const response = await apiClient.get(`/api/v1/analysis/results/${resultId}`);
      return response.data;
    } catch (error) {
      console.error('Get result error:', error);
      throw error;
    }
  },

  /**
   * Delete a result
   * @param {string} resultId - Result ID
   * @returns {Promise<void>}
   */
  async deleteResult(resultId) {
    try {
      await apiClient.delete(`/api/v1/analysis/results/${resultId}`);
    } catch (error) {
      console.error('Delete result error:', error);
      throw error;
    }
  },

  /**
   * Export results to CSV
   * @param {Array<string>} resultIds - Array of result IDs to export (empty = export all)
   * @returns {Promise<Blob>} CSV file blob
   */
  async exportResults(resultIds = []) {
    try {
      const response = await apiClient.post('/api/v1/analysis/export', 
        { result_ids: resultIds },
        { responseType: 'blob' }
      );
      return response.data;
    } catch (error) {
      console.error('Export results error:', error);
      throw error;
    }
  },

  /**
   * Get analysis statistics for current user
   * @returns {Promise<Object>} Statistics including total analyses, avg scores, etc.
   */
  async getStatistics() {
    try {
      const response = await apiClient.get('/api/v1/analysis/statistics');
      return response.data;
    } catch (error) {
      console.error('Get statistics error:', error);
      throw error;
    }
  },

  /**
   * Resend 2FA code (if user didn't receive it)
   * Note: This might belong in authService, but included here for completeness
   * @param {string} sessionToken - Session token from login
   * @param {string} method - 2FA method (email/sms)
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
      console.error('Resend 2FA code error:', error);
      throw error;
    }
  }
};

export default analysisService;