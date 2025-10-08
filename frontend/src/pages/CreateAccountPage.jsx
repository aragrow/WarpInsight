// frontend/src/pages/CreateAccountPage.jsx
// FIXED VERSION - Uses authService properly
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';

export default function CreateAccountPage() {
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const validate = () => {
    if (!name.trim()) return 'Please enter your name.';
    if (!email.trim()) return 'Please enter an email.';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Please enter a valid email address.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirm) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    console.log('Form submitted'); // Debug log

    const validationError = validate();
    if (validationError) {
      console.log('Validation error:', validationError); // Debug log
      setError(validationError);
      return;
    }

    setLoading(true);
    console.log('Calling authService.register...'); // Debug log

    try {
      // Use authService instead of fetch
      const result = await authService.register({
        name: name.trim(),
        email: email.trim(),
        password: password
      });

      console.log('Registration successful:', result); // Debug log

      setSuccessMsg('Account created successfully! Redirecting...');
      
      // Redirect to dashboard after successful registration
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);

    } catch (err) {
      console.error('Registration error:', err); // Debug log
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem', 
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      background: 'linear-gradient(135deg, #f7fbff 0%, #eef6ff 100%)'
    }}>
      <div style={{ 
        maxWidth: 520, 
        width: '100%',
        background: '#fff', 
        padding: '2rem', 
        borderRadius: 8, 
        boxShadow: '0 6px 18px rgba(7,17,34,0.06)' 
      }}>
        <h1 style={{ marginTop: 0, color: '#071122' }}>Create an account</h1>
        <p style={{ color: '#555', marginBottom: '1.5rem' }}>
          Start using WarpInsight — create your account below.
        </p>

        <form onSubmit={handleSubmit} noValidate aria-label="Create account form">
          {/* Error Message */}
          {error && (
            <div 
              role="alert" 
              style={{ 
                background: '#ffe6e6', 
                color: '#900', 
                padding: '0.75rem', 
                borderRadius: 6, 
                marginBottom: '1rem',
                border: '1px solid #ffcccc'
              }}
            >
              {error}
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div 
              role="status" 
              style={{ 
                background: '#e6ffed', 
                color: '#084', 
                padding: '0.75rem', 
                borderRadius: 6, 
                marginBottom: '1rem',
                border: '1px solid #b3e6c0'
              }}
            >
              {successMsg}
            </div>
          )}

          {/* Full Name */}
          <div style={{ marginBottom: '1rem' }}>
            <label 
              htmlFor="name" 
              style={{ 
                display: 'block', 
                fontWeight: 600, 
                marginBottom: 6,
                color: '#333'
              }}
            >
              Full name
            </label>
            <input 
              id="name" 
              type="text"
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              disabled={loading}
              required 
              autoComplete="name"
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: 6, 
                border: '1px solid #ddd',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }} 
            />
          </div>

          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label 
              htmlFor="email" 
              style={{ 
                display: 'block', 
                fontWeight: 600, 
                marginBottom: 6,
                color: '#333'
              }}
            >
              Email
            </label>
            <input 
              id="email" 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              disabled={loading}
              required 
              autoComplete="email"
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: 6, 
                border: '1px solid #ddd',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }} 
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1rem' }}>
            <label 
              htmlFor="password" 
              style={{ 
                display: 'block', 
                fontWeight: 600, 
                marginBottom: 6,
                color: '#333'
              }}
            >
              Password
            </label>
            <input 
              id="password" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              disabled={loading}
              required 
              autoComplete="new-password"
              minLength={8}
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: 6, 
                border: '1px solid #ddd',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }} 
            />
            <small style={{ color: '#666', fontSize: '0.875rem' }}>
              Must be at least 8 characters
            </small>
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label 
              htmlFor="confirm" 
              style={{ 
                display: 'block', 
                fontWeight: 600, 
                marginBottom: 6,
                color: '#333'
              }}
            >
              Confirm password
            </label>
            <input 
              id="confirm" 
              type="password" 
              value={confirm} 
              onChange={(e) => setConfirm(e.target.value)} 
              disabled={loading}
              required 
              autoComplete="new-password"
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: 6, 
                border: '1px solid #ddd',
                fontSize: '1rem',
                boxSizing: 'border-box'
              }} 
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              width: '100%', 
              padding: '0.9rem', 
              backgroundColor: loading ? '#7aa7ff' : '#007bff', 
              color: '#fff', 
              border: 'none', 
              borderRadius: 6, 
              cursor: loading ? 'not-allowed' : 'pointer', 
              fontWeight: 700,
              fontSize: '1rem',
              transition: 'background-color 0.2s'
            }}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {/* Login Link */}
        <p style={{ marginTop: '1.5rem', textAlign: 'center', color: '#666' }}>
          Already have an account?{' '}
          <Link 
            to="/login" 
            style={{ 
              color: '#007bff', 
              textDecoration: 'none',
              fontWeight: 600
            }}
          >
            Sign in
          </Link>
        </p>

        {/* Back to Home */}
        <p style={{ marginTop: '0.5rem', textAlign: 'center' }}>
          <Link 
            to="/" 
            style={{ 
              color: '#666', 
              textDecoration: 'none',
              fontSize: '0.875rem'
            }}
          >
            ← Back to home
          </Link>
        </p>
      </div>
    </main>
  );
}