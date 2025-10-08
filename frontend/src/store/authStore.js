// frontend/src/store/authStore.js


import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import authService from '../services/authService';

const useAuthStore = create(
  devtools(
    persist(
      (set, get) => ({
        // State
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        
        // 2FA State
        requires2FA: false,
        sessionToken: null,
        twoFactorMethod: null,
        availableMethods: [],
        
        // Remember Device
        rememberDevice: false,
        deviceToken: null,

        // Actions
        setUser: (user) => set({ user, isAuthenticated: !!user }),
        
        setLoading: (isLoading) => set({ isLoading }),
        
        setError: (error) => set({ error }),
        
        clearError: () => set({ error: null }),

        // Login action
        login: async (email, password, rememberDevice = false) => {
          set({ isLoading: true, error: null });
          try {
            const response = await authService.login(email, password, rememberDevice);
            
            // Check if 2FA is required
            if (response.requires_2fa) {
              set({
                requires2FA: true,
                sessionToken: response.session_token,
                availableMethods: response.available_methods,
                twoFactorMethod: response.available_methods[0], // Default to first method
                isLoading: false
              });
              return { requires2FA: true };
            }
            
            // No 2FA required, login complete
            set({
              user: response.user,
              isAuthenticated: true,
              deviceToken: response.device_token,
              isLoading: false
            });
            
            return { success: true };
          } catch (error) {
            set({ 
              error: error.response?.data?.detail || 'Login failed', 
              isLoading: false 
            });
            return { success: false, error: error.response?.data?.detail };
          }
        },

        // Verify 2FA
        verify2FA: async (code) => {
          set({ isLoading: true, error: null });
          try {
            const { sessionToken, twoFactorMethod, rememberDevice } = get();
            const response = await authService.verify2FA(
              sessionToken,
              code,
              twoFactorMethod,
              rememberDevice
            );
            
            set({
              user: response.user,
              isAuthenticated: true,
              deviceToken: response.device_token,
              requires2FA: false,
              sessionToken: null,
              isLoading: false
            });
            
            return { success: true };
          } catch (error) {
            set({ 
              error: error.response?.data?.detail || '2FA verification failed',
              isLoading: false 
            });
            return { success: false, error: error.response?.data?.detail };
          }
        },

        // Set 2FA method
        set2FAMethod: (method) => set({ twoFactorMethod: method }),

        // Toggle remember device
        toggleRememberDevice: () => set((state) => ({ 
          rememberDevice: !state.rememberDevice 
        })),

        // Logout
        logout: async () => {
          set({ isLoading: true });
          try {
            await authService.logout();
            set({
              user: null,
              isAuthenticated: false,
              requires2FA: false,
              sessionToken: null,
              deviceToken: null,
              isLoading: false,
              error: null
            });
          } catch (error) {
            console.error('Logout error:', error);
            // Force logout even if API call fails
            set({
              user: null,
              isAuthenticated: false,
              requires2FA: false,
              sessionToken: null,
              deviceToken: null,
              isLoading: false
            });
          }
        },

        // Refresh user data
        refreshUser: async () => {
          try {
            const user = await authService.getCurrentUser();
            set({ user });
          } catch (error) {
            console.error('Failed to refresh user:', error);
            // If refresh fails, might be logged out
            if (error.response?.status === 401) {
              get().logout();
            }
          }
        },
      }),
      {
        name: 'auth-storage', // localStorage key
        partialize: (state) => ({
          // Only persist these fields
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          deviceToken: state.deviceToken,
        }),
      }
    ),
    { name: 'AuthStore' } // DevTools name
  )
);

export default useAuthStore;