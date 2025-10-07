// src/pages/WelcomePage.jsx

import { Link } from 'react-router-dom';
import '../../styles/welcome.css';

export default function WelcomePage() {
  return (
    <div className="welcome-root">
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Navigation Bar */}
      <nav className="welcome-nav" role="navigation" aria-label="Main navigation">
        <div className="nav-container">
          <div className="nav-brand">
            <Link to="/" aria-label="WarpInsight home">
              WarpInsight
            </Link>
          </div>
          <div className="nav-links">
            <Link to="/subscriptions" className="nav-link" aria-label="View subscription plans">
              Subscriptions
            </Link>
            <Link to="/login" className="nav-link" aria-label="Log in to your WarpInsight account">
              Login
            </Link>
            <Link to="/create-account" className="nav-link" aria-label="Create a new WarpInsight account">
              Create account
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section */}
        <section className="hero-section" role="banner" aria-labelledby="hero-headline">
          <div className="hero-inner">
            <h1 id="hero-headline" className="headline">
              WarpInsight helps your discover your website data: the final frontier
            </h1>
            
            <p className="subheadline">
              Embark on a mission to discover, understand, and optimize your site content.
              Fast, secure, and accessible — with an AI co‑pilot built for your data.
            </p>
            
            <div className="cta-row" role="region" aria-label="Primary actions">
              <Link 
                className="btn btn-primary" 
                to="/request-demo" 
                aria-label="Open scheduler: request a demo"
              >
                Request a demo
              </Link>
              <Link 
                className="btn btn-primary" 
                to="/request-info" 
                aria-label="Open form: request more information"
              >
                Request more info
              </Link>
            </div>

            {/* Feature Highlights */}
            <div className="feature-spotlight">
              <h2 className="sr-only">Key Features</h2>
              <ul>
                <li>Analyze URLs, sitemaps or CSV uploads</li>
                <li>Accessible UI (WCAG 2.1 AA compliant)</li>
                <li>AI-powered insights and trends</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Optional: Additional sections can go here */}
      </main>

      {/* Footer */}
      <footer className="welcome-footer" role="contentinfo">
        <p>&copy; {new Date().getFullYear()} ARAGROW,LLC. All rights reserved.</p>
      </footer>
    </div>
  );
}