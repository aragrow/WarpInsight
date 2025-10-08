// frontend/src/pages/LoginPage.jsx
// frontend/src/pages/LoginPage.jsx - NEW VERSION WITH ZUSTAND
import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store';  // ✅ Single import for all auth state
import LoginForm from '../components/forms/LoginForm';
import TwoFactorChallenge from '../components/forms/TwoFactorChallenge';
import StatusBanner from '../components/ui/Toast/StatusBanner';
import '../../styles/loginpage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  
  // ✅ SOLUTION: All state from one hook with selector for performance
  const {
    // State
    isAuthenticated,
    requires2FA,
    sessionToken,
    twoFactorMethod,
    availableMethods,
    contactInfo,
    rememberDevice,
    error,
    isLoading,
    
    // Actions
    login,
    verify2FA,
    set2FAMethod,
    toggleRememberDevice,
    clearError,
    resend2FACode
  } = useAuthStore();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  /**
   * Handle login form submission
   * ✅ Much simpler - store handles all the complexity
   */
  const handleLogin = async (email, password, remember) => {
    const result = await login(email, password, remember);
    
    // Store handles all state updates, we just check result
    if (result.success) {
      navigate('/dashboard');
    }
    // Error is already set in store, will display automatically
  };

  /**
   * Handle 2FA verification
   * ✅ No manual state management needed
   */
  const handle2FAVerification = async (code) => {
    const result = await verify2FA(code);
    
    if (result.success) {
      navigate('/dashboard');
    }
    // Error handling automatic
  };

  /**
   * Handle 2FA method change
   * ✅ Store handles the API call
   */
  const handleMethodChange = async (method) => {
    set2FAMethod(method);
    
    // Request new code if switching to email/sms
    if (method === 'email' || method === 'sms') {
      await resend2FACode();
    }
  };

  /**
   * Handle return to login
   * ✅ Store provides centralized reset
   */
  const handleBackToLogin = () => {
    clearError();
    // Could add a reset2FA action if needed
  };

  // ✅ Determine which stage to show based on store state
  const stage = requires2FA ? '2fa' : 'login';

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Logo/Brand */}
        <div className="login-header">
          <h1 className="login-brand">WarpInsight</h1>
          <p className="login-tagline">Secure Access Portal</p>
        </div>

        {/* Error Banner - automatically shows when error exists in store */}
        {error && (
          <StatusBanner
            type="error"
            message={error}
            onDismiss={clearError}  // ✅ Direct action from store
          />
        )}

        {/* Login Stage */}
        {stage === 'login' && (
          <>
            <LoginForm
              onSubmit={handleLogin}
              loading={isLoading}  // ✅ From store
            />

            {/* Additional Links */}
            <div className="login-footer">
              <Link 
                to="/forgot-password" 
                className="login-link"
                aria-label="Reset your password"
              >
                Forgot password?
              </Link>
              <span className="login-divider">•</span>
              <Link 
                to="/create-account" 
                className="login-link"
                aria-label="Create a new WarpInsight account"
              >
                Create account
              </Link>
            </div>
          </>
        )}

        {/* 2FA Challenge Stage */}
        {stage === '2fa' && (
          <TwoFactorChallenge
            method={twoFactorMethod}  // ✅ From store
            availableMethods={availableMethods}  // ✅ From store
            contactInfo={contactInfo}  // ✅ From store
            sessionToken={sessionToken}  // ✅ From store
            onVerify={handle2FAVerification}
            onMethodChange={handleMethodChange}
            onCancel={handleBackToLogin}
            loading={isLoading}  // ✅ From store
          />
        )}

        {/* Back to Welcome */}
        <div className="login-back">
          <Link 
            to="/" 
            className="login-link"
            aria-label="Return to welcome page"
          >
            ← Back to Welcome
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;