// frontend/src/pages/RequestInfoPage.jsx
import React from 'react';

function RequestInfoPage() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Request Information</h1>
      <p>Please fill out the form below to request more information about WarpInsight.</p>

      <form style={{ display: 'grid', gap: '1rem', marginTop: '2rem' }}>
        <div>
          <label htmlFor="name" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Name:</label>
          <input 
            type="text" 
            id="name" 
            name="name" 
            required 
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }} 
          />
        </div>
        <div>
          <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Email:</label>
          <input 
            type="email" 
            id="email" 
            name="email" 
            required 
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }} 
          />
        </div>
        <div>
          <label htmlFor="message" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Your Message:</label>
          <textarea 
            id="message" 
            name="message" 
            rows="5" 
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
          ></textarea>
        </div>
        <button 
          type="submit" 
          style={{ 
            padding: '1rem 1.5rem', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer', 
            fontSize: '1rem',
            fontWeight: 'bold'
          }}
        >
          Submit Request
        </button>
      </form>
    </div>
  );
}

export default RequestInfoPage;