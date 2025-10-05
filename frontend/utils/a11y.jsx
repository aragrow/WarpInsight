// .frontend/utils/a11y.js - WarpInsight Accessibility Utilities

/**
 * Announce message to screen readers using aria-live region
 * @param {string} message - Message to announce
 * @param {string} priority - 'polite' or 'assertive'
 */
export function announceToScreenReader(message, priority = 'polite') {
  const announcement = document.getElementById('screen-reader-announcements');
  if (!announcement) {
    console.warn('Screen reader announcement region not found');
    return;
  }
  
  announcement.setAttribute('aria-live', priority);
  announcement.textContent = message;
  
  // Clear after announcement
  setTimeout(() => {
    announcement.textContent = '';
  }, 1000);
}

/**
 * Trap focus within a container (for modals)
 * @param {HTMLElement} container - Container element
 * @returns {Function} Cleanup function
 */
export function trapFocus(container) {
  const focusableElements = container.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];
  
  function handleTabKey(e) {
    if (e.key !== 'Tab') return;
    
    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  }
  
  container.addEventListener('keydown', handleTabKey);
  
  // Focus first element
  if (firstFocusable) {
    firstFocusable.focus();
  }
  
  // Return cleanup function
  return () => {
    container.removeEventListener('keydown', handleTabKey);
  };
}

/**
 * Manage focus when opening/closing modals
 * @param {HTMLElement} modal - Modal element
 * @param {HTMLElement} trigger - Element that triggered modal
 */
export function manageFocus(modal, trigger) {
  const previouslyFocused = trigger || document.activeElement;
  
  // Focus modal
  modal.focus();
  
  // Return focus when modal closes
  return () => {
    if (previouslyFocused && previouslyFocused.focus) {
      previouslyFocused.focus();
    }
  };
}

/**
 * Detect if user is navigating with keyboard
 * Adds 'keyboard-user' class to body
 */
export function detectKeyboardUser() {
  let isKeyboardUser = false;
  
  function handleFirstTab(e) {
    if (e.key === 'Tab') {
      isKeyboardUser = true;
      document.body.classList.add('keyboard-user');
      window.removeEventListener('keydown', handleFirstTab);
      window.addEventListener('mousedown', handleMouseDown);
    }
  }
  
  function handleMouseDown() {
    isKeyboardUser = false;
    document.body.classList.remove('keyboard-user');
    window.removeEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleFirstTab);
  }
  
  window.addEventListener('keydown', handleFirstTab);
}

/**
 * Create accessible tooltip
 * @param {HTMLElement} trigger - Element that triggers tooltip
 * @param {string} content - Tooltip content
 */
export function createTooltip(trigger, content) {
  const tooltipId = `tooltip-${Math.random().toString(36).substr(2, 9)}`;
  
  const tooltip = document.createElement('div');
  tooltip.id = tooltipId;
  tooltip.className = 'tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.textContent = content;
  tooltip.style.display = 'none';
  
  document.body.appendChild(tooltip);
  trigger.setAttribute('aria-describedby', tooltipId);
  
  function show() {
    tooltip.style.display = 'block';
    const triggerRect = trigger.getBoundingClientRect();
    tooltip.style.left = `${triggerRect.left + triggerRect.width / 2}px`;
    tooltip.style.top = `${triggerRect.top - tooltip.offsetHeight - 8}px`;
  }
  
  function hide() {
    tooltip.style.display = 'none';
  }
  
  trigger.addEventListener('mouseenter', show);
  trigger.addEventListener('mouseleave', hide);
  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', hide);
  
  return () => {
    trigger.removeEventListener('mouseenter', show);
    trigger.removeEventListener('mouseleave', hide);
    trigger.removeEventListener('focus', show);
    trigger.removeEventListener('blur', hide);
    tooltip.remove();
  };
}

/**
 * Check if prefers-reduced-motion is enabled
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Check if prefers-high-contrast is enabled
 * @returns {boolean}
 */
export function prefersHighContrast() {
  return window.matchMedia('(prefers-contrast: high)').matches;
}

/**
 * Initialize screen reader announcement region
 */
export function initializeA11yAnnouncements() {
  if (document.getElementById('screen-reader-announcements')) {
    return; // Already exists
  }
  
  const announcer = document.createElement('div');
  announcer.id = 'screen-reader-announcements';
  announcer.className = 'sr-only';
  announcer.setAttribute('aria-live', 'polite');
  announcer.setAttribute('aria-atomic', 'true');
  
  document.body.appendChild(announcer);
}

/**
 * Handle escape key to close modals
 * @param {Function} closeCallback - Function to call when escape is pressed
 * @returns {Function} Cleanup function
 */
export function handleEscapeKey(closeCallback) {
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      closeCallback();
    }
  }
  
  document.addEventListener('keydown', handleKeyDown);
  
  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Ensure element is visible in viewport
 * @param {HTMLElement} element - Element to scroll into view
 */
export function ensureVisible(element) {
  if (!element) return;
  
  const shouldReduceMotion = prefersReducedMotion();
  element.scrollIntoView({
    behavior: shouldReduceMotion ? 'auto' : 'smooth',
    block: 'nearest',
    inline: 'nearest'
  });
}