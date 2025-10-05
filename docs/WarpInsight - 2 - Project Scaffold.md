### WarpInsight — Project Scaffold

#### Purpose
This Markdown document provides a recommended project scaffold (directory + file hierarchy) with short descriptions for each entry. It covers frontend (React), backend (Python), infra/deployment, docs, and tests. Use it as a blueprint to create files and wire the app together.

### Top-level

warpinsight/
├─ README.md # project overview, dev run instructions
├─ LICENSE
├─ .env.example # example env vars for local dev
├─ docs/ # product/spec docs and Markdown files
├─ frontend/ # React application
├─ backend/ # Python API & worker services
├─ infra/ # docker / k8s / deployment scripts
├─ scripts/ # helper scripts (seed DB, reset env, dev helpers)
├─ ci/ # CI/CD pipeline configs
└─ tests/ # cross-cutting integration / e2e tests


### Docs
docs/



### Frontend
frontend/
├─ package.json
├─ public/
│ ├─ index.html
│ ├─ manifest.json
│ └─ favicon.ico
└─ src/
├─ assets/ # images, icons, fonts
├─ styles/
│ ├─ variables.css
│ ├─ base.css
│ ├─ components.css
│ └─ accessibility.css
├─ i18n/ # translation JSONs for localization
├─ constants/
│ ├─ routes.js
│ └─ ui.js
├─ utils/
│ ├─ validators.js
│ ├─ formatters.js
│ └─ a11y.js # focus utilities, announce helpers
├─ services/
│ ├─ apiClient.js # wrapper for HTTP calls, token handling
│ ├─ authService.js # login, logout, token refresh helpers
│ ├─ subscriptionsService.js
│ ├─ analysisService.js # upload CSV, submit URL/sitemap
│ └─ chatService.js # chat interactions for user data
├─ hooks/
│ ├─ useAuth.js # auth state and guard
│ ├─ useFetch.js
│ ├─ useModal.js
│ └─ useRememberDevice.js
├─ components/
│ ├─ layout/
│ │ ├─ NavBar.jsx # accessible nav
│ │ ├─ Footer.jsx
│ │ └─ SkipLink.jsx
│ ├─ ui/
│ │ ├─ CTAButton.jsx # primary/secondary/ghost variants (ARIA)
│ │ ├─ AccessibleModal.jsx # focus trap, returns focus
│ │ ├─ Toast/StatusBanner.jsx # aria-live regions
│ │ └─ Spinner/Loader.jsx
│ ├─ hero/
│ │ └─ Hero.jsx # headline, subheadline, CTAs
│ ├─ forms/
│ │ ├─ LoginForm.jsx
│ │ ├─ RequestInfoForm.jsx
│ │ ├─ RequestDemoForm.jsx
│ │ ├─ SubscriptionCard.jsx
│ │ ├─ OTPInput.jsx # single-field or multi-digit variant
│ │ └─ BackupCodesDisplay.jsx
│ └─ pages/
│ ├─ WelcomePage.jsx
│ ├─ LoginPage.jsx
│ ├─ ForgotPasswordPage.jsx
│ ├─ RequestInfoPage.jsx
│ ├─ RequestDemoPage.jsx
│ ├─ SubscriptionsPage.jsx
│ ├─ DashboardPage.jsx # upload CSV, submit URL/sitemap, results summary
│ ├─ ChatPage.jsx # custom chat UI to query user data
│ ├─ SettingsPage.jsx # account, 2FA management, remembered devices
│ └─ NotFoundPage.jsx
├─ pages/ # routing mount points if separate
├─ App.jsx # top-level routing & providers
├─ index.jsx # app bootstrap
└─ tests/
├─ unit/ # component unit tests
├─ a11y/ # automated accessibility checks (axe)
└─ e2e/ # Cypress / Playwright stubs


