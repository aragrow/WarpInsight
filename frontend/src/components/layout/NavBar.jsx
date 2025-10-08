// frontend/src/components/layout/NavBar.jsx
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store';

const NavBar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    // Optionally redirect
    window.location.href = '/';
  };

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 2rem',
      background: '#071122',
      color: '#fff'
    }}>
      <Link to="/" style={{ color: '#00E5FF', textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold' }}>
        WarpInsight
      </Link>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {isAuthenticated ? (
          <>
            <span>Welcome, {user?.name || user?.email}</span>
            <Link to="/dashboard" style={{ color: '#fff' }}>Dashboard</Link>
            <Link to="/settings" style={{ color: '#fff' }}>Settings</Link>
            <button 
              onClick={handleLogout}
              style={{
                padding: '0.5rem 1rem',
                background: '#ff4444',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: '#fff' }}>Login</Link>
            <Link 
              to="/create-account"
              style={{
                padding: '0.5rem 1rem',
                background: '#00E5FF',
                color: '#071122',
                borderRadius: 4,
                textDecoration: 'none',
                fontWeight: 'bold'
              }}
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;