// frontend/src/components/ui/CTAButton.jsx
import React from 'react';
import '../../../styles/components.css';

/**
 * CTA Button Component
 * Reusable button with multiple variants and states
 * 
 * @param {string} variant - Button style: 'primary' | 'secondary' | 'ghost'
 * @param {boolean} fullWidth - Make button full width
 * @param {boolean} loading - Show loading state
 * @param {boolean} disabled - Disable button
 * @param {string} type - Button type: 'button' | 'submit' | 'reset'
 * @param {function} onClick - Click handler
 * @param {React.ReactNode} children - Button content
 */
const CTAButton = ({
  variant = 'primary',
  fullWidth = false,
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  children,
  ...props
}) => {
  const buttonClasses = [
    'cta-button',
    `cta-button-${variant}`,
    fullWidth && 'cta-button-full',
    loading && 'cta-button-loading',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="cta-button-spinner" aria-hidden="true">
          <svg
            className="spinner"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className="spinner-circle"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
          </svg>
        </span>
      )}
      <span className={loading ? 'cta-button-text-loading' : ''}>
        {children}
      </span>
    </button>
  );
};

export default CTAButton;