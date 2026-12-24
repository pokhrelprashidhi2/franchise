
import { useState } from 'react';
import axios from 'axios';
import './Register.css';

const API = 'http://127.0.0.1:8000/api';

function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    phone: '',
    address: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');
    setSuccess(false);
    setLoading(true);

    try {
      await axios.post(`${API}/users/register/`, form);

      setSuccess(true);
      setMessage('Your account has been created successfully.');

      setForm({
        username: '',
        email: '',
        password: '',
        phone: '',
        address: ''
      });
    } catch (error) {
      const errors = error.response?.data;

      setMessage(
        errors?.username?.[0] ||
        errors?.email?.[0] ||
        errors?.password?.[0] ||
        errors?.phone?.[0] ||
        errors?.address?.[0] ||
        errors?.detail ||
        'Registration failed. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <section className="register-visual">
        <a href="/" className="register-brand">
          FRANCHISE <span>NEPAL</span>
        </a>

        <div className="register-visual-content">
          <span className="register-eyebrow">
            YOUR BUSINESS JOURNEY STARTS HERE
          </span>

          <h1>
            Turn your
            <br />
            ambition into
            <br />
            <span>opportunity.</span>
          </h1>

          <p>
            Discover franchise opportunities, connect with established
            brands, and take your next step towards business ownership.
          </p>

          <div className="register-visual-bottom">
            <span>Discover. Connect. Grow.</span>
            <span>01 — 03</span>
          </div>
        </div>
      </section>

      <section className="register-form-side">
        <div className="register-form-wrapper">
          <a href="/" className="register-mobile-brand">
            FRANCHISE <span>NEPAL</span>
          </a>

          <div className="register-heading">
            <span className="register-eyebrow">GET STARTED</span>
            <h2>Create your account</h2>
            <p>
              Join our community and explore business opportunities
              across Nepal.
            </p>
          </div>

          <form onSubmit={handleRegister} className="register-form">
            <div className="register-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="password">Password</label>
              <div className="register-password">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="register-show-password"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="phone">Phone number <span>(Optional)</span></label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Your contact number"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
            </div>

            <div className="register-field">
              <label htmlFor="address">Address <span>(Optional)</span></label>
              <input
                id="address"
                name="address"
                type="text"
                placeholder="Your location"
                value={form.address}
                onChange={handleChange}
                autoComplete="street-address"
              />
            </div>

            {message && (
              <div className={`register-message ${success ? 'success' : 'error'}`}>
                {message}
                {success && (
                  <a href="/login"> Go to login</a>
                )}
              </div>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="register-login-link">
            Already have an account? <a href="/login">Sign in</a>
          </p>

          <p className="register-terms">
            By creating an account, you agree to use Franchise Nepal
            responsibly.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
