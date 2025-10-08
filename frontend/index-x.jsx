// index.jsx - WarpInsight Application Entry Point
// How to run: npm run dev

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './src/App';

// Get root element
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render app
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);