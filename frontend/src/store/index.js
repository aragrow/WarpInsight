// frontend/src/store/index.js
// Central barrel export for all Zustand stores
// This file re-exports all stores from one convenient location

// Core stores for MVP
export { default as useAuthStore } from './authStore';
export { default as useAnalysisStore } from './analysisStore';
export { default as useSubscriptionStore } from './subscriptionStore';
export { default as useUIStore } from './uiStore';

// Future stores (Phase 3)
// export { default as useChatStore } from './chatStore';

// Helper to reset all stores (useful for logout or testing)
export const resetAllStores = () => {
  const { useAuthStore, useAnalysisStore, useSubscriptionStore, useUIStore } = require('./index');
  
  // Reset each store to initial state
  useAuthStore.getState().reset?.();
  useAnalysisStore.getState().reset?.();
  useSubscriptionStore.getState().reset?.();
  useUIStore.getState().reset?.();
};