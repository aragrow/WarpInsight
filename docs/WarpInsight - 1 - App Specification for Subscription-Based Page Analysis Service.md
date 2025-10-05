# App Specification for Subscription-Based Page Analysis Service

## Overview
This app allows users to subscribe to a service that analyzes web pages using PageSpeed Insights API by URL, sitemap, or CSV upload of URLs. The analysis uses Page Insight or similar tools. Results are stored in a MongoDB database with proper user isolation. Users can then interact with their data through a customized AI-powered chat interface.

## Technology Stack
- **Frontend**: React (modern, futuristic, simple, accessible)
- **Backend**: Python (FastAPI recommended for async support)
- **Database**: MongoDB (single collections with userId indexing for multi-tenancy)
- **Cache Layer**: Redis (session storage, rate limiting, analysis caching)
- **Analysis Tool**: PageSpeed Insights API or equivalent
- **Chat/AI**: OpenAI API / Anthropic Claude (configurable)
- **Vector Store**: Pinecone/Weaviate (for semantic search over analysis results)
- **Queue System**: Celery + Redis or RQ (background job processing)
- **Authentication**: JWT-based with multi-factor options
- **Accessibility**: WCAG 2.1 AA compliance minimum

## Development Phases

### Phase 1: MVP (Weeks 1-4)
- Basic authentication (email/password)
- Single URL analysis
- Simple results dashboard
- One subscription tier
- Manual payment (validate market fit)

### Phase 2: Core Features (Weeks 5-8)
- CSV upload (batch processing)
- Sitemap analysis
- Background job processing
- Progress tracking
- Basic subscription management

### Phase 3: Advanced Features (Weeks 9-12)
- AI chat interface with RAG
- Multiple 2FA methods
- Remember device functionality
- Advanced subscription tiers

### Phase 4: Enterprise Features (Weeks 13+)
- Team accounts
- API access
- White-label options
- Advanced analytics

## Frontend Requirements

### General
- Modern, futuristic, but simple UI design
- WCAG 2.1 AA accessibility standards minimum
- Keyboard navigation for all interactive elements
- Screen reader support with proper ARIA labels
- Color contrast ratios meeting accessibility guidelines
- Responsive design for desktop, tablet, and mobile
- Progressive Web App (PWA) considerations

### Pages and Features

#### 1. Welcome Page
- Hero section with value proposition
- Buttons for:
  - Request More Information
  - Request a Demo
  - View Subscriptions
  - Login
  - Create an Account
- Feature highlights with accessibility-friendly icons
- Social proof / testimonials section

#### 2. Request More Information Page
- Form to collect user contact info and inquiry details
- Fields: Name, Email, Company (optional), Message
- Submit button with loading state
- Success confirmation with toast notification
- Error handling with descriptive messages

#### 3. Request a Demo Page
- Form to schedule or request a demo
- Fields: Name, Email, Company, Preferred Date/Time, Use Case
- Calendar picker (accessible)
- Submit button with confirmation message
- Option for immediate sandbox access (Phase 2+)

#### 4. Subscriptions Page
- **Subscription Tiers:**
  - **Starter**: 100 URL analyses/month, 7-day data retention, email support
  - **Professional**: 1,000 URL analyses/month, 30-day retention, chat support, CSV upload
  - **Enterprise**: Unlimited analyses, 1-year retention, priority support, API access, team accounts
- Visual comparison table (accessible)
- Stripe integration for payment
- Upgrade/downgrade flows
- Usage monitoring dashboard

#### 5. Login Page
- User login form (email, password)
- "Remember this device" checkbox (Phase 3)
- Forgot password link
- 2FA challenge flow (Phase 3)
- Social login options (optional, Phase 4)

#### 6. Create Account Page
- User registration form (name, email, password, confirm password)
- Password strength indicator
- Terms of service acceptance
- Email verification flow
- Validation and error handling
- Optional: Company information for trial tier qualification

#### 7. Dashboard (Post-login)
- **Analysis Submission:**
  - Single URL input with validation
  - CSV upload (max 10,000 URLs, .csv format)
  - Sitemap URL input with auto-discovery
- **Job Queue Display:**
  - Active analyses with progress bars
  - Estimated completion time
  - Pause/resume/cancel controls
- **Results Summary:**
  - Recent analyses with key metrics
  - Filterable/sortable table
  - Export options (CSV, PDF)
  - Historical trend charts
- **Usage Statistics:**
  - Current month usage vs. limit
  - Historical usage graph
  - Upgrade prompts when nearing limits

