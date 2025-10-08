// frontend/src/hooks/useAuth.js

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';

export const useAuth = (requireAuth = false) => {
  const navigate = useNavigate();
  const { isAuthenticated, user, isLoading } = useAuthStore();

  useEffect(() => {
    if (requireAuth && !isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [requireAuth, isAuthenticated, isLoading, navigate]);

  return { isAuthenticated, user, isLoading };
};

export const useRequireAuth = () => {
  return useAuth(true);
};