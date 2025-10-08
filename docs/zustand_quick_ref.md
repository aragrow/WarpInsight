# Zustand Quick Reference - Daily Cheat Sheet

Quick reference for using Zustand stores in your WarpInsight components.

---

## 📦 Import Patterns

```javascript
// Import single store
import { useAuthStore } from '../store';

// Import multiple stores
import { useAuthStore, useUIStore, useAnalysisStore } from '../store';

// Import with destructuring (recommended)
const { user, login, logout } = useAuthStore();

// Import with selector (best performance)
const user = useAuthStore((state) => state.user);
const isLoading = useAuthStore((state) => state.isLoading);
```

---

## 🔐 Auth Store Patterns

### Check Authentication Status
```javascript
const { isAuthenticated, user } = useAuthStore();

if (isAuthenticated) {
  console.log('Logged in as:', user.email);
}
```

### Login
```javascript
const { login, isLoading, error } = useAuthStore();

const handleLogin = async () => {
  const result = await login(email, password, rememberMe);
  
  if (result.success) {
    navigate('/dashboard');
  } else if (result.requires2FA) {
    // Show 2FA form
  }
};
```

### Logout
```javascript
const { logout } = useAuthStore();

const handleLogout = async () => {
  await logout();
  navigate('/');
};
```

### Register New User
```javascript
const { register } = useAuthStore();

const result = await register({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'securepass123'
});
```

### Handle Errors
```javascript
const { error, clearError } = useAuthStore();

{error && (
  <div className="error-message">
    {error}
    <button onClick={clearError}>×</button>
  </div>
)}
```

---

## 🎨 UI Store Patterns

### Show Toast Notification
```javascript
const { showToast } = useUIStore();

// Success toast
showToast('Login successful!', 'success', 5000);

// Error toast
showToast('Something went wrong', 'error', 5000);

// Info toast
showToast('Check your email', 'info', 5000);

// Warning toast
showToast('Session expires soon', 'warning', 5000);
```

### Modal Control
```javascript
const { openModal, closeModal, modals } = useUIStore();

// Open a modal
const handleOpenLogin = () => openModal('login');

// Close a modal
const handleClose = () => closeModal('login');

// Check if modal is open
{modals.login && <LoginModal />}
```

### Global Loading
```javascript
const { globalLoading, setGlobalLoading } = useUIStore();

// Show loading
setGlobalLoading(true);

// Hide loading
setGlobalLoading(false);

// Use in UI
{globalLoading && <Spinner />}
```

---

## 📊 Analysis Store Patterns

### Submit Single URL
```javascript
const { analyzeSingleURL } = useAnalysisStore();

const result = await analyzeSingleURL('https://example.com');
if (result.success) {
  console.log('Job ID:', result.jobId);
}
```

### Upload CSV
```javascript
const { uploadCSV } = useAnalysisStore();

const handleFileUpload = async (file) => {
  const result = await uploadCSV(file);
  if (result.success) {
    console.log('Processing job:', result.jobId);
  }
};
```

### Fetch Jobs
```javascript
const { jobs, fetchJobs, isLoading } = useAnalysisStore();

useEffect(() => {
  fetchJobs();
}, []);

return (
  <div>
    {jobs.map(job => (
      <div key={job.jobId}>{job.status}</div>
    ))}
  </div>
);
```

### Update Job Status (Real-time)
```javascript
const { updateJobStatus } = useAnalysisStore();

// Call this when you receive updates from SSE or WebSocket
updateJobStatus('job-123', {
  status: 'processing',
  progress: { completed: 5, total: 10 }
});
```

### Pause/Resume Job
```javascript
const { pauseJob, resumeJob } = useAnalysisStore();

const handlePause = async (jobId) => {
  const result = await pauseJob(jobId);
  if (result.success) {
    console.log('Job paused');
  }
};

const handleResume = async (jobId) => {
  await resumeJob(jobId);
};
```

