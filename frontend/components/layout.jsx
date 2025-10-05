import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/layout.css'; // We'll create this CSS next

export default function Layout({ title, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <div className="layout-root">
      <header className="layout-header">
        <div className="title-row">
        <img
          src="/logo.png"
          alt="WarpInsight logo"
          width={250}
          height={194}
          className="site-logo"
          loading="eager"
        />
        <h1 className="layout-title">{title}</h1>
      </div>

        <nav className="layout-nav" aria-label="Primary navigation">
          <button
            className="hamburger"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={toggleMenu}
          >
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
          </button>

          <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <li><Link to="/subscriptions" onClick={() => setMenuOpen(false)}>Subscriptions</Link></li>
            <li><Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link></li>
            <li><Link to="/create-account" onClick={() => setMenuOpen(false)}>Create account</Link></li>
          </ul>
        </nav>
      </header>

      <main className="layout-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}