// frontend/src/store/subscriptionStore.js

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import subscriptionService from '../services/subscriptionService';

const useSubscriptionStore = create(
  devtools(
    (set, get) => ({
      // State
      subscription: null,
      plans: [],
      usage: {
        current: 0,
        limit: 0,
        resetDate: null
      },
      isLoading: false,
      error: null,

      // Actions
      setLoading: (isLoading) => set({ isLoading }),
      
      setError: (error) => set({ error }),
      
      clearError: () => set({ error: null }),

      // Fetch available plans
      fetchPlans: async () => {
        set({ isLoading: true, error: null });
        try {
          const plans = await subscriptionService.getPlans();
          set({ plans, isLoading: false });
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Failed to fetch plans',
            isLoading: false 
          });
        }
      },

      // Fetch current subscription
      fetchSubscription: async () => {
        set({ isLoading: true, error: null });
        try {
          const subscription = await subscriptionService.getCurrentSubscription();
          set({ 
            subscription,
            usage: subscription.usage,
            isLoading: false 
          });
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Failed to fetch subscription',
            isLoading: false 
          });
        }
      },

      // Subscribe to a plan
      subscribe: async (planId, paymentMethodId) => {
        set({ isLoading: true, error: null });
        try {
          const subscription = await subscriptionService.subscribe(planId, paymentMethodId);
          set({ 
            subscription,
            usage: subscription.usage,
            isLoading: false 
          });
          return { success: true };
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Subscription failed',
            isLoading: false 
          });
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Change plan
      changePlan: async (newPlanId) => {
        set({ isLoading: true, error: null });
        try {
          const subscription = await subscriptionService.changePlan(newPlanId);
          set({ 
            subscription,
            isLoading: false 
          });
          return { success: true };
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Plan change failed',
            isLoading: false 
          });
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Cancel subscription
      cancelSubscription: async () => {
        set({ isLoading: true, error: null });
        try {
          await subscriptionService.cancelSubscription();
          set((state) => ({ 
            subscription: {
              ...state.subscription,
              cancelAtPeriodEnd: true
            },
            isLoading: false 
          }));
          return { success: true };
        } catch (error) {
          set({ 
            error: error.response?.data?.detail || 'Cancellation failed',
            isLoading: false 
          });
          return { success: false, error: error.response?.data?.detail };
        }
      },

      // Update usage (called after each analysis)
      updateUsage: (analysisCount = 1) => {
        set((state) => ({
          usage: {
            ...state.usage,
            current: state.usage.current + analysisCount
          }
        }));
      },

      // Check if user can perform analysis
      canAnalyze: () => {
        const { usage } = get();
        return usage.current < usage.limit;
      },
    }),
    { name: 'SubscriptionStore' }
  )
);

export default useSubscriptionStore;