// frontend/src/pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';
import LoginForm from '../components/forms/LoginForm';
import TwoFactorChallenge from '../components/forms/TwoFactorChallenge';
import StatusBanner from '../components/ui/Toast/StatusBanner';
import '../../styles/loginpage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  
  // State management
  const [stage, setStage] = useState('login'); // 'login' | '2fa'
  const [sessionToken, setSessionToken] = useState(null);
  const [twoFactorMethod, setTwoFactorMethod] = useState(null);
  const [availableMethods, setAvailableMethods] = useState([]);
  const [contactInfo, setContactInfo] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  /**
   * Handle login form submission
   */
  const handleLogin = async (email, password, remember) => {
    setLoading(true);
    setError(null);
    setRememberDevice(remember);

    try {
      const response = await authService.login(email, password, remember);

      if (response.requires2FA) {
        // 2FA is required
        setSessionToken(response.sessionToken);
        setAvailableMethods(response.methods);
        setTwoFactorMethod(response.methods[0]); // Default to first method
        setContactInfo(response.contactInfo);
        setStage('2fa');
      } else {
        // Direct login success
        authService.setSession(response.token, response.refreshToken);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle 2FA verification
   */
  const handle2FAVerification = async (code) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authService.verify2FA(
        sessionToken,
        code,
        twoFactorMethod,
        rememberDevice
      );

      // Login successful
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  /**
   * Handle 2FA method change
   */
  const handleMethodChange = async (method) => {
    setLoading(true);
    setError(null);
    setTwoFactorMethod(method);

    try {
      // Request new challenge for email/sms
      if (method === 'email' || method === 'sms') {
        const response = await authService.request2FAChallenge(sessionToken, method);
        setContactInfo(response.contactInfo);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle return to login
   */
  const handleBackToLogin = () => {
    setStage('login');
    setSessionToken(null);
    setTwoFactorMethod(null);
    setError(null);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Logo/Brand */}
        <div className="login-header">
          <h1 className="login-brand">WarpInsight</h1>
          <p className="login-tagline">Secure Access Portal</p>
        </div>

        {/* Error Banner */}
        {error && (
          <StatusBanner
            type="error"
            message={error}
            onDismiss={() => setError(null)}
          />
        )}

        {/* Login Stage */}
        {stage === 'login' && (
          <>
            <LoginForm
              onSubmit={handleLogin}
              loading={loading}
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
            method={twoFactorMethod}
            availableMethods={availableMethods}
            contactInfo={contactInfo}
            sessionToken={sessionToken}
            onVerify={handle2FAVerification}
            onMethodChange={handleMethodChange}
            onCancel={handleBackToLogin}
            loading={loading}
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