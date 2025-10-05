// src/pages/WelcomePage.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/welcome.css';

export default function WelcomePage() {
  return (
    <div className="welcome-root">
        <div className="hero-inner" id="main-content">  
          <p className="subheadline">
            Embark on a mission to discover, understand, and optimize your site content.
            Fast, secure, and accessible — with an AI co‑pilot built for your data.
          </p>
          <div className="cta-row" role="region" aria-label="Primary actions">
            <Link className="btn primary" to="/request-demo" aria-label="Open scheduler: request a demo">
              Request a demo
            </Link>
            <Link className="btn secondary" to="/request-info" aria-label="Open form: request more information">
              Request more info
            </Link>
          </div>

          <div className="feature-spotlight" aria-hidden="false">
            <ul>
              <li>Analyze URLs, sitemaps or CSV uploads</li>
              <li>Accessible UI (WCAG 2.1 AA)</li>
              <li>AI-powered insights and trends</li>
            </ul>
          </div>
        </div>
      <main>
        {/* For a small welcome we keep the rest minimal; dashboard is behind login */}
      </main>
    </div>
  );
}