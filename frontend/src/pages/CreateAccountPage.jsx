// frontend/src/pages/CreateAccountPage.jsx
import React, { useState } from 'react';

export default function CreateAccountPage() {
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

    const v = validate();
    if (v) return setError(v);

    setLoading(true);
    try {
      // Replace endpoint with your real registration API
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `Registration failed (${res.status})`);
      }

      setSuccessMsg('Account created successfully. Redirecting to login...');
      // Optionally redirect after a short delay
      setTimeout(() => (window.location.href = '/login'), 1400);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>
      <div style={{ maxWidth: 520, margin: '0 auto', background: '#fff', padding: '2rem', borderRadius: 8, boxShadow: '0 6px 18px rgba(7,17,34,0.06)' }}>
        <h1 style={{ marginTop: 0 }}>Create an account</h1>
        <p style={{ color: '#555' }}>Start using WarpInsight — create your account below.</p>

        <form onSubmit={handleSubmit} noValidate aria-label="Create account form">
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

          <label htmlFor="name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Full name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #ddd', marginBottom: '1rem' }} />

          <label htmlFor="email" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #ddd', marginBottom: '1rem' }} />

          <label htmlFor="password" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #ddd', marginBottom: '1rem' }} />

          <label htmlFor="confirm" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>Confirm password</label>
          <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #ddd', marginBottom: '1rem' }} />

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.9rem', backgroundColor: loading ? '#7aa7ff' : '#007bff', color: '#fff', border: 'none', borderRadius: 6, cursor: loading ? 'default' : 'pointer', fontWeight: 700 }}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', color: '#666' }}>
          Already have an account? <a href="/login" style={{ color: '#007bff' }}>Sign in</a>
        </p>
      </div>
    </main>
  );
}   