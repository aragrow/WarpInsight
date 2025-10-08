// frontend/src/store/analysisStore.js

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import analysisService from '../services/analysisService';

const useAnalysisStore = create(
  devtools(
    (set, get) => ({
      // State
      jobs: [], // Active jobs
      results: [], // Analysis results
      currentJob: null,
      isLoading: false,
      error: null,
      
      // Pagination
      currentPage: 1,
      totalPages: 1,
      pageSize: 20,

      // Actions
      setLoading: (isLoading) => set({ isLoading }),
      
      setError: (error) => set({ error }),
      
      clearError: () => set({ error: null }),

      // Start single URL analysis
      analyzeSingleURL: async (url) => {
        set({ isLoading: true, error: null });
        try {
          const job = await analysisService.analyzeSingleURL(url);
          set((state) => ({
            jobs: [job, ...state.jobs],
            currentJob: job,
            isLoading: false
          }));
          return { success: true, jobId: job.jobId };
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Analysis failed',
            isLoading: false 
          });
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Upload CSV for batch analysis
      uploadCSV: async (file) => {
        set({ isLoading: true, error: null });
        try {
          const job = await analysisService.uploadCSV(file);
          set((state) => ({
            jobs: [job, ...state.jobs],
            currentJob: job,
            isLoading: false
          }));
          return { success: true, jobId: job.jobId };
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'CSV upload failed',
            isLoading: false 
          });
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Analyze sitemap
      analyzeSitemap: async (sitemapUrl) => {
        set({ isLoading: true, error: null });
        try {
          const job = await analysisService.analyzeSitemap(sitemapUrl);
          set((state) => ({
            jobs: [job, ...state.jobs],
            currentJob: job,
            isLoading: false
          }));
          return { success: true, jobId: job.jobId };
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Sitemap analysis failed',
            isLoading: false 
          });
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Fetch all jobs
      fetchJobs: async () => {
        set({ isLoading: true, error: null });
        try {
          const jobs = await analysisService.getJobs();
          set({ jobs, isLoading: false });
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Failed to fetch jobs',
            isLoading: false 
          });
        }
      },

      // Update job status (called by SSE or polling)
      updateJobStatus: (jobId, updates) => {
        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.jobId === jobId ? { ...job, ...updates } : job
          ),
          currentJob: state.currentJob?.jobId === jobId 
            ? { ...state.currentJob, ...updates }
            : state.currentJob
        }));
      },

      // Fetch results with pagination
      fetchResults: async (page = 1) => {
        set({ isLoading: true, error: null });
        try {
          const response = await analysisService.getResults(page, get().pageSize);
          set({ 
            results: response.results,
            currentPage: response.page,
            totalPages: response.totalPages,
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Failed to fetch results',
            isLoading: false 
          });
        }
      },

      // Pause job
      pauseJob: async (jobId) => {
        try {
          await analysisService.pauseJob(jobId);
          get().updateJobStatus(jobId, { status: 'paused' });
          return { success: true };
        } catch (error) {
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Resume job
      resumeJob: async (jobId) => {
        try {
          await analysisService.resumeJob(jobId);
          get().updateJobStatus(jobId, { status: 'processing' });
          return { success: true };
        } catch (error) {
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Cancel job
      cancelJob: async (jobId) => {
        try {
          await analysisService.cancelJob(jobId);
          set((state) => ({
            jobs: state.jobs.filter((job) => job.jobId !== jobId)
          }));
          return { success: true };
        } catch (error) {
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Clear completed jobs
      clearCompletedJobs: () => {
        set((state) => ({
          jobs: state.jobs.filter((job) => job.status !== 'completed')
        }));
      },
    }),
    { name: 'AnalysisStore' }
  )
);

export default useAnalysisStore;