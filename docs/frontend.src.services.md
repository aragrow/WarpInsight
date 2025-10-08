# Explanation of subscriptionService.js
The subscriptionService.js file defines a comprehensive service object responsible for handling all client-side interactions with the backend API regarding user subscriptions, plans, billing, and usage.

This service acts as a single point of truth for subscription logic in the frontend, abstracting away the low-level HTTP requests and managing error handling.

## Core Dependency
The service relies on a single external dependency:

apiClient: This is an assumed pre-configured Axios instance (or similar HTTP client) that already handles base URL, request headers (like Content-Type), and authentication (e.g., attaching the user's auth token). All requests are made through this client.

## Service Functions Breakdown
The subscriptionService object exposes the following methods, categorized by their purpose:

## Plan and Status Retrieval
Function

Endpoint

Method

Purpose

getPlans()

/subscriptions/plans

GET

Fetches a list of all available subscription tiers/plans (e.g., Basic, Pro, Enterprise) for display to the user.

getCurrentSubscription()

/subscriptions/current

GET

Retrieves the detailed information about the currently logged-in user's active subscription status, plan ID, renewal date, etc.

getUsage()

/subscriptions/usage

GET

Fetches usage statistics related to the subscription (e.g., API calls made, data stored) for the current billing period.

## Lifecycle Management (Subscription Changes)
Function

Endpoint

Method

Purpose

subscribe(planId, paymentMethodId)

/subscriptions/subscribe

POST

Initiates a new subscription. Requires the desired plan ID and a secure Stripe payment method token/ID.

changePlan(newPlanId)

/subscriptions/change-plan

PUT

Upgrades or downgrades the user's existing subscription to a new plan ID.

cancelSubscription()

/subscriptions/cancel

POST

Sets the current subscription to cancel at the end of the billing period.

reactivateSubscription()

/subscriptions/reactivate

POST

Reverses a cancellation, restoring the subscription to active status.

updatePaymentMethod(paymentMethodId)

/subscriptions/payment-method

PUT

Updates the payment source associated with the subscription using a new Stripe payment method ID.

## Billing and History
Function

Endpoint

Method

Purpose

getBillingHistory()

/subscriptions/invoices

GET

Fetches a list of all historical invoices (billing statements) for the user.

downloadInvoice(invoiceId)

/subscriptions/invoices/${invoiceId}/pdf

GET

Downloads a specific invoice as a PDF file. The responseType: 'blob' configuration is crucial here, as it instructs the client to treat the response data as binary data (a file) instead of a JSON object.

## Error Handling
All methods are wrapped in a try...catch block. If an API request fails, the service logs the error to the console and then re-throws the error (throw error;). This pattern delegates the responsibility of displaying user-facing messages (like toast notifications or banners) to the calling components (e.g., React components, Redux/Zustand actions), allowing the UI to handle the outcome of the API call.

----------------------------------------------------

# Explanation of analysisService.js
The analysisService.js file defines a service object specifically for managing API interactions related to PageSpeed and URL analysis. It handles initiating analysis jobs, monitoring their progress, retrieving results, and managing job lifecycle (pause, resume, cancel).

Like the subscriptionService, this service acts as the client-side abstraction layer for the backend's analysis features.

## Core Dependency
apiClient: The pre-configured HTTP client (e.g., Axios instance) used to handle all authenticated API requests.

## Service Functions Breakdown
The analysisService object organizes its methods around the primary stages of an analysis workflow: Initiation, Job Management, and Results Handling.

### 1. Analysis Initiation
These functions start new analysis tasks, often asynchronously, which return a job ID for tracking.

Function

Endpoint

Method

Purpose

analyzeSingleURL(url)

/api/v1/analysis/url

POST

Initiates a single analysis job for a specified URL.

uploadCSV(file)

/api/v1/analysis/csv

POST

Initiates a batch analysis job by uploading a CSV file containing multiple URLs. Crucially uses multipart/form-data.

analyzeSitemap(sitemapUrl)

/api/v1/analysis/sitemap

POST

Starts a job to crawl and analyze all URLs found within a provided sitemap.xml URL.

### 2. Job Management and Polling
These functions are used to monitor, control, and list the background analysis jobs.

Function

Endpoint

Method

Purpose

getJobs(params)

/api/v1/analysis/jobs

GET

Retrieves a paginated list of all analysis jobs initiated by the current user, optionally filtered by status.

getJob(jobId)

/api/v1/analysis/jobs/{jobId}

GET

Fetches the full details and progress status of a specific job ID.

getJobStatus(jobId)

/api/v1/analysis/jobs/{jobId}/status

GET

A lightweight endpoint specifically designed for rapid, frequent polling to update the job's current status and progress in the UI.

pauseJob(jobId)

/api/v1/analysis/jobs/{jobId}/pause

POST

Sends a command to the backend to temporarily halt a running analysis job.

resumeJob(jobId)

/api/v1/analysis/jobs/{jobId}/resume

POST

Restarts a job that was previously paused.

cancelJob(jobId)

/api/v1/analysis/jobs/{jobId}/cancel

POST

Permanently stops an active or pending job.

### 3. Results and Data Management
These functions handle the final output of the analysis process.

Function

Endpoint

Method

Purpose

getResults(page, pageSize)

/api/v1/analysis/results

GET

Fetches a paginated list of final analysis results.

getResult(resultId)

/api/v1/analysis/results/{resultId}

GET

Retrieves the complete, detailed analysis report (including all metrics and findings) for a single URL result.

deleteResult(resultId)

/api/v1/analysis/results/{resultId}

DELETE

Removes a specific analysis result from the user's history.

exportResults(resultIds)

/api/v1/analysis/export

POST

Requests a CSV export of selected (or all) results. Uses responseType: 'blob' to handle the file download.

getStatistics()

/api/v1/analysis/statistics

GET

Retrieves aggregate metrics (e.g., total analyses run, average score, key trends) for the user.

### 4. Miscellaneous (Authentication)
Function

Endpoint

Method

Purpose

resend2FACode(sessionToken, method)

/api/v1/auth/2fa/resend

POST

Allows the user to request a new 2FA code via email or SMS. Note: As mentioned in the source file's comments, this function logically belongs in an authService, but is included here for deployment convenience.

## Error Handling
Every function uses a try...catch block to:

Log the error details to the console for debugging.

Re-throw the error, forcing the calling component (like a component or state manager) to handle the failure and provide user feedback.

----------------------------------------------------

# Explanation of apiClient.js
The apiClient.js file is the foundational utility for all API communication in the frontend application. It configures and exports a single Axios instance (apiClient) responsible for making authenticated HTTP requests, including the critical mechanism for automatic token renewal.

This setup ensures that all service files (like authService, analysisService, etc.) can reliably make calls without manually checking or refreshing access tokens.

## 1. Client Configuration
The client is initialized with standard configurations:

API_BASE_URL: Determined using the VITE_API_URL environment variable, falling back to http://localhost:8000 if undefined.

timeout: Set to 30,000 milliseconds (30 seconds) to prevent infinite waiting.

Content-Type: Defaults to application/json for request bodies.

## 2. Token Management Utilities
To avoid a circular dependency between apiClient.js and authService.js, the functions for reading, writing, and clearing tokens are defined and executed directly within this file, using browser localStorage:

getAccessToken() / getRefreshToken(): Retrieve tokens from storage.

setTokens(accessToken, refreshToken): Stores both tokens.

clearTokens(): Removes both tokens (used on logout or failed refresh).

These core functions are then exported (renamed with the Auth prefix, e.g., setAuthTokens) so AuthService can control the session without needing to import the entire apiClient instance itself.

## 3. Request Interceptor
This interceptor runs before any request is sent to the server:

Authorization Header: It checks for an existing access token via getAccessToken(). If found, it attaches the header: Authorization: Bearer <token>.

Correlation ID: It generates and attaches an X-Correlation-ID using generateCorrelationId() (a unique timestamp and random string). This is vital for backend logging and tracing requests across services.

Debugging Metadata: It adds a metadata.startTime to the request configuration, used later by the response interceptor to calculate latency.

## 4. Response Interceptor (Token Refresh Logic)
This is the most critical part of the file, handling responses and errors:

## A. Network Error Handling
If the response object is missing (!error.response), it indicates a network failure (e.g., no internet connection). The interceptor rejects the promise with a standardized NETWORK_ERROR object, ensuring the calling component can display a connection error message.

## B. Automatic Token Refresh (Handling HTTP 401)
When a request returns an HTTP 401 (Unauthorized) status, the interceptor attempts to silently renew the access token using the refresh token:

Queueing Check: It checks the isRefreshing flag.

If isRefreshing is true, it means another request is already refreshing the token. The current failed request is pushed into the failedQueue and waits. This prevents sending duplicate refresh requests.

If isRefreshing is false, it initiates the refresh process.

Refresh Attempt:

It sets isRefreshing = true and marks the originalRequest with _retry = true to prevent infinite loops.

It uses a raw axios.post call (not apiClient) to hit the dedicated /api/v1/auth/refresh endpoint with the refresh token. This avoids accidentally using the expired token or triggering the interceptor again during the refresh call itself.

Success: If the refresh is successful, it:

Stores the newAccessToken and newRefreshToken via setTokens().

Runs processQueue() to retry all requests in the failedQueue with the new token.

Retries the original 401 request with the new access token.

Failure: If the refresh fails (e.g., the refresh token is expired or invalid), it:

Clears all tokens locally via clearTokens().

Redirects the user to the /login page with a session_expired=true query parameter, forcing re-authentication.

## C. Development Logging
In development mode (import.meta.env.DEV), the interceptor calculates and logs the duration of API calls (latency) and prints details for all non-401 errors for easier debugging.

----------------------------------------------------

# Explanation of AuthService.js (Updated)
The AuthService.js file defines a robust class responsible for all user authentication, session control, and password management via API calls. It is designed to be the single source of truth for the client's authentication state.

The service is exported as a singleton instance (const authService = new AuthService();).

## Core Dependencies and Token Management
The service relies on exported helper functions from the central apiClient.js to avoid circular dependencies and centralize token persistence (using localStorage).

Imported Helper

Source

Purpose

setAuthTokens

apiClient

Stores the Access and Refresh tokens upon successful authentication.

clearAuthTokens

apiClient

Clears both tokens (used on logout or session expiry).

getCurrentToken

apiClient

Retrieves the current Access Token.

getCurrentRefreshToken

apiClient

Retrieves the current Refresh Token.

checkAuth (renamed from isAuthenticated)

apiClient

Checks if a valid Access Token exists.

## Service Functions Breakdown
### 1. Primary Authentication and Registration
Function

Endpoint

Method

Purpose

login(...)

/api/v1/auth/login

POST

Authenticates the user. Stores tokens immediately unless 2FA is required.

register(...)

/api/v1/auth/register

POST

Creates a new account and automatically logs the user in.

getCurrentUser()

/api/v1/auth/me

GET

Retrieves the current authenticated user's profile data.

logout()

/api/v1/auth/logout

POST

Invalidates the session on the server and locally clears all tokens.

### 2. Two-Factor Authentication (2FA)
Function

Endpoint

Method

Purpose

request2FAChallenge(...)

/api/v1/auth/2fa/challenge

POST

Requests a 2FA code (OTP) be sent to the user after initial login success.

verify2FA(...)

/api/v1/auth/2fa/verify

POST

Submits the 2FA code to finalize login and stores session tokens.

resend2FACode(...)

/api/v1/auth/2fa/resend

POST

Requests re-delivery of the 2FA code.

### 3. Password Management
Function

Endpoint

Method

Purpose

requestPasswordReset(email)

/api/v1/auth/forgot-password

POST

Initiates the forgotten password flow.

resetPassword(token, newPassword)

/api/v1/auth/reset-password

POST

Completes the password reset using a valid token.

changePassword(currentPassword, newPassword)

/api/v1/auth/change-password

POST

New: Allows an authenticated user to update their password.

### 4. Session Status and Utilities
Function

Implementation

Purpose

isAuthenticated()

Calls checkAuth().

Checks authentication status.

getAccessToken()

Calls getCurrentToken().

Retrieves the current access token.

getRefreshToken()

Calls getCurrentRefreshToken().

Retrieves the current refresh token.

setSession(...)

Calls setAuthTokens().

Local token storage wrapper.

clearSession()

Calls clearAuthTokens().

Local token clearance wrapper.

refreshToken()

Contains legacy logic.

Deprecated: Token refresh is now handled automatically and silently by the apiClient interceptor.

### 5. Robust Error Handling (handleAuthError)
The handleAuthError(error) method is used throughout the service to catch, format, and re-throw API errors into user-friendly messages.

It performs a check for network errors first, and then handles various HTTP status codes:

Network Error: Throws a specialized error if the response is missing.

Status Codes Added in this Update:

404 (Not Found)

409 (Conflict, e.g., email already registered)

422 (Unprocessable Entity/Validation error)

503 (Service Unavailable)

General Improvement: It attempts to extract the error message from multiple possible backend response fields (data?.detail, data?.message, or data?.error) for maximum compatibility before falling back to a generic message.

----------------------------------------------------