---

## 💳 Subscription Store Patterns

### Check Usage
```javascript
const { usage, canAnalyze } = useSubscriptionStore();

const handleAnalyze = () => {
  if (!canAnalyze()) {
    alert('Usage limit reached');
    return;
  }
  // Proceed with analysis
};

// Display usage
<p>Usage: {usage.current} / {usage.limit}</p>
```

### Subscribe to Plan
```javascript
const { subscribe } = useSubscriptionStore();

const result = await subscribe('professional', paymentMethodId);
if (result.success) {
  console.log('Subscription active');
}
```

### Change Plan
```javascript
const { changePlan } = useSubscriptionStore();

await changePlan('enterprise');
```

### Cancel Subscription
```javascript
const { cancelSubscription } = useSubscriptionStore();

const result = await cancelSubscription();
if (result.success) {
  console.log('Cancelled at period end');
}
```

---

## 🛡️ Protected Route Pattern

```javascript
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  return children;
};

// Usage in App.jsx
<Route 
  path="/dashboard" 
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  } 
/>
```

---

## 🔄 Common Patterns

### Loading State
```javascript
const { isLoading } = useAuthStore();

<button disabled={isLoading}>
  {isLoading ? 'Loading...' : 'Submit'}
</button>
```

### Error Handling
```javascript
const { error, clearError } = useAuthStore();

useEffect(() => {
  if (error) {
    // Auto-clear after 5 seconds
    const timer = setTimeout(clearError, 5000);
    return () => clearTimeout(timer);
  }
}, [error, clearError]);
```

### Redirect After Auth
```javascript
const { isAuthenticated } = useAuthStore();
const navigate = useNavigate();

useEffect(() => {
  if (isAuthenticated) {
    navigate('/dashboard');
  }
}, [isAuthenticated, navigate]);
```

### Conditional Rendering
```javascript
const { user, isAuthenticated } = useAuthStore();

return (
  <nav>
    {isAuthenticated ? (
      <>
        <span>Welcome, {user.name}</span>
        <LogoutButton />
      </>
    ) : (
      <LoginButton />
    )}
  </nav>
);
```

---

## 🎯 Performance Optimization

### Use Selectors
```javascript
// ❌ Bad - re-renders on ANY store change
const store = useAuthStore();

// ✅ Good - only re-renders when user changes
const user = useAuthStore((state) => state.user);
const isLoading = useAuthStore((state) => state.isLoading);
```

### Use Shallow Equality
```javascript
import { shallow } from 'zustand/shallow';

const { user, isAuthenticated } = useAuthStore(
  (state) => ({ 
    user: state.user, 
    isAuthenticated: state.isAuthenticated 
  }),
  shallow
);
```

### Selective Updates
```javascript
// Only subscribe to what you need
const login = useAuthStore((state) => state.login);
const logout = useAuthStore((state) => state.logout);
```

---

## 🐛 Debugging

### View State in DevTools
```javascript
// Stores are named in DevTools:
// - AuthStore
// - AnalysisStore
// - SubscriptionStore
// - UIStore

// Install Redux DevTools extension to see state changes
```

### Log State Changes
```javascript
const state = useAuthStore();
console.log('Current auth state:', state);
```

### Check Persisted State
```javascript
// Open DevTools → Application → Local Storage
// Look for 'auth-storage' key
```

---

## 📝 Common Use Cases

### Login Form
```javascript
const LoginForm = () => {
  const { login, isLoading, error } = useAuthStore();
  const { showToast } = useUIStore();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    
    if (result.success) {
      showToast('Welcome back!', 'success');
      navigate('/dashboard');
    }
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
};
```

### Dashboard with Usage
```javascript
const Dashboard = () => {
  const { user } = useAuthStore();
  const { usage } = useSubscriptionStore();
  const { jobs, fetchJobs } = useAnalysisStore();
  
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);
  
  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p>Usage: {usage.current} / {usage.limit}</p>
      <div>
        {jobs.map(job => (
          <JobCard key={job.jobId} job={job} />
        ))}
      </div>
    </div>
  );
};
```

