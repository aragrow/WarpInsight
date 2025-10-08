# useAuthStore Overview

This code creates a comprehensive Zustand store named useAuthStore to manage all aspects of user authentication, including login, logout, two-factor authentication (2FA) flow, and state persistence. Essentially, it centralizes the entire authentication state and logic for a frontend application, typically a React app.

## Authentication State Management with Zustand
The useAuthStore is a single source of truth for the user's login status and related data. It combines the simplicity of Zustand with two powerful middlewares: devtools for debugging and persist to save the state in the browser.

## 1. Store Setup and Middlewares
import { create } from 'zustand': Imports the core function from the Zustand library to create the store.

import { devtools, persist } from 'zustand/middleware': Imports the two key pieces of functionality that wrap the store's logic:

devtools: Integrates the store with the Redux DevTools Extension in the browser, allowing developers to inspect, track, and "time-travel" through every state change (action) for debugging. It's named 'AuthStore' in the DevTools.

persist: Ensures that a subset of the store's data is saved to the browser's Local Storage (localStorage) under the key 'auth-storage'. This allows the user to remain logged in even after they close and reopen the browser.

## 2. State Variables (The Data)
The store maintains several pieces of state to track the user's status and any ongoing authentication process:

State Variable

Description

user

The authenticated user's data object (or null if logged out).

isAuthenticated

A boolean flag indicating if a user is currently logged in.

isLoading

A boolean flag to manage loading states during API calls (e.g., showing a spinner).

error

Stores any error message returned from the backend (e.g., "Invalid credentials").

requires2FA

A boolean indicating the user successfully provided credentials but needs to complete 2FA.

sessionToken

A temporary token used only for the 2FA verification step.

deviceToken

A token related to the "Remember Device" feature.

## 3. Actions (The Logic)
The store defines actions (functions) that components call to change the state and interact with the backend via authService:

setUser, setLoading, setError, clearError: Basic utility functions to update specific parts of the state.

login(email, password, rememberDevice):

Calls the external authService.login API.

If the backend response indicates requires_2fa is true, it transitions the state to the 2FA flow (sets requires2FA: true, saves the sessionToken and availableMethods).

If login is successful immediately, it sets the user and isAuthenticated state.

Handles and sets any API errors.

verify2FA(code):

Retrieves the stored sessionToken and twoFactorMethod using get().

Calls the external authService.verify2FA API with the provided code.

On success, it completes the login process: sets the user, isAuthenticated: true, and clears all 2FA-related state.

logout():

Calls the external authService.logout API.

Resets all authentication-related state variables to their initial logged-out values.

refreshUser():

Periodically checks or attempts to fetch the current user data from the backend. This is typically used on app startup to re-validate the session. If the API returns a 401 Unauthorized, it automatically calls logout().

## 4. Persistence Configuration
The persist middleware is configured with a partialize function to only save crucial, non-sensitive data to localStorage.

Persisted Fields: user, isAuthenticated, and deviceToken.

NOT Persisted: Sensitive or temporary fields like sessionToken, error, isLoading, and 2FA-related flags are not saved to local storage, ensuring they are reset when the user closes the browser and the store re-initializes.

---------------------------------------------------------------

# useAnalysisStore Overview
The useAnalysisStore is a dedicated Zustand store that centralizes the state and logic for managing data analysis tasks. This store is essential for applications that handle asynchronous, long-running processes (like scraping or batch processing), providing real-time tracking of job status, results, and pagination.

## Store Setup and Middleware
Zustand Core: Uses create to initialize the store.

devtools: The store is wrapped in the devtools middleware, named 'AnalysisStore', enabling full inspection and time-travel debugging via the Redux DevTools Extension in the browser.

No persist: Unlike an authentication store, this store intentionally does not use the persist middleware, ensuring job queues and loading states are fresh upon application reload.

## State Variables (The Data)
The store maintains several pieces of state related to the analysis process:

State Variable

Description

jobs

An array of active or recently completed job objects, used for tracking progress.

results

An array containing the processed data or final output from completed analysis jobs.

currentJob

The job object currently being viewed or tracked by the user.

isLoading

A boolean flag indicating whether a major API operation (e.g., initiating a job or fetching results) is in progress.

error

Stores any error message resulting from a failed API call or job attempt.

currentPage

The current page number for paginated results (default: 1).

totalPages

The total number of pages available for the results list.

pageSize

The maximum number of results to display per page (default: 20).

## Actions (The Logic)
The store defines actions (functions) for interacting with the analysisService backend:

## Job Initiation
These actions start new analysis processes and immediately add the returned job ID to the jobs list for tracking.

analyzeSingleURL(url): Sends a single URL to the backend for immediate analysis.

uploadCSV(file): Uploads a CSV file (likely containing multiple URLs) for batch analysis.

analyzeSitemap(sitemapUrl): Initiates analysis by crawling URLs discovered in the provided sitemap.

