// NavBar.jsx - WarpInsight Navigation Component
// Path: frontend/src/components/layout/NavBar.jsx

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { announceToScreenReader } from '../../utils/a11y';
import { ROUTES } from '../../constants/routes';

const NavBar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    announceToScreenReader(
      isMenuOpen ? 'Menu closed' : 'Menu opened',
      'polite'
    );
  };
  
  const closeMenu = () => {
    setIsMenuOpen(false);
  };
  
  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isMenuOpen) {
        closeMenu();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMenuOpen]);
  
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMenuOpen && !e.target.closest('.navbar')) {
        closeMenu();
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMenuOpen]);
  
  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar-container container">
        {/* Logo / Brand */}
        <Link 
          to={ROUTES.HOME}
          className="navbar-brand"
          onClick={closeMenu}
        >
          <span aria-hidden="true">🚀</span>
          WarpInsight
        </Link>
        
        {/* Mobile Menu Toggle */}
        <button
          className="navbar-toggle"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="navbar-menu"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        
        {/* Navigation Links */}
        <ul 
          id="navbar-menu"
          className={`navbar-nav ${isMenuOpen ? 'active' : ''}`}
          role="menubar"
        >

          <li role="none">
            <Link 
              to={ROUTES.HOME}
              className="navbar-link"
              onClick={closeMenu}
              aria-label="Go Home"
              role="menuitem"
            >
              HOME
            </Link>
          </li>

          <li role="none">
            <Link 
              to={ROUTES.SUBSCRIPTIONS}
              className="navbar-link"
              onClick={closeMenu}
              aria-label="View subscription plans"
              role="menuitem"
            >
              Subscriptions
            </Link>
          </li>
          
          <li role="none">
            <Link 
              to={ROUTES.LOGIN}
              className="navbar-link"
              onClick={closeMenu}
              aria-label="Log in to your WarpInsight account"
              role="menuitem"
            >
              Login
            </Link>
          </li>
          
          <li role="none">
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                navigate(ROUTES.CREATE_ACCOUNT);
                closeMenu();
              }}
              aria-label="Create a new WarpInsight account"
              role="menuitem"
            >
              Create Account
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default NavBar;