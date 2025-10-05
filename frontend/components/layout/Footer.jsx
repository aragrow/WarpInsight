// Footer.jsx - WarpInsight Footer Component
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-content">
          {/* Copyright */}
          <div className="footer-text">
            <p>© {currentYear} WarpInsight. All rights reserved.</p>
          </div>
          
          {/* Footer Links */}
          <ul className="footer-links" role="list">
            <li>
              <Link 
                to="/privacy" 
                className="footer-link"
                aria-label="View privacy policy"
              >
                Privacy Policy
              </Link>
            </li>
            
            <li>
              <Link 
                to="/terms" 
                className="footer-link"
                aria-label="View terms of service"
              >
                Terms of Service
              </Link>
            </li>
            
            <li>
              <Link 
                to="/accessibility" 
                className="footer-link"
                aria-label="View accessibility statement"
              >
                Accessibility
              </Link>
            </li>
            
            <li>
              <Link 
                to="/contact" 
                className="footer-link"
                aria-label="Contact support"
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;