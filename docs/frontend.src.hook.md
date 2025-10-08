# Authentication Hooks: useAuth and useRequireAuth
These custom React hooks provide a clean and reusable interface for accessing the application's authentication state (useAuthStore) and handling navigation based on the user's login status.

## 1. useAuth Hook
The primary hook, useAuth, consolidates authentication logic for any component that needs user information or login status.

Parameter

Type

Default

Description

requireAuth

boolean

false

If set to true, this hook enforces that the user must be authenticated, redirecting them to /login if not.

### Functionality:
State Access: Retrieves the current isAuthenticated, user, and isLoading states directly from the global useAuthStore.

Protected Route Logic: Uses the useEffect hook to run a side effect whenever the authentication status changes:

If requireAuth is true, and the user is not authenticated (!isAuthenticated) and the loading state has finished (!isLoading), the user is redirected to the /login path using useNavigate.

Return Value: Returns the essential authentication properties (isAuthenticated, user, isLoading) for the consuming component to render conditional UI.

## 2. useRequireAuth Hook
The useRequireAuth hook is a convenience wrapper around useAuth.

### Functionality:
It simply calls useAuth(true), explicitly setting the requireAuth parameter to true.

This makes it ideal for use in protected routes where the only desired behavior is to ensure the user is logged in or be redirected.

## Usage Example

```
// Example component using the hook for a protected page
import { useRequireAuth } from './hooks/useAuth';

const ProfilePage = () => {
  // Enforces redirection to /login if the user is not authenticated
  const { user, isLoading } = useRequireAuth(); 

  if (isLoading) {
    return <div>Loading user data...</div>;
  }

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p>This page is only visible to logged-in users.</p>
    </div>
  );
};
```

---------------------------------------------------------------

# UI Utility Hook: useToast
The useToast hook is a small, reusable utility that abstracts the low-level state management for toast notifications, making it extremely easy for components to display feedback messages in a clear, semantic way.

This hook depends on the global useUIStore to access the underlying showToast action.

## Functionality:
The hook returns an object containing four helper methods, each corresponding to a standard notification type (success, error, info, warning). These methods simplify the call signature by automatically setting the correct type parameter for the showToast function.

Method

Type

Purpose

## Example Use Case

success(message, duration)

'success'

Indicates a successful operation or completed task.

User saved profile settings.

error(message, duration)

'error'

Reports a critical failure or a blocking problem.

Login failed due to invalid credentials.

info(message, duration)

'info'

Provides general, neutral information or guidance.

A new feature is available.

warning(message, duration)

'warning'

Alerts the user to a non-critical issue that needs attention.

Usage limit is approaching.

## Usage Example
Instead of having to import the entire useUIStore and remember the string literal for the toast type, a component can simply use the hook:
```
// Component where an action occurs
import { useToast } from './hooks/useToast';
import { useAuthStore } from '../store';

const LoginForm = () => {
  const { login } = useAuthStore();
  const toast = useToast(); // Initialize the hook

  const handleSubmit = async (data) => {
    const result = await login(data.email, data.password);
    
    if (result.success) {
      toast.success('You have successfully logged in!');
    } else if (result.error) {
      // The hook automatically sets the type to 'error'
      toast.error(`Login failed: ${result.error}`); 
    }
  };

  // ... rest of the form logic
};
```