#### 8. Customized Chat Interface (Phase 3)
- Chat UI to interact with analyzed data
- **AI Integration:**
  - RAG (Retrieval Augmented Generation) approach
  - Semantic search over user's analysis results
  - Context-aware responses with citations to specific analyses
- **Features:**
  - Conversation history
  - Suggested questions/prompts
  - Copy/export chat responses
  - Accessibility: keyboard navigation, screen reader announcements
- **Example Queries:**
  - "What are my slowest pages?"
  - "Show trends in Core Web Vitals over the last month"
  - "Which pages have accessibility issues?"

#### 9. Settings Page (Phase 3)
- Account information management
- 2FA enrollment/management
- Remembered devices list with revocation
- API key generation (Enterprise tier)
- Notification preferences
- Data export/deletion requests (GDPR compliance)

## Backend Requirements

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Create new account with email verification
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/logout` - Invalidate session
- `POST /api/auth/forgot-password` - Initiate password reset
- `POST /api/auth/reset-password` - Complete password reset
- `POST /api/auth/verify-email` - Confirm email address
- `POST /api/auth/2fa/enroll` - Enable 2FA (TOTP/SMS/Email)
- `POST /api/auth/2fa/verify` - Verify 2FA code
- `POST /api/auth/2fa/disable` - Disable 2FA
- `POST /api/auth/backup-codes/generate` - Generate backup codes
- `POST /api/auth/device/remember` - Remember device token
- `DELETE /api/auth/device/:deviceId` - Forget device

#### User Data Management
- `GET /api/user/profile` - Fetch user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/usage` - Get current usage statistics
- `GET /api/user/analyses` - List user's analysis results (paginated, filtered)
- `GET /api/user/analyses/:id` - Get specific analysis details
- `DELETE /api/user/analyses/:id` - Delete analysis result
- `POST /api/user/export` - Request data export

#### Analysis Processing
- `POST /api/analysis/url` - Submit single URL for analysis
- `POST /api/analysis/csv` - Upload CSV for batch analysis
- `POST /api/analysis/sitemap` - Submit sitemap URL for analysis
- `GET /api/analysis/jobs` - List active and completed jobs
- `GET /api/analysis/jobs/:jobId` - Get job status and progress
- `POST /api/analysis/jobs/:jobId/pause` - Pause job
- `POST /api/analysis/jobs/:jobId/resume` - Resume job
- `DELETE /api/analysis/jobs/:jobId` - Cancel job

#### Subscriptions
- `GET /api/subscriptions/plans` - List available plans
- `POST /api/subscriptions/subscribe` - Create subscription
- `PUT /api/subscriptions/change-plan` - Upgrade/downgrade
- `DELETE /api/subscriptions/cancel` - Cancel subscription
- `GET /api/subscriptions/current` - Get current subscription details
- `POST /api/subscriptions/webhook` - Stripe webhook handler

#### Chat Interface (Phase 3)
- `POST /api/chat/message` - Send message, receive AI response
- `GET /api/chat/history` - Retrieve conversation history
- `DELETE /api/chat/history` - Clear conversation history
- `GET /api/chat/suggestions` - Get suggested questions based on user data

#### Public Endpoints
- `POST /api/public/request-info` - Submit information request
- `POST /api/public/request-demo` - Submit demo request
- `GET /api/public/health` - Health check endpoint

### Data Storage

#### MongoDB Collections
**users**
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  passwordHash: String,
  name: String,
  company: String,
  emailVerified: Boolean,
  createdAt: Date,
  updatedAt: Date,
  // 2FA fields (Phase 3)
  totpSecret: String (encrypted),
  phone: String,
  mfaMethods: Array<String>, // ['totp', 'email', 'sms']
  backupCodes: Array<String> (hashed),
  rememberDevices: Array<{
    deviceId: String,
    deviceName: String,
    createdAt: Date,
    lastUsed: Date,
    token: String (hashed)
  }>
}
```

**analysis_results** (single collection, NOT per-user)
```javascript
{
  _id: ObjectId,
  userId: ObjectId (indexed),
  url: String (indexed),
  jobId: String (indexed),
  timestamp: Date (indexed),
  metrics: {
    performanceScore: Number,
    accessibilityScore: Number,
    bestPracticesScore: Number,
    seoScore: Number,
    lcp: Number, // Largest Contentful Paint
    fid: Number, // First Input Delay
    cls: Number, // Cumulative Layout Shift
    fcp: Number, // First Contentful Paint
    tti: Number, // Time to Interactive
    // ... additional PageSpeed metrics
  },
  issues: Array<{
    category: String,
    severity: String,
    description: String,
    recommendation: String
  }>,
  metadata: {
    device: String, // 'mobile' | 'desktop'
    connection: String,
    analysisVersion: String
  },
  rawData: Object, // Full PageSpeed response (for chat context)
  embeddings: Array<Number> // Vector embeddings for semantic search (Phase 3)
}
```

**analysis_jobs**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (indexed),
  jobId: String (unique, indexed),
  type: String, // 'single_url', 'csv', 'sitemap'
  status: String, // 'queued', 'processing', 'paused', 'completed', 'failed'
  progress: {
    total: Number,
    completed: Number,
    failed: Number,
    currentUrl: String
  },
  urls: Array<String>, // URLs to process
  results: Array<ObjectId>, // References to analysis_results
  createdAt: Date,
  startedAt: Date,
  completedAt: Date,
  estimatedCompletionTime: Date,
  errors: Array<{
    url: String,
    error: String,
    timestamp: Date
  }>
}
```

