// App.jsx - WarpInsight Main Application Component
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Pages
import WelcomePage from './pages/WelcomePage';
import RequestInfoPage from './pages/RequestInfoPage';
import RequestDemoPage from './pages/RequestDemoPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import LoginPage from './pages/LoginPage';
import CreateAccountPage from './pages/CreateAccountPage';
import NotFoundPage from './pages/NotFoundPage';
import Layout from '../components/Layout';

// Import Styles
import '../styles/variables.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/accessibility.css';
import '../styles/welcome.css';

function App() {
  return (
    
    <Router>
      <Layout title="WarpInsight — Discover the final frontier — your data.">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<WelcomePage />} />
          <Route path="/request-info" element={<RequestInfoPage />} />
          <Route path="/request-demo" element={<RequestDemoPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/create-account" element={<CreateAccountPage />} />
          
          {/* Placeholder routes for footer links */}
          <Route path="/privacy" element={<PlaceholderPage title="Privacy Policy" />} />
          <Route path="/terms" element={<PlaceholderPage title="Terms of Service" />} />
          <Route path="/accessibility" element={<PlaceholderPage title="Accessibility Statement" />} />
          <Route path="/contact" element={<PlaceholderPage title="Contact Us" />} />
          
          {/* 404 Not Found */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </Router>

  );
}

// Temporary placeholder component for routes not yet implemented
const PlaceholderPage = ({ title }) => {
  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-4xl)', minHeight: '100vh' }}>
      <h1>{title}</h1>
      <p>This page is under construction. Please check back later.</p>
      <a href="/" className="btn btn-primary" style={{ marginTop: 'var(--spacing-lg)' }}>
        Return to Home
      </a>
    </div>
  );
};

export default App;