// Hero.jsx - WarpInsight Hero Component
// Path: frontend/src/components/hero/Hero.jsx

import React, { useEffect, useRef, forwardRef } from 'react';
import { prefersReducedMotion } from '../../utils/a11y';

const Hero = forwardRef(({ onRequestDemo, onRequestInfo }, ref) => {
  const particlesRef = useRef(null);
  
  useEffect(() => {
    // Only create particles if user doesn't prefer reduced motion
    if (prefersReducedMotion() || !particlesRef.current) {
      return;
    }
    
    // Create animated particles
    const particleCount = 30;
    const particles = [];
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      // Random positioning
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      
      // Random animation delay and duration
      particle.style.animationDelay = `${Math.random() * 20}s`;
      particle.style.animationDuration = `${15 + Math.random() * 10}s`;
      
      // Random opacity
      particle.style.opacity = (0.2 + Math.random() * 0.3).toString();
      
      particlesRef.current.appendChild(particle);
      particles.push(particle);
    }
    
    // Cleanup
    return () => {
      particles.forEach(particle => particle.remove());
    };
  }, []);
  
  return (
    <section 
      ref={ref}
      className="hero" 
      role="banner"
      aria-labelledby="hero-headline"
    >
      {/* Animated Background Particles */}
      <div 
        ref={particlesRef} 
        className="hero-particles" 
        aria-hidden="true"
      />
      
      {/* Hero Content */}
      <div className="hero-content">
        <h1 id="hero-headline" className="hero-headline">
          WarpInsight — Your data: the final frontier
        </h1>
        
        <p className="hero-subheadline">
          Embark on a mission to discover, understand, and optimize your site content. 
          Fast, secure, and accessible — with an AI co-pilot built for your data.
        </p>
        
        <div className="hero-cta">
          <button
            className="btn btn-primary btn-lg"
            onClick={onRequestDemo}
            aria-label="Open scheduler: request a demo"
          >
            Request a Demo
          </button>
          
          <button
            className="btn btn-secondary btn-lg"
            onClick={onRequestInfo}
            aria-label="Open form: request more information"
          >
            Request More Info
          </button>
        </div>
      </div>
    </section>
  );
});

Hero.displayName = 'Hero';

export default Hero;

//