**subscriptions**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (unique, indexed),
  planId: String, // 'starter', 'professional', 'enterprise'
  status: String, // 'active', 'past_due', 'canceled', 'trialing'
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  currentPeriodStart: Date,
  currentPeriodEnd: Date,
  usage: {
    currentMonth: Number,
    limit: Number,
    resetDate: Date
  },
  paymentMethod: Object,
  cancelAtPeriodEnd: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**requests** (info/demo requests)
```javascript
{
  _id: ObjectId,
  type: String, // 'info' | 'demo'
  name: String,
  email: String,
  company: String,
  message: String,
  preferredDate: Date, // for demo requests
  status: String, // 'new', 'contacted', 'converted', 'closed'
  createdAt: Date
}
```

**chat_conversations** (Phase 3)
```javascript
{
  _id: ObjectId,
  userId: ObjectId (indexed),
  messages: Array<{
    role: String, // 'user' | 'assistant'
    content: String,
    timestamp: Date,
    sources: Array<ObjectId> // References to analysis_results used
  }>,
  createdAt: Date,
  updatedAt: Date
}
```

### Background Job Processing

#### Analysis Worker Architecture
- **Queue System**: Celery + Redis or RQ
- **Job Chunking**: Process URLs in batches of 10-50
- **Rate Limiting**: 
  - PageSpeed Insights API: 25,000 requests/day per project
  - Implement exponential backoff for rate limit errors
  - Queue management for concurrent users
- **Progress Tracking**: 
  - Real-time updates via WebSocket
  - Incremental results display
  - Pause/resume capability
- **Error Handling**:
  - Retry logic for transient failures (3 attempts)
  - Skip and log permanent failures
  - Continue processing remaining URLs
- **Caching Strategy**:
  - Cache PageSpeed results for 24 hours per URL
  - Reduce API calls for duplicate URLs
  - Redis for cache storage

### Security

#### Authentication & Authorization
- JWT tokens with short expiration (15 minutes)
- Refresh token rotation
- HttpOnly, Secure, SameSite cookies
- CSRF protection
- Rate limiting on authentication endpoints (5 attempts per 15 minutes)

#### Data Protection
- Passwords hashed with bcrypt (cost factor 12)
- Sensitive data encrypted at rest (AES-256)
- TLS 1.3 for data in transit
- API key management (Enterprise tier)
- Input validation and sanitization on all endpoints
- SQL injection prevention (parameterized queries)
- XSS protection (Content Security Policy)

#### Privacy & Compliance
- GDPR compliance:
  - Data export functionality
  - Right to deletion
  - Consent management
- Data retention policies per subscription tier
- Audit logging for sensitive operations

### Rate Limiting Strategy
- **Authentication**: 5 attempts per 15 minutes per IP
- **API Endpoints**: 
  - Starter: 100 requests/hour
  - Professional: 1,000 requests/hour
  - Enterprise: 10,000 requests/hour
- **Analysis Submission**: Based on subscription tier limits
- **Chat Interface**: 50 messages/hour (prevent abuse)

### Monitoring & Observability
- Structured logging (JSON format)
- Request tracing with correlation IDs
- Error tracking (Sentry or similar)
- Performance monitoring (APM)
- Key metrics:
  - API response times
  - PageSpeed API quota usage
  - Job queue length and processing time
  - Cache hit rates
  - Authentication success/failure rates
  - Subscription conversion funnel

## AI Chat Interface (Phase 3)

### Architecture
- **LLM Provider**: OpenAI GPT-4 or Anthropic Claude (configurable)
- **RAG Implementation**:
  - Vector embeddings of analysis results
  - Semantic search using Pinecone/Weaviate
  - Context injection with top-k relevant analyses
  - Citation of sources in responses

### Data Preparation
- Generate embeddings for each analysis result
- Index by userId for efficient retrieval
- Update embeddings on new analyses
- Periodic re-indexing for schema changes

