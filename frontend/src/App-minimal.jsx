// App-minimal.jsx - Minimal Test Version
// Path: frontend/src/App-minimal.jsx
// TEMPORARY FILE FOR DEBUGGING

import React from 'react';

function App() {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#071122',
      color: '#E6F0FF',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
        ✅ WarpInsight is Working!
      </h1>
      <p style={{ fontSize: '1.5rem' }}>
        If you see this message, React is rendering correctly.
      </p>
      <ul style={{ fontSize: '1.2rem', marginTop: '2rem' }}>
        <li>✅ React loaded</li>
        <li>✅ Vite working</li>
        <li>✅ JavaScript executing</li>
      </ul>
    </div>
  );
}

export default App;