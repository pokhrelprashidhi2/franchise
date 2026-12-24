
import { useEffect, useState } from 'react';
import axios from 'axios';
import './Dashboard.css';

const API = 'http://127.0.0.1:8000/api';

function Dashboard() {
  const [franchises, setFranchises] = useState([]);
  const [filteredFranchises, setFilteredFranchises] = useState([]);
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  const [error, setError] = useState('');
  const [applicationError, setApplicationError] = useState('');
  const [username, setUsername] = useState('User');

  // Franchise comparison
  const [compareIds, setCompareIds] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    try {
      const payload = JSON.parse(
        atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
      );

      if (payload.username) setUsername(payload.username);
    } catch {
      setUsername('User');
    }

    fetchFranchises();
    fetchApplications();
  }, []);

  const fetchFranchises = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${API}/franchises/`);
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      setFranchises(data);
      setFilteredFranchises(data);
    } catch {
      setError('Unable to load franchises. Please check your backend server.');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    const token = localStorage.getItem('access');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    try {
      setApplicationsLoading(true);
      setApplicationError('');

      const response = await axios.get(`${API}/applications/`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setApplications(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
      setApplicationError(
        err.response?.status === 401
          ? 'Your login session has expired. Please log in again.'
          : 'Unable to load your applications.'
      );
    } finally {
      setApplicationsLoading(false);
    }
  };

  useEffect(() => {
    let results = [...franchises];

    if (search.trim()) {
      results = results.filter((franchise) =>
        `${franchise.name} ${franchise.category} ${franchise.location}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (category !== 'All') {
      results = results.filter(
        (franchise) => franchise.category === category
      );
    }

    setFilteredFranchises(results);
  }, [search, category, franchises]);

  const categories = [
    'All',
    ...new Set(franchises.map(item => item.category).filter(Boolean))
  ];

  const compareFranchises = franchises.filter(
    franchise => compareIds.includes(franchise.id)
  );

  const toggleCompare = (franchise) => {
    setCompareIds(current => {
      if (current.includes(franchise.id)) {
        return current.filter(id => id !== franchise.id);
      }

      if (current.length >= 3) {
        alert('You can compare a maximum of 3 franchises.');
        return current;
      }

      return [...current, franchise.id];
    });
  };

  const removeComparison = (id) => {
    setCompareIds(current => current.filter(item => item !== id));
  };

  const clearComparison = () => {
    setCompareIds([]);
    setShowComparison(false);
  };

  const formatInvestment = (amount) => {
    return `NPR ${Number(amount || 0).toLocaleString('en-IN')}`;
  };

  const applyForFranchise = (franchise) => {
    if (!localStorage.getItem('access')) {
      window.location.href = '/login';
      return;
    }

    window.location.href = `/apply?id=${franchise.id}`;
  };

  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    window.location.href = '/login';
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const approvedCount = applications.filter(
    item => item.status?.toLowerCase() === 'approved'
  ).length;

  const pendingCount = applications.filter(
    item => item.status?.toLowerCase() === 'pending'
  ).length;

  return (
    <div className="fn-dashboard">

      {/* SIDEBAR */}
      <aside className="fn-sidebar">
        <a href="/" className="fn-brand">
          FRANCHISE <span>NEPAL.</span>
        </a>

        <div className="fn-sidebar-label">WORKSPACE</div>

        <nav className="fn-sidebar-nav">
          <a href="/dashboard" className="active">
            <span>⌂</span> Dashboard
          </a>

          <a href="#my-applications">
            <span>▤</span> My Applications
          </a>

          <a href="#franchise-list">
            <span>◇</span> Explore Franchises
          </a>

          <a href="#franchise-comparison">
            <span>⇄</span> Compare Franchises
          </a>
        </nav>

        <div className="fn-sidebar-bottom">
          <div className="fn-sidebar-user">
            <div className="fn-avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{username}</strong>
              <span>Member account</span>
            </div>
          </div>

          <button onClick={handleLogout} className="fn-logout">
            ↪ &nbsp; Sign out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="fn-main">

        <header className="fn-topbar">
          <div>
            <span className="fn-topbar-label">
              FRANCHISE NEPAL / MEMBER PORTAL
            </span>
            <h2>Member Dashboard</h2>
          </div>

          <div className="fn-topbar-right">
            <span className="fn-member-status">● Active Member</span>

            <div className="fn-avatar top-avatar">
              {username.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="fn-dashboard-content">

          {/* WELCOME */}
          <section className="fn-welcome">
            <div>
              <span className="fn-eyebrow">YOUR BUSINESS JOURNEY</span>

              <h1>Welcome back, {username}.</h1>

              <p>
                Discover opportunities, track your applications, and take
                your next step towards business ownership.
              </p>

              <a href="#franchise-list" className="fn-welcome-button">
                Explore opportunities <span>↗</span>
              </a>
            </div>

            <div className="fn-welcome-decoration">
              <span>BUILD</span>
              <strong>
                Something<br />
                <em>Remarkable.</em>
              </strong>
              <small>DISCOVER · CONNECT · GROW</small>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="fn-stats">

            <article className="fn-stat-card">
              <span className="fn-stat-icon">◇</span>
              <div>
                <span>Available opportunities</span>
                <strong>{loading ? '—' : franchises.length}</strong>
              </div>
            </article>

            <article className="fn-stat-card">
              <span className="fn-stat-icon">▤</span>
              <div>
                <span>Total applications</span>
                <strong>
                  {applicationsLoading ? '—' : applications.length}
                </strong>
              </div>
            </article>

            <article className="fn-stat-card">
              <span className="fn-stat-icon">◷</span>
              <div>
                <span>Pending applications</span>
                <strong>
                  {applicationsLoading ? '—' : pendingCount}
                </strong>
              </div>
            </article>

            <article className="fn-stat-card">
              <span className="fn-stat-icon">✓</span>
              <div>
                <span>Approved applications</span>
                <strong>
                  {applicationsLoading ? '—' : approvedCount}
                </strong>
              </div>
            </article>

          </section>

          {/* APPLICATION TRACKER */}
          <section className="fn-applications" id="my-applications">

            <div className="fn-section-heading">
              <div>
                <span className="fn-eyebrow">APPLICATION TRACKER</span>
                <h2>My Applications</h2>
                <p>
                  Follow the progress of your submitted applications.
                </p>
              </div>

              <span className="fn-total-badge">
                {applications.length} Total
              </span>
            </div>

            {applicationsLoading && (
              <div className="fn-empty-state">
                Loading your applications...
              </div>
            )}

            {!applicationsLoading && applicationError && (
              <div className="fn-error">
                {applicationError}
                <button onClick={fetchApplications}>Try Again</button>
              </div>
            )}

            {!applicationsLoading && !applicationError && (
              applications.length ? (
                <div className="fn-application-grid">

                  {applications.map(application => (
                    <article
                      className="fn-application-card"
                      key={application.id}
                    >

                      <div className="fn-application-top">
                        <div>
                          <span>FRANCHISE OPPORTUNITY</span>
                          <h3>
                            {application.franchise_name || 'Franchise'}
                          </h3>
                        </div>

                        <span
                          className={`fn-status ${
                            application.status?.toLowerCase()
                          }`}
                        >
                          {application.status || 'Pending'}
                        </span>
                      </div>

                      <div className="fn-application-info">

                        <div>
                          <span>Applicant</span>
                          <strong>{application.full_name}</strong>
                        </div>

                        <div>
                          <span>Investment budget</span>
                          <strong>
                            {formatInvestment(application.investment_budget)}
                          </strong>
                        </div>

                        <div>
                          <span>Submitted on</span>
                          <strong>
                            {formatDate(application.applied_at)}
                          </strong>
                        </div>

                      </div>
                    </article>
                  ))}

                </div>
              ) : (
                <div className="fn-empty-state">
                  <span className="fn-empty-icon">◇</span>
                  <h3>No applications yet</h3>
                  <p>
                    Once you apply for a franchise, your application
                    will appear here.
                  </p>
                  <a href="#franchise-list">
                    Explore opportunities →
                  </a>
                </div>
              )
            )}

          </section>

          {/* FRANCHISE COMPARISON */}
          <section
            className="fn-comparison"
            id="franchise-comparison"
          >

            <div className="fn-section-heading">
              <div>
                <span className="fn-eyebrow">
                  MAKE AN INFORMED DECISION
                </span>
                <h2>Compare Opportunities</h2>
                <p>
                  Compare up to three franchises side by side before investing.
                </p>
              </div>

              {compareIds.length > 0 && (
                <button
                  className="fn-clear-compare"
                  onClick={clearComparison}
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="fn-comparison-summary">
              <span>
                {compareIds.length} of 3 opportunities selected
              </span>

              <button
                onClick={() => setShowComparison(!showComparison)}
                disabled={compareIds.length < 2}
              >
                {showComparison ? 'Hide comparison ↑' : 'View comparison ↓'}
              </button>
            </div>

            {compareIds.length === 0 && (
              <div className="fn-comparison-empty">
                <span>⇄</span>
                <h3>Start comparing franchises</h3>
                <p>
                  Select franchises below using the Compare button
                  to see their differences side by side.
                </p>
                <a href="#franchise-list">
                  Browse franchises ↓
                </a>
              </div>
            )}

            {compareIds.length === 1 && (
              <div className="fn-comparison-empty">
                <h3>Select one more franchise</h3>
                <p>
                  You need at least two opportunities to compare.
                </p>
                <a href="#franchise-list">
                  Select another franchise ↓
                </a>
              </div>
            )}

            {showComparison && compareFranchises.length >= 2 && (
              <div className="fn-comparison-table-wrap">

                <table className="fn-comparison-table">

                  <thead>
                    <tr>
                      <th>Comparison</th>

                      {compareFranchises.map(franchise => (
                        <th key={franchise.id}>
                          <div className="fn-compare-heading">
                            <strong>{franchise.name}</strong>

                            <button
                              onClick={() => removeComparison(franchise.id)}
                            >
                              Remove ×
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>

                    <tr>
                      <td>Category</td>

                      {compareFranchises.map(item => (
                        <td key={item.id}>
                          {item.category || 'Not specified'}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td>Required investment</td>

                      {compareFranchises.map(item => (
                        <td key={item.id} className="fn-compare-price">
                          {formatInvestment(item.investment)}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td>Location</td>

                      {compareFranchises.map(item => (
                        <td key={item.id}>
                          {item.location || 'Not specified'}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td>Business overview</td>

                      {compareFranchises.map(item => (
                        <td key={item.id}>
                          {item.description || 'No description available'}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td>Action</td>

                      {compareFranchises.map(item => (
                        <td key={item.id}>
                          <button
                            className="fn-compare-apply"
                            onClick={() => applyForFranchise(item)}
                          >
                            Apply Now ↗
                          </button>
                        </td>
                      ))}
                    </tr>

                  </tbody>
                </table>
              </div>
            )}

          </section>

          {/* EXPLORE FRANCHISES */}
          <section className="fn-franchises" id="franchise-list">

            <div className="fn-section-heading">
              <div>
                <span className="fn-eyebrow">
                  DISCOVER YOUR NEXT MOVE
                </span>
                <h2>Explore Franchises</h2>
                <p>
                  Find a business opportunity that matches your ambitions.
                </p>
              </div>

              <span className="fn-total-badge">
                {filteredFranchises.length} Opportunities
              </span>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="fn-filter-bar">

              <div className="fn-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search by franchise, category or location..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {categories.map(item => (
                  <option key={item} value={item}>
                    {item === 'All' ? 'All Categories' : item}
                  </option>
                ))}
              </select>

            </div>

            {loading && (
              <div className="fn-empty-state">
                Loading franchise opportunities...
              </div>
            )}

            {!loading && error && (
              <div className="fn-error">
                {error}
                <button onClick={fetchFranchises}>Try Again</button>
              </div>
            )}

            {!loading && !error && (
              filteredFranchises.length ? (

                <div className="fn-franchise-grid">

                  {filteredFranchises.map(franchise => (

                    <article
                      className="fn-franchise-card"
                      key={franchise.id}
                    >

                      <div className="fn-franchise-image">

                        {franchise.image ? (
                          <img
                            src={franchise.image}
                            alt={franchise.name}
                          />
                        ) : (
                          <div className="fn-image-placeholder">
                            FN.
                          </div>
                        )}

                        <span className="fn-image-category">
                          {franchise.category || 'BUSINESS'}
                        </span>

                      </div>

                      <div className="fn-franchise-info">

                        <span className="fn-location">
                          <span>⌖</span> {franchise.location || 'Nepal'}
                        </span>

                        <h3>{franchise.name}</h3>

                        <p className="fn-description">
                          {franchise.description ||
                            'Explore this franchise opportunity and discover its business potential.'}
                        </p>

                        <div className="fn-investment">
                          <div>
                            <span>REQUIRED INVESTMENT</span>
                            <strong>
                              {formatInvestment(franchise.investment)}
                            </strong>
                          </div>
                        </div>

                        <div className="fn-franchise-actions">

                          <button
                            onClick={() => toggleCompare(franchise)}
                            className={`fn-compare-button ${
                              compareIds.includes(franchise.id)
                                ? 'selected'
                                : ''
                            }`}
                          >
                            {compareIds.includes(franchise.id)
                              ? '✓ Added to Compare'
                              : '+ Compare'}
                          </button>

                          <button
                            onClick={() => applyForFranchise(franchise)}
                            className="fn-view-button"
                          >
                            View Opportunity <span>↗</span>
                          </button>

                        </div>

                      </div>
                    </article>

                  ))}

                </div>

              ) : (
                <div className="fn-empty-state">
                  <h3>No franchises found</h3>
                  <p>
                    Try changing your search or category filter.
                  </p>
                </div>
              )
            )}

          </section>

        </div>

        <footer className="fn-footer">
          <span>© 2026 Franchise Nepal. All rights reserved.</span>
          <span>BUILT FOR AMBITION. MADE FOR NEPAL.</span>
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
