// index.jsx - Simplified Debug Version
// Path: frontend/src/index.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Simple test component
function TestApp() {
  return (
    <div style={{ 
      padding: '2rem', 
      fontFamily: 'sans-serif',
      color: 'white',
      backgroundColor: '#071122'
    }}>
      <h1>WarpInsight Test</h1>
      <p>If you see this, React is working!</p>
      <p>Current time: {new Date().toLocaleTimeString()}</p>
    </div>
  );
}

// Get root element
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render test app
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

console.log('✅ index.jsx loaded successfully');