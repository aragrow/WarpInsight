// frontend/src/pages/NotFoundPage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
        background: 'linear-gradient(180deg,#f7fbff,#eef6ff)'
      }}
      role="main"
    >
      <div style={{ maxWidth: 720, textAlign: 'center', padding: '2rem', borderRadius: 8 }}>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', margin: 0 }}>404</h1>
        <h2 style={{ marginTop: '0.5rem' }}>Page not found</h2>
        <p style={{ color: '#444', marginTop: '0.75rem' }}>
          The page you’re looking for doesn’t exist or has been moved. Try returning to the home page or checking the URL.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '0.75rem 1.25rem',
              backgroundColor: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 700
            }}
            aria-label="Return to home"
          >
            Return Home
          </button>

          <button
            onClick={() => window.history.back()}
            style={{
              padding: '0.75rem 1.25rem',
              backgroundColor: '#eef2ff',
              color: '#0b3a8a',
              border: '1px solid #dbe4ff',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600
            }}
            aria-label="Go back"
          >
            Go back
          </button>
        </div>

        <p style={{ marginTop: '1.25rem', color: '#666', fontSize: '0.95rem' }}>
          If you believe this is an error, contact support or try navigating from the site menu.
        </p>
      </div>
    </main>
  );
}