### Navbar with Auth
```javascript
const NavBar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  
  return (
    <nav>
      <Link to="/">WarpInsight</Link>
      {isAuthenticated ? (
        <>
          <span>{user.email}</span>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/create-account">Sign Up</Link>
        </>
      )}
    </nav>
  );
};
```

### Analysis Results Page
```javascript
const ResultsPage = () => {
  const { results, fetchResults, currentPage, totalPages } = useAnalysisStore();
  
  useEffect(() => {
    fetchResults(currentPage);
  }, [currentPage, fetchResults]);
  
  return (
    <div>
      {results.map(result => (
        <ResultCard key={result._id} result={result} />
      ))}
      <Pagination 
        current={currentPage} 
        total={totalPages} 
        onChange={(page) => fetchResults(page)}
      />
    </div>
  );
};
```

### Settings Page with 2FA
```javascript
const SettingsPage = () => {
  const { user, refreshUser } = useAuthStore();
  const { showToast } = useUIStore();
  
  const handleEnable2FA = async () => {
    // API call to enable 2FA
    await refreshUser();
    showToast('2FA enabled successfully', 'success');
  };
  
  return (
    <div>
      <h1>Settings</h1>
      <section>
        <h2>Two-Factor Authentication</h2>
        <p>Status: {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p>
        <button onClick={handleEnable2FA}>Enable 2FA</button>
      </section>
    </div>
  );
};
```

---

## 🎨 Real-World Component Examples

### Complete Login Page
```javascript
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../store';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading, error, isAuthenticated } = useAuthStore();
  const { showToast } = useUIStore();
  
  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const result = await login(
      formData.get('email'),
      formData.get('password'),
      formData.get('remember') === 'on'
    );
    
    if (result.success) {
      showToast('Login successful!', 'success');
      navigate('/dashboard');
    } else if (result.requires2FA) {
      // 2FA component will show automatically
    }
  };
  
  return (
    <div className="login-page">
      <form onSubmit={handleSubmit}>
        <h1>Login</h1>
        
        {error && <div className="error">{error}</div>}
        
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        
        <label>
          <input name="remember" type="checkbox" />
          Remember this device
        </label>
        
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};
```

### Complete Dashboard
```javascript
import { useEffect, useState } from 'react';
import { useAuthStore, useAnalysisStore, useSubscriptionStore, useUIStore } from '../store';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { 
    jobs, 
    fetchJobs, 
    analyzeSingleURL, 
    isLoading 
  } = useAnalysisStore();
  const { usage, canAnalyze } = useSubscriptionStore();
  const { showToast } = useUIStore();
  
  const [url, setUrl] = useState('');
  
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);
  
  const handleAnalyze = async (e) => {
    e.preventDefault();
    
    if (!canAnalyze()) {
      showToast('Usage limit reached. Please upgrade.', 'warning');
      return;
    }
    
    const result = await analyzeSingleURL(url);
    
    if (result.success) {
      showToast('Analysis started!', 'success');
      setUrl('');
    } else {
      showToast(result.error, 'error');
    }
  };
  
  return (
    <div className="dashboard">
      <header>
        <h1>Welcome back, {user.name}!</h1>
        <p>Usage: {usage.current} / {usage.limit} analyses this month</p>
      </header>
      
      <section className="analyze-section">
        <h2>Analyze a URL</h2>
        <form onSubmit={handleAnalyze}>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Analyzing...' : 'Analyze'}
          </button>
        </form>
      </section>
      
      <section className="jobs-section">
        <h2>Recent Jobs</h2>
        {jobs.length === 0 ? (
          <p>No jobs yet. Start by analyzing a URL above!</p>
        ) : (
          <ul>
            {jobs.map(job => (
              <li key={job.jobId}>
                <strong>{job.type}</strong> - {job.status}
                {job.status === 'processing' && (
                  <span> ({job.progress.completed}/{job.progress.total})</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
```

