// frontend/src/pages/RequestDemoPage.jsx
import React from 'react';

function RequestDemoPage() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: 800, margin: '0 auto' }}>
      <h1>Request a Demo</h1>
      <p>Schedule a demo to see WarpInsight in action — tell us a little about your needs and preferred times.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Replace with real submit handler
          alert('Demo request submitted (demo only).');
        }}
        style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}
        aria-label="Request a demo form"
      >
        <div>
          <label htmlFor="name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Full name
          </label>
          <input id="name" name="name" required style={{ width: '100%', padding: '0.6rem', borderRadius: 6, border: '1px solid #ccc' }} />
        </div>

        <div>
          <label htmlFor="email" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Email
          </label>
          <input id="email" name="email" type="email" required style={{ width: '100%', padding: '0.6rem', borderRadius: 6, border: '1px solid #ccc' }} />
        </div>

        <div>
          <label htmlFor="company" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Company (optional)
          </label>
          <input id="company" name="company" style={{ width: '100%', padding: '0.6rem', borderRadius: 6, border: '1px solid #ccc' }} />
        </div>

        <div>
          <label htmlFor="preferred" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Preferred date/time (optional)
          </label>
          <input id="preferred" name="preferred" placeholder="e.g. Tue 10am-12pm" style={{ width: '100%', padding: '0.6rem', borderRadius: 6, border: '1px solid #ccc' }} />
        </div>

        <div>
          <label htmlFor="message" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
            Additional details
          </label>
          <textarea id="message" name="message" rows="5" style={{ width: '100%', padding: '0.6rem', borderRadius: 6, border: '1px solid #ccc' }} />
        </div>

        <div>
          <button
            type="submit"
            style={{
              padding: '0.75rem 1.25rem',
              backgroundColor: '#0066ff',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 700
            }}
          >
            Request Demo
          </button>
        </div>
      </form>
    </div>
  );
}

export default RequestDemoPage;