### Prompt Engineering
- System prompt with role definition
- Context injection with relevant analysis data
- User intent classification
- Response formatting guidelines
- Safety guardrails

### Features
- Natural language queries about PageSpeed data
- Trend analysis over time periods
- Comparative analysis across pages
- Actionable recommendations
- Export insights to reports

## Accessibility Considerations

### WCAG 2.1 AA Compliance
- Semantic HTML5 elements
- ARIA labels and roles where needed
- Keyboard navigation (Tab, Enter, Escape, Arrow keys)
- Focus management (visible focus indicators, focus trapping in modals)
- Skip links for main content
- Color contrast ratio ≥ 4.5:1 for normal text, ≥ 3:1 for large text
- Text alternatives for images and icons
- Captions/transcripts for media (if applicable)
- Responsive text sizing (support browser zoom up to 200%)
- No reliance on color alone for information

### Screen Reader Support
- Descriptive link text (avoid "click here")
- Form labels properly associated
- Error messages announced via aria-live regions
- Status updates and notifications announced
- Table headers properly marked
- Heading hierarchy (h1-h6)

### Testing
- Automated: axe-core, Lighthouse accessibility audit
- Manual: Keyboard-only navigation testing
- Screen reader testing: NVDA, JAWS, VoiceOver
- User testing with people with disabilities

## Additional Technical Considerations

### Cost Management
- **PageSpeed Insights API**: Free tier = 25,000 queries/day
  - Monitor daily usage
  - Implement quotas per subscription tier
  - Alert when approaching limits
- **LLM API Costs**: 
  - Estimate $0.01-0.10 per chat message (depending on context size)
  - Set message limits per subscription tier
  - Cache common queries
- **Infrastructure**:
  - MongoDB Atlas: ~$57/month (M10 cluster)
  - Redis: ~$15/month (managed)
  - Hosting: ~$50-200/month (depending on scale)

### Scalability Plan
- Horizontal scaling of API servers
- Database read replicas for analysis queries
- CDN for static assets
- Background job worker auto-scaling
- Rate limiting and throttling
- Caching layer optimization

### Data Retention & Archival
- **Starter**: 7-day rolling retention, then auto-delete
- **Professional**: 30-day retention
- **Enterprise**: 1-year retention
- Archive to cold storage (S3 Glacier) after retention period
- User-initiated export before deletion

### Error Recovery
- Automatic retry for failed analyses (max 3 attempts)
- Graceful degradation when PageSpeed API is down
- Queue persistence (Redis AOF/RDB)
- Partial result saving (show what completed successfully)
- User notification on job failures with error details

### Testing Strategy
- **Unit Tests**: 80%+ coverage target
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Critical user flows (signup, analysis, subscription)
- **Accessibility Tests**: Automated (axe) + manual
- **Load Tests**: Simulate 100+ concurrent users
- **Security Tests**: OWASP Top 10 scanning

## Deployment & DevOps

### Environments
- **Development**: Local Docker Compose
- **Staging**: Auto-deploy on merge to `main`
- **Production**: Manual approval, blue-green deployment

### CI/CD Pipeline
1. Lint (ESLint, Flake8)
2. Unit tests
3. Integration tests
4. Accessibility tests
5. Build Docker images
6. Push to registry
7. Deploy to staging
8. Smoke tests
9. Manual approval
10. Deploy to production

### Monitoring Alerts
- API error rate > 5%
- Response time > 2 seconds (p95)
- PageSpeed API quota > 80%
- Job queue length > 1000
- Database connection pool exhaustion
- Authentication failure spike (> 20% in 5 minutes)
- Subscription webhook failures

## Success Metrics

### Product KPIs
- Monthly Active Users (MAU)
- Subscription conversion rate
- Customer churn rate
- Net Promoter Score (NPS)
- Average analyses per user
- Chat interface engagement rate

### Technical KPIs
- API uptime (target: 99.9%)
- Average response time (target: < 500ms)
- Job completion rate (target: > 98%)
- PageSpeed API success rate
- Cache hit rate (target: > 60%)

---

## Summary

This enhanced specification provides a comprehensive roadmap for building WarpInsight as a production-ready, scalable, accessible SaaS application. The phased approach ensures early market validation while maintaining a clear path to advanced features. Key differentiators include best-in-class accessibility, AI-powered insights, and flexible subscription tiers.

**Next Steps:**
1. Set up development environment
2. Implement Phase 1 MVP features
3. Beta testing with 10-20 users
4. Gather feedback and iterate
5. Launch Phase 2 with subscription management
6. Scale infrastructure based on user growth