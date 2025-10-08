// frontend/src/hook/useToast.js

import { useUIStore } from '../store';

export const useToast = () => {
  const { showToast } = useUIStore();

  return {
    success: (message, duration) => showToast(message, 'success', duration),
    error: (message, duration) => showToast(message, 'error', duration),
    info: (message, duration) => showToast(message, 'info', duration),
    warning: (message, duration) => showToast(message, 'warning', duration),
  };
};