// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import CreateAccountPage from './pages/CreateAccountPage';
import RequestInfoPage from './pages/RequestInfoPage';
import RequestDemoPage from './pages/RequestDemoPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import ToastContainer from './components/ui/Toast/ToastContainer';
// Protected Pages (will create these later)
// import DashboardPage from './pages/DashboardPage';
// import SettingsPage from './pages/SettingsPage';

// Styles
import '../styles/variables.css';
import '../styles/base.css';
import '../styles/accessibility.css';

function App() {
  return (
    <Router>
      <ToastContainer />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<WelcomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/create-account" element={<CreateAccountPage />} />
          <Route path="/request-info" element={<RequestInfoPage />} />
          <Route path="/request-demo" element={<RequestDemoPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <div>Dashboard (Protected)</div>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <div>Settings (Protected)</div>
              </ProtectedRoute>
            } 
          />

          {/* 404 Not Found */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
    </Router>
  );
}

const NotFoundPage = () => (
  <div style={{ 
    minHeight: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center' 
  }}>
    <div style={{ textAlign: 'center' }}>
      <h1>404</h1>
      <p>Page not found</p>
      <a href="/">Go Home</a>
    </div>
  </div>
);

export default App;