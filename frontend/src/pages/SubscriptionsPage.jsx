// frontend/src/pages/SubscriptionsPage.jsx
import { Link } from 'react-router-dom';
import '../../styles/welcome.css';
import '../../styles/subscriptions.css';

const plans = [
  { 
    id: 'starter', 
    title: 'Starter', 
    price: '$0', 
    period: '/month',
    features: [
      '100 URL analyses/month',
      '7-day data retention',
      'Basic analytics',
      'CSV upload',
      'Email support'
    ] 
  },
  { 
    id: 'professional', 
    title: 'Professional', 
    price: '$29', 
    period: '/month',
    features: [
      '1,000 URL analyses/month',
      '30-day data retention',
      'Chat with your Data',
      'CSV upload',
      'SEO & AIO Recomendations',
      'Chat support',
      'Advanced analytics',
      'Export reports'
    ],
    popular: true
  },
  { 
    id: 'enterprise', 
    title: 'Enterprise', 
    price: 'Custom', 
    period: '',
    features: [
      'Unlimited analyses',
      '1-year data retention',
      'Chat with your Data',
      'Priority support',
      'CSV upload',
      'SEO & AIO Recomendations',
      'API access',
      'Team accounts',
      'Advanced analytics',
      'Export reports',
      'Custom integrations',
      'Our Staff in your Team'
    ] 
  }
];

function SubscriptionsPage() {
  return (
    <div className="welcome-root">
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Navigation Bar */}
      <nav className="welcome-nav" role="navigation" aria-label="Main navigation">
        <div className="nav-container">
          <div className="nav-brand">
            <Link to="/" aria-label="WarpInsight home">
              WarpInsight
            </Link>
          </div>
          <div className="nav-links">
            <Link to="/subscriptions" className="nav-link nav-link-active" aria-label="View subscription plans" aria-current="page">
              Subscriptions
            </Link>
            <Link to="/login" className="nav-link" aria-label="Log in to your WarpInsight account">
              Login
            </Link>
            <Link to="/create-account" className="nav-link nav-link-cta" aria-label="Create a new WarpInsight account">
              Create account
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main id="main-content" className="subscriptions-main">
        {/* Header Section */}
        <section className="subscriptions-header">
          <h1 className="subscriptions-title">Choose Your Plan</h1>
          <p className="subscriptions-subtitle">
            Choose a plan that fits your needs. You can upgrade or cancel anytime.
          </p>
        </section>

        {/* Plans Grid */}
        <section 
          aria-labelledby="plans-heading" 
          className="plans-grid"
        >
          <h2 id="plans-heading" className="sr-only">Available plans</h2>

          {plans.map(plan => (
            <article 
              key={plan.id} 
              className={`plan-card ${plan.popular ? 'plan-card-popular' : ''}`}
            >
              {plan.popular && (
                <div className="plan-badge">Most Popular</div>
              )}
              
              <header className="plan-header">
                <h3 className="plan-title">{plan.title}</h3>
                <div className="plan-price">
                  <span className="price-amount">{plan.price}</span>
                  {plan.period && <span className="price-period">{plan.period}</span>}
                </div>
              </header>

              <ul className="plan-features">
                {plan.features.map((feature, i) => (
                  <li key={i} className="plan-feature">
                    <span className="feature-icon" aria-hidden="true">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="plan-action">
                <button
                  onClick={() => alert(`Selected plan: ${plan.title}`)}
                  className={`plan-button ${plan.popular ? 'plan-button-primary' : 'plan-button-secondary'}`}
                  aria-label={`Subscribe to ${plan.title} plan`}
                >
                  {plan.price === '$0' ? 'Get Started' : plan.price === 'Custom' ? 'Contact Sales' : 'Subscribe'}
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Additional Info */}
        <section className="billing-info">
          <h2 className="billing-title">Billing Information</h2>
          <p className="billing-text">
            All plans include secure payment processing via Stripe. Cancel anytime with no hidden fees.
            Enterprise plans include custom SLAs and dedicated support.
          </p>
          <p className="billing-note">
            <strong>Note:</strong> Billing functionality is not yet connected — this is a demo UI.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="welcome-footer" role="contentinfo">
        <p>&copy; {new Date().getFullYear()} WarpInsight. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default SubscriptionsPage;