
import { useEffect, useState } from 'react';
import axios from 'axios';
import './Apply.css';

const API = 'http://127.0.0.1:8000/api';

function Apply() {
  const params = new URLSearchParams(window.location.search);
  const franchiseId = params.get('id');

  const [franchise, setFranchise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    investment_budget: '',
    message: ''
  });

  useEffect(() => {
    if (!franchiseId) {
      setLoading(false);
      return;
    }

    axios.get(`${API}/franchises/`)
      .then(response => {
        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        const selected = data.find(
          item => String(item.id) === String(franchiseId)
        );

        setFranchise(selected || null);
      })
      .catch(() => setMessage('Unable to load franchise details.'))
      .finally(() => setLoading(false));
  }, [franchiseId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setSuccess(false);

    const token = localStorage.getItem('access');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    if (!franchiseId || !franchise) {
      setMessage('Please select a valid franchise.');
      return;
    }

    try {
      setSubmitting(true);

      await axios.post(
        `${API}/applications/`,
        {
          ...form,
          franchise: Number(franchiseId)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSuccess(true);
      setMessage('Your application has been submitted successfully!');

      setForm({
        full_name: '',
        email: '',
        phone: '',
        address: '',
        investment_budget: '',
        message: ''
      });

    } catch (error) {
      const errorData = error.response?.data;

      setMessage(
        errorData
          ? JSON.stringify(errorData)
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="apply-loading">
        <div className="apply-spinner"></div>
        <p>Preparing your application...</p>
      </div>
    );
  }

  if (!franchise) {
    return (
      <div className="apply-loading">
        <h2>Franchise not found</h2>
        <p>Please select a valid franchise from your dashboard.</p>
        <button onClick={() => window.location.href = '/dashboard'}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="apply-page">

      <nav className="apply-navbar">
        <a href="/dashboard" className="apply-logo">
          Franchise<span>Nepal.</span>
        </a>

        <a href="/dashboard" className="apply-nav-back">
          ← Back to Dashboard
        </a>
      </nav>

      <main className="apply-main">

        <div className="apply-heading">
          <span className="apply-eyebrow">
            YOUR NEXT BUSINESS CHAPTER
          </span>

          <h1>Let's build something <span>great.</span></h1>

          <p>
            Take the first step towards business ownership.
            Tell us a little about yourself and your investment plans.
          </p>
        </div>

        <div className="apply-layout">

          <aside className="apply-sidebar">
            <div className="apply-selected">

              <span className="apply-sidebar-label">
                SELECTED OPPORTUNITY
              </span>

              {franchise.image ? (
                <img
                  src={franchise.image}
                  alt={franchise.name}
                  className="apply-franchise-image"
                />
              ) : (
                <div className="apply-franchise-placeholder">
                  {franchise.name}
                </div>
              )}

              <div className="apply-franchise-details">
                <span className="apply-category">
                  {franchise.category}
                </span>

                <h2>{franchise.name}</h2>

                <p className="apply-location">
                  <span>⌖</span> {franchise.location}
                </p>

                <div className="apply-investment-box">
                  <span>Estimated investment</span>
                  <strong>
                    NPR {Number(franchise.investment).toLocaleString()}
                  </strong>
                </div>
              </div>

              <div className="apply-info-note">
                <div className="apply-note-icon">✓</div>
                <div>
                  <strong>What happens next?</strong>
                  <p>
                    Our team will review your application.
                    You can monitor its progress from your dashboard.
                  </p>
                </div>
              </div>

              <div className="apply-trust">
                <span>✓ Secure application</span>
                <span>✓ Direct opportunity access</span>
              </div>

            </div>
          </aside>

          <section className="apply-form-section">

            <div className="apply-form-heading">
              <span className="apply-step">APPLICATION FORM · STEP 01</span>
              <h2>Applicant information</h2>
              <p>Fill in your details so we can get in touch with you.</p>
            </div>

            <form onSubmit={handleSubmit} className="apply-form">

              <div className="apply-form-grid">

                <div className="apply-field">
                  <label htmlFor="full_name">Full name <span>*</span></label>
                  <input
                    id="full_name"
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div className="apply-field">
                  <label htmlFor="email">Email address <span>*</span></label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="apply-field">
                  <label htmlFor="phone">Phone number <span>*</span></label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Your contact number"
                    required
                  />
                </div>

                <div className="apply-field">
                  <label htmlFor="address">Your address <span>*</span></label>
                  <input
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="City, district"
                    required
                  />
                </div>

                <div className="apply-field apply-full-width">
                  <label htmlFor="investment_budget">
                    Available investment budget (NPR) <span>*</span>
                  </label>
                  <input
                    id="investment_budget"
                    type="number"
                    name="investment_budget"
                    value={form.investment_budget}
                    onChange={handleChange}
                    placeholder="Enter your available budget"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>

                <div className="apply-field apply-full-width">
                  <label htmlFor="message">
                    Tell us about your business interest
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Share your plans, experience, or why this opportunity interests you..."
                    rows="5"
                  />
                </div>

              </div>

              {message && (
                <div className={`apply-message ${success ? 'success' : 'error'}`}>
                  {message}
                </div>
              )}

              <div className="apply-submit-area">
                <p>
                  By submitting this form, you confirm that the information
                  provided is accurate.
                </p>

                <button
                  type="submit"
                  className="apply-submit-button"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit application →'}
                </button>
              </div>

            </form>
          </section>

        </div>
      </main>

      <footer className="apply-footer">
        <h3>Franchise<span>Nepal.</span></h3>
        <p>Connecting entrepreneurs with business opportunities across Nepal.</p>
        <small>© 2026 Franchise Nepal. All rights reserved.</small>
      </footer>

    </div>
  );
}

export default Apply;
