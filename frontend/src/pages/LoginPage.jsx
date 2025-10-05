// frontend/src/pages/LoginPage.jsx
import React, { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Simple client-side validation
    if (!email) return setError('Please enter your email.');
    if (!password) return setError('Please enter your password.');

    setLoading(true);
    try {
      // Replace the URL with your real auth endpoint
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, remember }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Login failed (${res.status})`);
      }

      const body = await res.json();
      setSuccessMsg('Signed in successfully.');
      // TODO: Save token / redirect / update auth state
      // e.g., localStorage.setItem('token', body.token);
      // navigate to dashboard: window.location.href = '/dashboard';
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>
      <div style={{ maxWidth: 520, margin: '0 auto', background: '#fff', padding: '2rem', borderRadius: 8, boxShadow: '0 6px 18px rgba(7,17,34,0.08)' }}>
        <h1 style={{ marginTop: 0 }}>Sign in</h1>
        <p style={{ marginTop: 0, color: '#555' }}>Use your WarpInsight account to access the dashboard.</p>

        <form onSubmit={handleSubmit} aria-label="Login form" noValidate>
          {error && (
            <div role="alert" style={{ background: '#ffe6e6', color: '#900', padding: '0.75rem', borderRadius: 6, marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          {successMsg && (
            <div role="status" style={{ background: '#e6ffed', color: '#084', padding: '0.75rem', borderRadius: 6, marginBottom: '1rem' }}>
              {successMsg}
            </div>
          )}

          <label htmlFor="email" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #ddd', marginBottom: '1rem' }}
          />

          <label htmlFor="password" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #ddd', marginBottom: '0.75rem' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                aria-label="Remember me"
              />
              <span>Remember me</span>
            </label>

            <a href="/forgot-password" style={{ color: '#007bff', textDecoration: 'none' }}>
              Forgot password?
            </a>
          </div>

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
              cursor: loading ? 'default' : 'pointer',
              fontWeight: 700,
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', color: '#666' }}>
          New to WarpInsight? <a href="/create-account" style={{ color: '#007bff' }}>Create an account</a>
        </p>
      </div>
    </main>
  );
}