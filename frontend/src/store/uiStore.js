// frontend/src/store/uiStore.js

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

const useUIStore = create(
  devtools(
    (set) => ({
      // Toast notifications
      toast: null,
      
      // Modals
      modals: {
        login: false,
        createAccount: false,
        subscription: false,
        confirmCancel: false,
      },
      
      // Loading states
      globalLoading: false,
      
      // Theme (for future dark mode)
      theme: 'light',

      // Actions
      showToast: (message, type = 'info', duration = 5000) => {
        set({ toast: { message, type, duration, id: Date.now() } });
        
        // Auto-dismiss
        if (duration > 0) {
          setTimeout(() => {
            set({ toast: null });
          }, duration);
        }
      },
      
      hideToast: () => set({ toast: null }),

      // Modal actions
      openModal: (modalName) => set((state) => ({
        modals: { ...state.modals, [modalName]: true }
      })),
      
      closeModal: (modalName) => set((state) => ({
        modals: { ...state.modals, [modalName]: false }
      })),
      
      closeAllModals: () => set({
        modals: {
          login: false,
          createAccount: false,
          subscription: false,
          confirmCancel: false,
        }
      }),

      // Global loading
      setGlobalLoading: (loading) => set({ globalLoading: loading }),
      
      // Theme toggle
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'light' ? 'dark' : 'light'
      })),
    }),
    { name: 'UIStore' }
  )
);

export default useUIStore;