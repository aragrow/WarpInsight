// frontend/src/App.jsx - WarpInsight Main Application Component
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Pages
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import CreateAccountPage from './pages/CreateAccountPage';
import RequestDemoPage from './pages/RequestDemoPage';
import RequestInfoPage from './pages/RequestInfoPage';   
 
// Import Styles (if they exist at frontend/styles/)
// Comment out any that don't exist yet
import '../styles/variables.css';
import '../styles/base.css';
import '../styles/accessibility.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* Placeholder routes */}
        <Route path="/request-info" element={<RequestInfoPage title="Request Information" />} />
        <Route path="/request-demo" element={<RequestDemoPage title="Request Demo" />} />
        <Route path="/subscriptions" element={<SubscriptionsPage title="Subscriptions" />} />
        <Route path="/create-account" element={<CreateAccountPage title="Create Account" />} />
        
        {/* 404 Not Found */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}

// Temporary placeholder component for routes not yet implemented
const PlaceholderPage = ({ title }) => {
  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #071122 0%, #0a1628 100%)',
      color: '#E6F0FF',
      padding: '2rem'
    }}>
      <h1 style={{ color: '#00E5FF', marginBottom: '1rem' }}>{title}</h1>
      <p style={{ marginBottom: '2rem' }}>This page is under construction. Please check back later.</p>
      <a 
        href="/" 
        style={{
          background: 'linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%)',
          color: '#071122',
          padding: '0.875rem 2rem',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: '600'
        }}
      >
        Return to Home
      </a>
    </div>
  );
};

// Simple 404 page
const NotFoundPage = () => {
  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #071122 0%, #0a1628 100%)',
      color: '#E6F0FF',
      padding: '2rem',
      textAlign: 'center'
    }}>
      <h1 style={{ color: '#FF6B6B', fontSize: '4rem', marginBottom: '1rem' }}>404</h1>
      <h2 style={{ color: '#00E5FF', marginBottom: '1rem' }}>Page Not Found</h2>
      <p style={{ marginBottom: '2rem' }}>The page you're looking for doesn't exist.</p>
      <a 
        href="/" 
        style={{
          background: 'linear-gradient(135deg, #00E5FF 0%, #00B4D8 100%)',
          color: '#071122',
          padding: '0.875rem 2rem',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: '600'
        }}
      >
        Go Home
      </a>
    </div>
  );
};

export default App;