## Job Management
These actions control the lifecycle and tracking of ongoing jobs:

fetchJobs(): Retrieves the list of all active and historical jobs from the backend.

updateJobStatus(jobId, updates): A crucial utility used to update a job's progress in real-time (e.g., changing status from 'processing' to 'completed'). This is typically triggered by Server-Sent Events (SSE) or continuous polling.

pauseJob(jobId): Sends a request to the backend to temporarily halt processing of a specific job.

resumeJob(jobId): Sends a request to the backend to restart a paused job.

cancelJob(jobId): Sends a request to permanently stop and remove a job from the active list.

clearCompletedJobs(): Removes jobs with the status 'completed' from the local jobs state array.

## Results and Utility
fetchResults(page): Retrieves paginated analysis results from the backend and updates results, currentPage, and totalPages state.

setLoading, setError, clearError: Standard utility functions for managing UI feedback and error messages.

---------------------------------------------------------------

# useSubscriptionStore Overview
The useSubscriptionStore is a dedicated Zustand store that centralizes the state and logic for handling user subscriptions, billing information, available plans, and usage limits. This store is crucial for applications with metered usage or tiered access, ensuring the frontend accurately reflects the user's current payment status and analysis capacity.

## Store Setup and Middleware
Zustand Core: Uses create to initialize the store.

devtools: The store is wrapped in the devtools middleware, named 'SubscriptionStore', enabling full inspection and time-travel debugging via the Redux DevTools Extension.

No persist: The subscription and usage data is fetched from the backend on load, so it does not utilize the persist middleware.

State Variables (The Data)
The store maintains state variables related to billing and service usage:

## State Variable

Description

subscription

The user's current subscription object (plan, status, renewal date, etc.).

plans

An array of all available pricing plans to display to the user.

usage

An object tracking the user's current consumption:

   current

The number of analyses/actions consumed in the current billing cycle.

   limit

The maximum number of analyses allowed by the current plan.

   resetDate

The date when the usage counter resets (start of the next billing cycle).

isLoading

A boolean flag for managing loading states during API calls.

error

Stores any error message resulting from failed subscription or payment API calls.

## Actions (The Logic)
The store defines actions (functions) for interacting with the subscriptionService backend:

## Retrieval Actions
These actions fetch necessary data from the backend to populate the store's state.

fetchPlans(): Retrieves and stores the list of all available subscription plans.

fetchSubscription(): Fetches the user's current subscription details, including the associated usage limits.

Subscription Management
These actions directly modify the user's relationship with the service.

subscribe(planId, paymentMethodId): Initiates a new subscription for a given plan ID and payment method.

changePlan(newPlanId): Handles upgrading or downgrading the user's current plan.

cancelSubscription(): Sends a request to cancel the subscription, updating the local state to reflect the cancelAtPeriodEnd status.

## Usage Management and Checks
These actions are critical for ensuring the user respects their plan's limits.

updateUsage(analysisCount): Local utility function used after an analysis job is successfully initiated or completed to increment the usage.current counter.

canAnalyze(): A getter function that checks if the usage.current count is less than the usage.limit, determining if the user is authorized to start a new analysis job.

## Utility Actions
setLoading, setError, clearError: Standard utility functions for managing UI feedback and error messages.

---------------------------------------------------------------

# useUIStore Overview
The useUIStore is a dedicated Zustand store designed to manage all non-domain-specific, transient user interface states. This store centralizes control over elements like modals, global loading indicators, and notifications, decoupling these UI components from the core application logic.

## Store Setup and Middleware
Zustand Core: Uses create to initialize the store.

devtools: The store is wrapped in the devtools middleware, named 'UIStore', enabling full inspection and time-travel debugging via the Redux DevTools Extension.

No persist: UI state is ephemeral and should not be persisted across sessions.

## State Variables (The Data)
The store maintains state variables crucial for UI presentation:

State Variable

Description

toast

An object containing the current notification data (message, type, duration) or null if no toast is active.

modals

An object containing boolean flags to manage the visibility of various application modals: login, createAccount, subscription, and confirmCancel.

globalLoading

A boolean that controls a high-level, application-wide loading overlay or indicator.

theme

A string ('light' or 'dark') used to apply the current application color scheme.

## Actions (The Logic)
The store defines actions (functions) that components call to trigger UI changes:

## Toast Notifications
showToast(message, type, duration): Sets the toast state to display a message, automatically dismissing it after the specified duration.

hideToast(): Immediately clears the current toast notification.

## Modal Management
openModal(modalName): Sets the specific modal's flag within the modals object to true.

closeModal(modalName): Sets the specific modal's flag to false.

closeAllModals(): Resets all modal flags to false, useful for cleanup after a successful action or navigation.

## Global UI State
setGlobalLoading(loading): Sets the state of the application's overall loading indicator.

toggleTheme(): Switches the theme state between 'light' and 'dark', enabling dark mode functionality.