### Backend
backend/
├─ pyproject.toml or requirements.txt
├─ .env.example
└─ app/
├─ main.py / app.py # API server bootstrap (FastAPI / Flask recommended)
├─ config.py # env var handling; secrets
├─ logging_config.py
├─ routes/
│ ├─ auth.py # login, 2FA endpoints, forgot-password
│ ├─ users.py # profile, account settings
│ ├─ subscriptions.py # plans, subscribe, manage
│ ├─ analysis.py # submit url, sitemap, upload csv, analysis status
│ ├─ chat.py # chat endpoints (prompt handling, context builder)
│ └─ public.py # request-info, request-demo public endpoints
├─ services/
│ ├─ auth_service.py # credential verification, session issuance
│ ├─ totp_service.py # TOTP secret generation & validation
│ ├─ otp_service.py # email/sms OTP generation & validation
│ ├─ email_service.py # send emails (verification, OTP, notifications)
│ ├─ sms_service.py # send SMS (provider abstraction)
│ ├─ page_insight_service.py # call Page Insight, normalize results
│ ├─ analysis_worker.py # background task runner for page analysis
│ └─ chat_service.py # LLM integration + retrieval from user collection
├─ models/
│ ├─ user.py # user model wrapper for Mongo documents
│ ├─ analysis_result.py # schema for stored results
│ └─ subscription.py # subscription status & metadata
├─ db/
│ ├─ mongo.py # connection helper, indexes
│ └─ migrations/ or scripts/
├─ auth/
│ ├─ jwt.py # token creation/validation
│ ├─ session_store.py # remember-device tokens
│ └─ password_utils.py # hashes, salt
├─ workers/
│ ├─ worker.py # Celery / RQ / background task runner
│ └─ tasks/
│ ├─ analyze_page.py
│ └─ batch_csv_processor.py
├─ schemas/ # Pydantic or Marshmallow request/response schemas
├─ utils/
│ ├─ validators.py
│ ├─ rate_limiter.py
│ └─ security.py # encryption helpers, KMS wrapper
└─ tests/
├─ unit/
├─ integration/
└─ e2e/


### Infra
infra/
├─ docker/
│ ├─ Dockerfile.frontend
│ ├─ Dockerfile.backend
│ └─ docker-compose.yml # local dev composition (frontend, backend, mongo, redis)
├─ k8s/ # manifests for prod
│ ├─ deployments/
│ ├─ services/
│ └─ ingresses/
├─ terraform/ # optional — cloud infra provisioning
├─ nginx/ or traefik/ # reverse proxy configs
├─ secrets/ # guidance (don’t store secrets in repo)
└─ certificates/ # TLS guidance


### Database & Collections (MongoDB)
MongoDB Collections:
├─ users
│ └─ { _id, email, passwordHash, totpSecret(encrypted), phone, methods:[], backupCodes(hashed), rememberDevices:[] }
├─ analysis_results
│ └─ { _id, userId, url, timestamp, metrics:{}, metadata:{} }
├─ subscriptions
│ └─ { _id, userId, planId, status, providerSubscriptionId, nextBillingDate }
├─ requests (request_info, request_demo)
└─ sessions / tokens (if needed for device tokens, revocation)


### API Endpoints (Concise)
POST /api/auth/login
POST /api/auth/2fa/challenge
POST /api/auth/2fa/verify
POST /api/auth/2fa/enroll
POST /api/auth/2fa/disable
POST /api/auth/backup-codes/generate
POST /api/request-info
POST /api/request-demo
GET /api/subscriptions/plans
POST /api/subscriptions/subscribe
GET /api/user/analysis
POST /api/user/analysis/submit
GET /api/user/analysis/status/:jobId
POST /api/chat/message


### Security & Secrets
Environment Variables (examples):
├─ MONGODB_URI
├─ JWT_SECRET
├─ SMTP_URL / EMAIL_API_KEY
├─ SMS_PROVIDER_KEY
├─ PAGE_INSIGHT_API_KEY
├─ KMS_KEY / ENCRYPTION_KEY
└─ STRIPE_API_KEY (for subscriptions)


### Tests & QA
tests/
├─ frontend/tests/unit
├─ frontend/tests/a11y
├─ backend/tests/unit
├─ backend/tests/integration
├─ e2e/
└─ perf/load tests


### CI/CD & Deployment
ci/
├─ pipeline.yml # run lint, unit tests, a11y checks, build artifacts
└─ publish artifacts to registry
Deployment stages:
├─ staging — automated deploy on merge to main
└─ production — gated deploy with manual approval
Monitoring & logging:
├─ Centralized logging (ELK/Datadog), health checks, error alerting
└─ Track auth and 2FA events; alert on abnormal spikes


### README (Developer Quick Start)
README.md should include:
├─ prerequisites (Node, Python, Mongo, Redis)
├─ local dev run (docker-compose up)
├─ setting environment vars (.env example)
├─ running tests (frontend / backend)
└─ how to seed sample data & create test user with 2FA enabled