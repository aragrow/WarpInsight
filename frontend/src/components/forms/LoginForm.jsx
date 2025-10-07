// frontend/src/components/forms/LoginForm.jsx
import { useState } from 'react';
import CTAButton from '../ui/CTAButton';
import '../../../styles/forms.css';

const LoginForm = ({ onSubmit, loading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  /**
   * Validate form fields
   */
  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();

    if (validate()) {
      onSubmit(email, password, rememberDevice);
    }
  };

  /**
   * Handle input change and clear errors
   */
  const handleInputChange = (field, value) => {
    if (field === 'email') {
      setEmail(value);
    } else if (field === 'password') {
      setPassword(value);
    }

    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="login-form"
      noValidate
      aria-label="Login form"
    >
      <h2 className="form-title">Log in to your account</h2>

      {/* Email Field */}
      <div className="form-group">
        <label htmlFor="email" className="form-label">
          Email address
          <span className="required" aria-label="required">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          className={`form-input ${errors.email ? 'form-input-error' : ''}`}
          value={email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          disabled={loading}
          autoComplete="email"
          required
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && (
          <span 
            id="email-error" 
            className="form-error" 
            role="alert"
          >
            {errors.email}
          </span>
        )}
      </div>

      {/* Password Field */}
      <div className="form-group">
        <label htmlFor="password" className="form-label">
          Password
          <span className="required" aria-label="required">*</span>
        </label>
        <div className="password-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            className={`form-input ${errors.password ? 'form-input-error' : ''}`}
            value={password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            disabled={loading}
            autoComplete="current-password"
            required
            aria-required="true"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            disabled={loading}
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        {errors.password && (
          <span 
            id="password-error" 
            className="form-error" 
            role="alert"
          >
            {errors.password}
          </span>
        )}
      </div>

      {/* Remember Device Checkbox */}
      <div className="form-group form-checkbox-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            id="rememberDevice"
            name="rememberDevice"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            disabled={loading}
          />
          <span className="checkbox-text">
            Remember this device for 30 days
          </span>
        </label>
        <p className="form-hint">
          You won't need to verify your identity on this device for 30 days
        </p>
      </div>

      {/* Submit Button */}
      <CTAButton
        type="submit"
        variant="primary"
        fullWidth
        loading={loading}
        disabled={loading}
        aria-label="Log in to your account"
      >
        {loading ? 'Logging in...' : 'Log in'}
      </CTAButton>
    </form>
  );
};

export default LoginForm;