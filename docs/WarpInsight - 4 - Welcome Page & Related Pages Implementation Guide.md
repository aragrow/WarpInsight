### WarpInsight — Welcome Page & Related Pages Implementation Guide

#### Purpose
This document outlines the structure and requirements for building the Welcome (hero) page, along with the Request More Information, Request a Demo, and Subscriptions pages for the WarpInsight application. The focus is on a modern, futuristic, yet simple UI, with a strong emphasis on accessibility for users with disabilities. It includes structural guidance, component suggestions, accessibility notes, and backend integration points.

#### Goals
- Deliver a fast, intuitive, and visually appealing user experience with a futuristic aesthetic.
- Ensure full accessibility for keyboard navigation and screen reader users.
- Clearly present primary Call-to-Action (CTA) buttons: Request More Information, Request a Demo, Subscriptions, Login, and Create Account.
- Implement functional forms that submit data to the appropriate backend endpoints.
- Utilize reusable components for consistent styling, behavior, and ARIA microcopy across the application.

### Project Structure (Suggested)
Organize your React project with a clear separation of concerns:
-   `src/`
    -   `components/`: Reusable UI elements (e.g., Hero, NavBar, CTAButton, forms, modals).
    -   `pages/`: Top-level page components (e.g., Welcome, RequestInfo, RequestDemo, SubscriptionsPage, Login, CreateAccount).
    -   `styles/`: CSS files for global styles, variables, and component-specific styling.
    -   `services/`: API client for backend communication.
    -   `utils/`: Utility functions, especially for accessibility.
    -   `App.jsx`: Main application component.
    -   `index.jsx`: Entry point of the React application.

### Visual & User Experience Guidelines
-   **Aesthetic:** Employ a dark, high-contrast base with vibrant neon accents (e.g., blues, cyans, magentas) to achieve a futuristic and modern feel.
-   **Layout:** The Welcome page should feature a centered hero section with a prominent headline, a concise subheadline, and two primary CTAs. A navigation bar should be present at the top, containing additional links.
-   **Motion:** Incorporate subtle particle or glow effects to enhance the futuristic theme. Crucially, respect the `prefers-reduced-motion` media query to disable non-essential animations for users who prefer reduced motion.
-   **Typography:** Use large, highly readable font sizes (minimum 16px base) with generous line-heights for optimal legibility.
-   **Color Contrast:** Adhere strictly to WCAG AA/AAA guidelines for color contrast to ensure readability for all users. Utilize online tools to verify contrast ratios.
-   **Focus Styling:** Implement a highly visible focus indicator (e.g., a distinct outline or glow) for all interactive elements to aid keyboard navigation. Avoid `outline: none`.

**Suggested Color Palette (Example):**
-   Background: Very dark blue (`#071122`)
-   Primary Accent: Cyan (`#00E5FF`)
-   Secondary Accent: Violet (`#7C4DFF`)
-   Accent Hover: Slightly darker cyan (`#00B4D8`)
-   Text: Off-white (`#E6F0FF`)
-   Error Messages: Red (`#FF6B6B`)

### Hero Block (Welcome Page Content)
This content should be prominently displayed on the main welcome page.

**Headline:**
WarpInsight — Your data: the final frontier. Embark on a mission of discovery and understanding.

**Subheadline:**
Embark on a mission to discover, understand, and optimize your site content. Fast, secure, and accessible — with an AI co‑pilot built for your data.

**Primary Call-to-Action (CTA):**
Request a demo — *aria-label: "Open scheduler: request a demo"*

**Secondary Call-to-Action (CTA):**
Request more info — *aria-label: "Open form: request more information"*

**Other Navigation Links (smaller, typically in a header/navbar):**
-   Subscriptions — *aria-label: "View subscription plans"*
-   Login — *aria-label: "Log in to your WarpInsight account"*
-   Create account — *aria-label: "Create a new WarpInsight account"*

### Accessible Microcopy (ARIA-friendly)
These `aria-label` attributes are crucial for screen reader users to understand the purpose of interactive elements.

-   **Request more info:** `aria-label="Open form: request more information"`
-   **Request a demo:** `aria-label="Open scheduler: request a demo"`
-   **Subscriptions:** `aria-label="View subscription plans"`
-   **Login:** `aria-label="Log in to your WarpInsight account"`
-   **Create account:** `aria-label="Create a new WarpInsight account"`

### Welcome Page Implementation Notes
-   The main hero section should be a `<header>` element with `role="banner"` and `aria-labelledby` pointing to the main headline.
-   The primary and secondary CTAs should be implemented using a reusable `CTAButton` component that can render either a native `<button>` or an `<a>` tag, depending on whether it triggers an action (like opening a modal) or navigates to a new page.
-   Ensure all interactive elements are focusable and have clear focus styles.
-   The navigation for the "Login" and "Create Account" links should be part of a global navigation bar, separate from the hero's primary CTAs.

### Request More Information Page
This page will host a form for users to submit inquiries.

