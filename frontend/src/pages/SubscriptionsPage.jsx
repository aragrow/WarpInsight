// frontend/src/pages/SubscriptionsPage.jsx
import React from 'react';

const plans = [
  { id: 'free', title: 'Free', price: '$0', features: ['Basic analytics', 'Community support'] },
  { id: 'pro', title: 'Pro', price: '$19/mo', features: ['Advanced reports', 'Priority support', 'Custom dashboards'] },
  { id: 'enterprise', title: 'Enterprise', price: 'Contact us', features: ['SLA', 'Dedicated account', 'Onboarding'] }
];

function SubscriptionsPage() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial', color: '#071122' }}>
      <h1>Subscriptions</h1>
      <p>Choose a plan that fits your team's needs. You can upgrade or cancel anytime.</p>

      <section aria-labelledby="plans-heading" style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '1.5rem' }}>
        <h2 id="plans-heading" style={{ position: 'absolute', left: '-9999px', top: 'auto', width: '1px', height: '1px', overflow: 'hidden' }}>Available plans</h2>

        {plans.map(plan => (
          <article key={plan.id} style={{ border: '1px solid #e6eef6', borderRadius: 8, padding: '1rem', background: '#fff' }}>
            <header>
              <h3 style={{ margin: 0 }}>{plan.title}</h3>
              <p style={{ margin: '0.25rem 0 1rem', fontWeight: 700 }}>{plan.price}</p>
            </header>

            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
              {plan.features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>

            <div style={{ marginTop: '1rem' }}>
              <button
                onClick={() => alert(`Selected plan: ${plan.title}`)}
                style={{
                  padding: '0.6rem 0.9rem',
                  backgroundColor: '#007bff',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontWeight: 700
                }}
                aria-label={`Subscribe to ${plan.title} plan`}
              >
                {plan.price === '$0' ? 'Get started' : plan.price === 'Contact us' ? 'Contact sales' : 'Subscribe'}
              </button>
            </div>
          </article>
        ))}
      </section>

      <section style={{ marginTop: '2rem', maxWidth: 720 }}>
        <h2>Billing details</h2>
        <p style={{ marginTop: 0 }}>Billing functionality is not yet connected — this is a demo UI. If you want, I can wire this up to your billing API (Stripe, Paddle, etc.).</p>
      </section>
    </main>
  );
}

export default SubscriptionsPage;