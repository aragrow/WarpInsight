// frontend/src/components/ui/Toast/ToastContainer.jsx
import { useEffect } from 'react';
import { useUIStore } from '../../../store';

const ToastContainer = () => {
  const { toast, hideToast } = useUIStore();

  useEffect(() => {
    if (toast && toast.duration > 0) {
      const timer = setTimeout(hideToast, toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast, hideToast]);

  if (!toast) return null;

  const bgColor = {
    success: '#4caf50',
    error: '#f44336',
    info: '#2196f3',
    warning: '#ff9800'
  }[toast.type] || '#333';

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: bgColor,
        color: '#fff',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        zIndex: 9999,
        maxWidth: '400px'
      }}
      role="alert"
      aria-live="polite"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{toast.message}</span>
        <button
          onClick={hideToast}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#fff',
            fontSize: '1.5rem',
            cursor: 'pointer',
            marginLeft: '1rem'
          }}
          aria-label="Close notification"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default ToastContainer;