### Complete Subscription Page
```javascript
import { useEffect } from 'react';
import { useSubscriptionStore, useUIStore } from '../store';

const SubscriptionPage = () => {
  const { 
    plans, 
    subscription, 
    fetchPlans, 
    subscribe, 
    cancelSubscription,
    isLoading 
  } = useSubscriptionStore();
  const { showToast } = useUIStore();
  
  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);
  
  const handleSubscribe = async (planId, paymentMethodId) => {
    const result = await subscribe(planId, paymentMethodId);
    
    if (result.success) {
      showToast('Subscription activated!', 'success');
    } else {
      showToast(result.error, 'error');
    }
  };
  
  const handleCancel = async () => {
    if (confirm('Are you sure you want to cancel?')) {
      const result = await cancelSubscription();
      
      if (result.success) {
        showToast('Subscription will cancel at period end', 'info');
      }
    }
  };
  
  return (
    <div className="subscriptions">
      <h1>Choose Your Plan</h1>
      
      {subscription && (
        <div className="current-plan">
          <h2>Current Plan: {subscription.planId}</h2>
          <p>Status: {subscription.status}</p>
          {subscription.cancelAtPeriodEnd && (
            <p className="warning">Cancels on {subscription.currentPeriodEnd}</p>
          )}
          <button onClick={handleCancel}>Cancel Subscription</button>
        </div>
      )}
      
      <div className="plans">
        {plans.map(plan => (
          <div key={plan.id} className="plan-card">
            <h3>{plan.name}</h3>
            <p className="price">${plan.price}/month</p>
            <ul>
              <li>{plan.analyses} analyses/month</li>
              {plan.features.map(feature => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <button 
              onClick={() => handleSubscribe(plan.id, 'pm_test_123')}
              disabled={isLoading}
            >
              {subscription?.planId === plan.id ? 'Current Plan' : 'Subscribe'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## 🔥 Advanced Patterns

### Optimistic Updates
```javascript
const { updateJobStatus, jobs } = useAnalysisStore();

const handlePause = (jobId) => {
  // Update UI immediately
  updateJobStatus(jobId, { status: 'paused' });
  
  // Send to API
  api.pauseJob(jobId).catch(() => {
    // Revert on error
    updateJobStatus(jobId, { status: 'processing' });
  });
};
```

### Polling for Updates
```javascript
useEffect(() => {
  const interval = setInterval(() => {
    fetchJobs(); // Refresh job status every 5 seconds
  }, 5000);
  
  return () => clearInterval(interval);
}, [fetchJobs]);
```

### Combining Multiple Stores
```javascript
const ComplexComponent = () => {
  const user = useAuthStore((state) => state.user);
  const usage = useSubscriptionStore((state) => state.usage);
  const jobs = useAnalysisStore((state) => state.jobs);
  const showToast = useUIStore((state) => state.showToast);
  
  // Use all stores together
  const canStartJob = usage.current < usage.limit;
  const activeJobs = jobs.filter(j => j.status === 'processing');
  
  return (
    <div>
      <p>{user.name} - {usage.current}/{usage.limit} used</p>
      <p>{activeJobs.length} active jobs</p>
    </div>
  );
};
```

### Custom Hook Wrapper
```javascript
// hooks/useAuth.js
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';

export const useRequireAuth = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuthStore();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);
  
  return { isAuthenticated, isLoading };
};

