// frontend/src/components/forms/OTPInput.jsx
import { forwardRef } from 'react';
import '../../../styles/forms.css';

/**
 * Single-field OTP Input Component
 * More accessible than multi-field approach
 */
const OTPInput = forwardRef(({
  id,
  value = '',
  onChange,
  length = 6,
  disabled = false,
  error = null,
  ...props
}, ref) => {
  /**
   * Handle input change
   */
  const handleChange = (e) => {
    const newValue = e.target.value.replace(/\D/g, '').slice(0, length);
    onChange(newValue);
  };

  /**
   * Handle paste
   */
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pastedData);
  };

  /**
   * Handle key down for better UX
   */
  const handleKeyDown = (e) => {
    // Allow: backspace, delete, tab, escape, enter
    if ([8, 9, 13, 27, 46].includes(e.keyCode)) {
      return;
    }
    
    // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if ((e.ctrlKey || e.metaKey) && [65, 67, 86, 88].includes(e.keyCode)) {
      return;
    }
    
    // Ensure it's a number
    if (e.keyCode < 48 || (e.keyCode > 57 && e.keyCode < 96) || e.keyCode > 105) {
      e.preventDefault();
    }
  };

  return (
    <div className="otp-input-container">
      <input
        ref={ref}
        type="text"
        id={id}
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        maxLength={length}
        value={value}
        onChange={handleChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className={`otp-input ${error ? 'otp-input-error' : ''}`}
        placeholder="000000"
        aria-invalid={!!error}
        {...props}
      />
      <div className="otp-input-hint" aria-live="polite">
        {value.length}/{length} digits
      </div>
    </div>
  );
});

OTPInput.displayName = 'OTPInput';

export default OTPInput