
import { useState } from 'react';
import axios from 'axios';
import './Login.css';

const API = 'http://127.0.0.1:8000/api';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/token/`, {
        username: username.trim(),
        password
      });

      const { access, refresh } = response.data;

      localStorage.setItem('access', access);
      localStorage.setItem('refresh', refresh);

      const userResponse = await axios.get(`${API}/users/me/`, {
        headers: { Authorization: `Bearer ${access}` }
      });

      window.location.href =
        userResponse.data.is_staff || userResponse.data.is_superuser
          ? '/admin-dashboard'
          : '/dashboard';

    } catch (err) {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');

      setError(
        err.response?.status === 401
          ? 'Incorrect username or password.'
          : 'Unable to connect to the server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-login">
      <header className="login-topbar">
        <a href="/" className="login-logo">
          FRANCHISE<span>NEPAL</span><i>.</i>
        </a>
        <a href="/" className="login-home-link">← Back to website</a>
      </header>

      <main className="login-main">
        <section className="login-visual">
          <div className="login-visual-content">
            <span className="login-eyebrow">YOUR NEXT CHAPTER</span>
            <h1>Ambition deserves<br /><em>an opportunity.</em></h1>
            <p>
              Welcome back to Franchise Nepal.
              Continue exploring opportunities and building
              your business journey.
            </p>
            <div className="login-visual-bottom">
              <span>DISCOVER</span>
              <span>CONNECT</span>
              <span>GROW</span>
            </div>
          </div>
        </section>

        <section className="login-form-side">
          <div className="login-form-wrapper">
            <span className="login-form-kicker">WELCOME BACK</span>
            <h2>Sign in to your account.</h2>
            <p className="login-subtitle">
              Enter your details to access your account.
            </p>

            <form onSubmit={handleLogin}>
              <div className="login-field">
                <label htmlFor="username">USERNAME</label>
                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="password">PASSWORD</label>
                <div className="login-password-box">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </div>

              {error && <div className="login-error">{error}</div>}

              <button
                type="submit"
                className="premium-login-button"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in to account'}
                {!loading && <span>↗</span>}
              </button>
            </form>

            <div className="login-register">
              New to Franchise Nepal?
              <a href="/register"> Create an account</a>
            </div>

            <div className="login-secure">
              <span>✦</span> Your account access is protected.
            </div>
          </div>
        </section>
      </main>

      <footer className="login-bottom">
        <span>© 2026 Franchise Nepal</span>
        <span>BUILT FOR AMBITION. MADE FOR NEPAL.</span>
      </footer>
    </div>
  );
}

export default Login;