// Usage in component
const ProtectedPage = () => {
  const { isLoading } = useRequireAuth();
  
  if (isLoading) return <Loading />;
  
  return <div>Protected content</div>;
};
```

---

## 📚 Store Actions Summary

### Auth Store
| Action | Purpose | Returns |
|--------|---------|---------|
| `login(email, password, remember)` | Login user | `{success: bool, requires2FA: bool}` |
| `verify2FA(code)` | Verify 2FA code | `{success: bool, error?: string}` |
| `logout()` | Logout user | `Promise<void>` |
| `register(userData)` | Register new user | `{success: bool, error?: string}` |
| `refreshUser()` | Refresh user data | `Promise<void>` |
| `clearError()` | Clear error message | `void` |

### Analysis Store
| Action | Purpose | Returns |
|--------|---------|---------|
| `analyzeSingleURL(url)` | Analyze one URL | `{success: bool, jobId?: string}` |
| `uploadCSV(file)` | Upload CSV | `{success: bool, jobId?: string}` |
| `fetchJobs()` | Get all jobs | `Promise<void>` |
| `updateJobStatus(jobId, updates)` | Update job | `void` |
| `pauseJob(jobId)` | Pause job | `{success: bool}` |
| `resumeJob(jobId)` | Resume job | `{success: bool}` |

### Subscription Store
| Action | Purpose | Returns |
|--------|---------|---------|
| `fetchPlans()` | Get available plans | `Promise<void>` |
| `subscribe(planId, paymentId)` | Subscribe to plan | `{success: bool}` |
| `changePlan(planId)` | Change plan | `{success: bool}` |
| `cancelSubscription()` | Cancel subscription | `{success: bool}` |
| `canAnalyze()` | Check if can analyze | `boolean` |

### UI Store
| Action | Purpose | Returns |
|--------|---------|---------|
| `showToast(msg, type, duration)` | Show toast | `void` |
| `hideToast()` | Hide toast | `void` |
| `openModal(name)` | Open modal | `void` |
| `closeModal(name)` | Close modal | `void` |

---

## 💾 State Shape Reference

### Auth Store State
```typescript
{
  user: {
    _id: string,
    name: string,
    email: string,
    role: string
  } | null,
  isAuthenticated: boolean,
  isLoading: boolean,
  error: string | null,
  requires2FA: boolean,
  sessionToken: string | null,
  twoFactorMethod: 'totp' | 'email' | 'sms' | null,
  availableMethods: string[],
  contactInfo: string,
  rememberDevice: boolean,
  deviceToken: string | null
}
```

### Analysis Store State
```typescript
{
  jobs: Array<{
    jobId: string,
    type: 'single_url' | 'csv' | 'sitemap',
    status: 'queued' | 'processing' | 'completed' | 'failed',
    progress: { completed: number, total: number }
  }>,
  results: Array<Object>,
  currentJob: Object | null,
  isLoading: boolean,
  error: string | null,
  currentPage: number,
  totalPages: number
}
```

### Subscription Store State
```typescript
{
  subscription: {
    planId: string,
    status: string,
    usage: {
      current: number,
      limit: number,
      resetDate: Date
    }
  } | null,
  plans: Array<{
    id: string,
    name: string,
    price: number,
    analyses: number
  }>,
  isLoading: boolean,
  error: string | null
}
```

### UI Store State
```typescript
{
  toast: {
    message: string,
    type: 'success' | 'error' | 'info' | 'warning',
    duration: number,
    id: number
  } | null,
  modals: {
    login: boolean,
    createAccount: boolean,
    subscription: boolean
  },
  globalLoading: boolean,
  theme: 'light' | 'dark'
}
```

---

## ⚡ Quick Commands

```bash
# Install Zustand
npm install zustand

# Start dev server
npm run dev

# View in browser
http://localhost:3000

# Open DevTools
Right-click → Inspect → Redux tab
```

---

## 🎯 Remember

1. **Always use stores for shared state**
2. **Use local useState for component-only state**
3. **Prefer selectors for performance**
4. **Keep actions in stores, not components**
5. **Use DevTools to debug state changes**

---

**That's it! You're now a Zustand pro! 🚀**