**Form Fields:**
-   Full name (required)
-   Email (required, use `type="email"`)
-   Organization (optional)
-   Message / Inquiry details (required, use a `<textarea>`)
-   Opt-in checkbox (e.g., "I'd like to receive updates")
-   Submit button

**Backend Endpoint (Example):**
-   `POST /api/request-info`
-   **Payload:** `{ name, email, organization, message, optIn }`

**User Experience Notes:**
-   Implement clear, inline error messages for form validation.
-   Use `aria-live="polite"` on status messages (e.g., "Submitting...", "Thanks — we'll contact you soon.") to inform screen reader users of changes.
-   Upon successful submission, display a confirmation message and provide options to navigate back (e.g., "Return to Welcome Page") or to other relevant sections.

### Request a Demo Page
This page will facilitate scheduling or requesting a demo.

**Form Fields:**
-   Name, Email (required)
-   Preferred date/time (consider an accessible date/time picker or clear text input with format guidance)
-   Timezone (a dropdown select, defaulting to the user's detected timezone)
-   Additional notes (optional, use a `<textarea>`)
-   Submit button

**Backend Endpoint (Example):**
-   `POST /api/request-demo`
-   **Payload:** `{ name, email, preferredDateTime, timezone, notes }`

**User Experience Notes:**
-   Consider integrating with a third-party scheduling tool (like Calendly) for a seamless experience. If so, ensure the integration is accessible.
-   Provide an alternative method for scheduling (e.g., direct email contact) for users who might face difficulties with an automated scheduler.

### Subscriptions Page
This page will display available subscription plans and allow users to manage their subscriptions.

**Content:**
-   A clear grid or list of subscription plans, detailing:
    -   Plan name (e.g., "Explorer," "Voyager," "Starfleet")
    -   Price (monthly/annually)
    -   Key features included in each plan
-   A "Manage Billing" Call-to-Action (for logged-in users with existing subscriptions).
-   "Subscribe" Call-to-Action buttons for each plan, leading to a secure checkout process.

**Backend Endpoints (Suggested):**
-   `GET /api/subscriptions/plans`: To fetch the list of available plans.
-   `POST /api/subscriptions/subscribe`: To initiate a subscription, typically returning a session or redirect URL for a payment provider (e.g., Stripe Checkout).
-   `GET /api/subscriptions`: To retrieve and manage the user's current subscription details (requires authentication).

**User Experience Notes:**
-   **Payment Integration:** Do not handle sensitive payment information directly on your server. Utilize secure client-side SDKs and APIs from reputable payment providers (e.g., Stripe, PayPal).
-   **Accessibility:** Ensure the plan selection process is fully keyboard-navigable. Provide clear visual focus indicators for selected plans and buttons.

### Backend Wiring (Basic Overview)
-   **Request Info:** The backend endpoint (`POST /api/request-info`) should process the form data, potentially send an email notification to the sales/support team, and persist the request in a database for tracking.
-   **Request Demo:** The backend endpoint (`POST /api/request-demo`) should store the demo request and could integrate with a calendar system to automatically schedule or suggest times.
-   **Subscriptions:** The backend will interact with your chosen payment gateway (e.g., Stripe). It will fetch plan details, create checkout sessions, and manage subscription statuses.
-   **Authentication:** All endpoints requiring user-specific data (like managing subscriptions or accessing the dashboard) must be protected by an authentication mechanism (e.g., JWT or session-based authentication).

### Accessibility Specifics (Critical Requirements)
-   **Semantic HTML:** Always use appropriate HTML5 semantic elements (e.g., `<header>`, `<main>`, `<nav>`, `<footer>`, `<form>`, `<button>`, `<a>`, `<label>`) to convey meaning and structure to assistive technologies.
-   **Skip Link:** Implement a "Skip to main content" link as the very first focusable element on every page. This allows keyboard and screen reader users to bypass repetitive navigation.
-   **ARIA Attributes:** Use ARIA roles and attributes judiciously. Examples include `aria-label` for descriptive button text, `role="status"` and `aria-live="polite"` for dynamic content updates (like form submission messages), and `aria-describedby` for linking form fields to their descriptions or error messages.
-   **Focus Management:**
    -   When a modal or dialog opens, programmatically move keyboard focus into the modal.
    -   Ensure focus is "trapped" within the modal while it's open, preventing users from tabbing outside of it.
    -   When a modal closes, return keyboard focus to the element that triggered its opening.
-   **Color and Contrast:** Strictly adhere to WCAG guidelines for text and interactive element contrast ratios.
-   **Keyboard Navigation:** All interactive elements (buttons, links, form fields) must be reachable and operable using only the keyboard. Ensure a logical tab order.
-   **Form Labels:** Every form input must have an associated `<label>` element, correctly linked using `for` and `id` attributes.
-   **Error Handling:** Provide clear, descriptive, and accessible error messages for form validation. Link error messages to their respective input fields using `aria-describedby`.