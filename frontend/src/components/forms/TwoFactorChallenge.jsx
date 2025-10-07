// frontend/src/components/forms/TwoFactorChallenge.jsx
import { useState, useEffect, useRef } from 'react';
import authService from '../../services/authService';
import CTAButton from '../ui/CTAButton';
import OTPInput from './OTPInput';
import '../../../styles/forms.css';

const TwoFactorChallenge = ({
  method,
  availableMethods,
  contactInfo,
  sessionToken,
  onVerify,
  onMethodChange,
  onCancel,
  loading
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [codeExpiry, setCodeExpiry] = useState(null);
  const otpInputRef = useRef(null);

  // Set initial expiry time for OTP codes
  useEffect(() => {
    if (method === 'email' || method === 'sms') {
      setCodeExpiry(Date.now() + 5 * 60 * 1000); // 5 minutes
    }
  }, [method]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  // Focus OTP input on mount
  useEffect(() => {
    if (otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, []);

  /**
   * Get method display text
   */
  const getMethodText = () => {
    switch (method) {
      case 'totp':
        return 'Authenticator app';
      case 'email':
        return 'Email';
      case 'sms':
        return 'Text message (SMS)';
      default:
        return 'Two-factor authentication';
    }
  };

  /**
   * Get instruction text
   */
  const getInstructionText = () => {
    switch (method) {
      case 'totp':
        return `Open your Authenticator app and enter the 6-digit code.`;
      case 'email':
        return `A verification code was sent to ${contactInfo}. Code expires in 5:00.`;
      case 'sms':
        return `A verification code was sent to ${contactInfo}. Code expires in 5:00.`;
      default:
        return 'Enter your verification code.';
    }
  };

  /**
   * Handle verification submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!code || code.length !== 6) {
      setError('Please enter a 6-digit code');
      return;
    }

    onVerify(code);
  };

  /**
   * Handle resend code
   */
  const handleResend = async () => {
    if (resendCountdown > 0) return;

    setError(null);
    setResendCountdown(60); // 60 second cooldown

    try {
      await authService.request2FAChallenge(sessionToken, method);
      setCodeExpiry(Date.now() + 5 * 60 * 1000);
      
      // Announce to screen readers
      const message = `New verification code sent to ${contactInfo}`;
      announceToScreenReader(message);
    } catch (err) {
      setError(err.message);
      setResendCountdown(0);
    }
  };

  /**
   * Handle method switch
   */
  const handleSwitchMethod = (newMethod) => {
    setCode('');
    setError(null);
    onMethodChange(newMethod);
  };

  /**
   * Announce message to screen readers
   */
  const announceToScreenReader = (message) => {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  };

  return (
    <div className="two-factor-challenge">
      <h2 className="form-title">Two-Factor Authentication</h2>
      <p className="form-description">{getInstructionText()}</p>

      <form onSubmit={handleSubmit} className="login-form" noValidate>
        {/* OTP Input */}
        <div className="form-group">
          <label htmlFor="otp-code" className="form-label">
            Verification code
            <span className="required" aria-label="required">*</span>
          </label>
          <OTPInput
            ref={otpInputRef}
            id="otp-code"
            value={code}
            onChange={setCode}
            length={6}
            disabled={loading}
            error={error}
            aria-label="Two-factor authentication code"
            aria-describedby={error ? 'otp-error' : 'otp-hint'}
          />
          {error && (
            <span 
              id="otp-error" 
              className="form-error" 
              role="alert"
            >
              {error}
            </span>
          )}
          {!error && (
            <span id="otp-hint" className="form-hint">
              Enter the 6-digit code
            </span>
          )}
        </div>

        {/* Submit Button */}
        <CTAButton
          type="submit"
          variant="primary"
          fullWidth
          loading={loading}
          disabled={loading || code.length !== 6}
          aria-label="Verify authentication code"
        >
          {loading ? 'Verifying...' : 'Verify'}
        </CTAButton>

        {/* Secondary Actions */}
        <div className="two-factor-actions">
          {/* Resend Code (for email/sms only) */}
          {(method === 'email' || method === 'sms') && (
            <button
              type="button"
              className="action-link"
              onClick={handleResend}
              disabled={resendCountdown > 0 || loading}
              aria-label={resendCountdown > 0 
                ? `Resend code available in ${resendCountdown} seconds`
                : 'Resend verification code'
              }
            >
              {resendCountdown > 0 
                ? `Resend code (${resendCountdown}s)` 
                : 'Resend code'
              }
            </button>
          )}

          {/* Switch Method */}
          {availableMethods.length > 1 && (
            <div className="method-switcher">
              <p className="form-hint">Use a different method:</p>
              <div className="method-buttons">
                {availableMethods
                  .filter(m => m !== method)
                  .map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="action-link"
                      onClick={() => handleSwitchMethod(m)}
                      disabled={loading}
                      aria-label={`Switch to ${getMethodName(m)}`}
                    >
                      {getMethodName(m)}
                    </button>
                  ))
                }
              </div>
            </div>
          )}

          {/* Use Backup Code */}
          <button
            type="button"
            className="action-link"
            onClick={() => handleSwitchMethod('backup')}
            disabled={loading}
            aria-label="Use a backup code instead"
          >
            Use a backup code
          </button>

          {/* Cancel */}
          <button
            type="button"
            className="action-link cancel-link"
            onClick={onCancel}
            disabled={loading}
            aria-label="Cancel and return to login"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Method Badge */}
      <div className="method-badge" aria-live="polite">
        Using: {getMethodText()}
      </div>
    </div>
  );
};

/**
 * Helper function to get method display name
 */
const getMethodName = (method) => {
  switch (method) {
    case 'totp':
      return 'Authenticator';
    case 'email':
      return 'Email';
    case 'sms':
      return 'SMS';
    case 'backup':
      return 'Backup code';
    default:
      return method;
  }
};

export default TwoFactorChallenge;