
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './Admin.css';

const API = 'http://127.0.0.1:8000/api';

const STATUSES = ['Pending', 'Under Review', 'Approved', 'Rejected'];

const EMPTY_FRANCHISE = {
  name: '',
  category: '',
  description: '',
  investment: '',
  location: '',
  image: '',
  contact_email: '',
  is_active: true
};

function Admin() {
  const [applications, setApplications] = useState([]);
  const [franchises, setFranchises] = useState([]);

  const [loading, setLoading] = useState(true);
  const [franchiseLoading, setFranchiseLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const [activePage, setActivePage] = useState('Overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [franchiseSearch, setFranchiseSearch] = useState('');

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [statusEditing, setStatusEditing] = useState(false);
  const [statusDraft, setStatusDraft] = useState('Pending');

  const [showFranchiseForm, setShowFranchiseForm] = useState(false);
  const [editingFranchise, setEditingFranchise] = useState(null);
  const [franchiseForm, setFranchiseForm] = useState(EMPTY_FRANCHISE);
  const [franchiseSaving, setFranchiseSaving] = useState(false);

  const token = localStorage.getItem('access');

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  // AUTHENTICATION
  const checkAuth = () => {
    if (!localStorage.getItem('access')) {
      window.location.replace('/login');
      return false;
    }
    return true;
  };

  // FETCH APPLICATIONS
  const fetchApplications = async () => {
    if (!checkAuth()) return;

    try {
      setLoading(true);
      setError('');

      const response = await axios.get(
        `${API}/applications/admin/`,
        authConfig
      );

      const data = response.data;
      setApplications(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error(err.response?.data || err);
      setError(
        err.response?.data?.detail ||
        'Unable to load applications. Check administrator access.'
      );
    } finally {
      setLoading(false);
    }
  };

  // FETCH FRANCHISES
  const fetchFranchises = async () => {
    if (!checkAuth()) return;

    try {
      setFranchiseLoading(true);

      const response = await axios.get(
        `${API}/franchises/admin/`,
        authConfig
      );

      const data = response.data;
      setFranchises(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error(err.response?.data || err);
      alert(err.response?.data?.detail || 'Unable to load franchises.');
    } finally {
      setFranchiseLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchFranchises();
  }, []);

  // STATISTICS
  const stats = useMemo(() => ({
    total: applications.length,
    pending: applications.filter(a => a.status === 'Pending').length,
    underReview: applications.filter(a => a.status === 'Under Review').length,
    approved: applications.filter(a => a.status === 'Approved').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  }), [applications]);

  // ANALYTICS
  const analytics = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + i,
        1
      );

      return {
        label: date.toLocaleString('en', { month: 'short' }),
        year: date.getFullYear(),
        month: date.getMonth(),
        count: 0
      };
    });

    applications.forEach(app => {
      if (!app.applied_at) return;

      const date = new Date(app.applied_at);

      const item = months.find(m =>
        m.year === date.getFullYear() &&
        m.month === date.getMonth()
      );

      if (item) item.count++;
    });

    const categories = {};

    franchises.forEach(f => {
      const category = f.category || 'Uncategorized';
      categories[category] = (categories[category] || 0) + 1;
    });

    return {
      months,
      categories: Object.entries(categories)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
      peak: Math.max(...months.map(m => m.count), 1),
      active: franchises.filter(f => f.is_active).length
    };
  }, [applications, franchises]);

  // FILTER APPLICATIONS
  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase();

    return applications.filter(app => {
      const matchesSearch = [
        app.full_name,
        app.email,
        app.franchise_name,
        app.username
      ].some(value =>
        String(value || '').toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  // FILTER FRANCHISES
  const filteredFranchises = useMemo(() => {
    const query = franchiseSearch.toLowerCase();

    return franchises.filter(f =>
      [f.name, f.category, f.location].some(value =>
        String(value || '').toLowerCase().includes(query)
      )
    );
  }, [franchises, franchiseSearch]);

  // UPDATE APPLICATION STATUS
  const updateStatus = async (id, status) => {
    if (!id || !STATUSES.includes(status)) {
      alert('Invalid application or status.');
      return;
    }

    try {
      setActionLoading(id);

      const response = await axios.patch(
        `${API}/applications/admin/${id}/`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access')}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const updated = response.data;

      setApplications(previous =>
        previous.map(app =>
          app.id === id ? { ...app, ...updated } : app
        )
      );

      setSelectedApplication(previous =>
        previous?.id === id
          ? { ...previous, ...updated }
          : previous
      );

      setStatusDraft(updated.status || status);
      setStatusEditing(false);

      alert('Application status updated successfully!');

    } catch (err) {
      console.error('Status update error:', err.response?.data || err);

      alert(
        JSON.stringify(err.response?.data || err.message)
      );
    } finally {
      setActionLoading(null);
    }
  };

  // SAVE ADMIN REMARKS
  const saveAdminRemarks = async () => {
    if (!selectedApplication) return;

    const id = selectedApplication.id;
    const remarks = selectedApplication.admin_remarks || '';

    try {
      setActionLoading(id);

      const response = await axios.patch(
        `${API}/applications/admin/${id}/`,
        { admin_remarks: remarks },
        authConfig
      );

      setApplications(previous =>
        previous.map(app =>
          app.id === id ? { ...app, ...response.data } : app
        )
      );

      setSelectedApplication(previous => ({
        ...previous,
        ...response.data
      }));

      alert('Admin remarks saved successfully.');
    } catch (err) {
      console.error(err.response?.data || err);
      alert(JSON.stringify(err.response?.data || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  // DELETE APPLICATION
  const deleteApplication = async id => {
    if (!window.confirm('Permanently delete this application?')) return;

    try {
      setActionLoading(id);

      await axios.delete(
        `${API}/applications/admin/${id}/`,
        authConfig
      );

      setApplications(previous =>
        previous.filter(app => app.id !== id)
      );

      setSelectedApplication(null);
      alert('Application deleted successfully.');
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not delete application.');
    } finally {
      setActionLoading(null);
    }
  };

  // ADD FRANCHISE
  const openAddFranchise = () => {
    setEditingFranchise(null);
    setFranchiseForm({ ...EMPTY_FRANCHISE });
    setShowFranchiseForm(true);
  };

  // EDIT FRANCHISE
  const openEditFranchise = franchise => {
    setEditingFranchise(franchise);

    setFranchiseForm({
      name: franchise.name || '',
      category: franchise.category || '',
      description: franchise.description || '',
      investment: franchise.investment || '',
      location: franchise.location || '',
      image: franchise.image || '',
      contact_email: franchise.contact_email || '',
      is_active: franchise.is_active
    });

    setShowFranchiseForm(true);
  };

  const handleFranchiseInput = e => {
    const { name, value, type, checked } = e.target;

    setFranchiseForm(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // SAVE FRANCHISE
  const saveFranchise = async e => {
    e.preventDefault();

    try {
      setFranchiseSaving(true);

      const payload = {
        ...franchiseForm,
        investment: Number(franchiseForm.investment)
      };

      if (editingFranchise) {
        await axios.patch(
          `${API}/franchises/admin/${editingFranchise.id}/`,
          payload,
          authConfig
        );
      } else {
        await axios.post(
          `${API}/franchises/admin/`,
          payload,
          authConfig
        );
      }

      setShowFranchiseForm(false);
      setEditingFranchise(null);
      setFranchiseForm({ ...EMPTY_FRANCHISE });

      await fetchFranchises();

      alert('Franchise saved successfully.');
    } catch (err) {
      console.error(err.response?.data || err);
      alert(JSON.stringify(err.response?.data || err.message));
    } finally {
      setFranchiseSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE FRANCHISE
  const toggleFranchise = async franchise => {
    try {
      setActionLoading(franchise.id);

      const response = await axios.patch(
        `${API}/franchises/admin/${franchise.id}/`,
        { is_active: !franchise.is_active },
        authConfig
      );

      setFranchises(previous =>
        previous.map(f =>
          f.id === franchise.id ? response.data : f
        )
      );
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not update franchise.');
    } finally {
      setActionLoading(null);
    }
  };

  // DELETE FRANCHISE
  const deleteFranchise = async id => {
    if (!window.confirm('Permanently delete this franchise?')) return;

    try {
      setActionLoading(id);

      await axios.delete(
        `${API}/franchises/admin/${id}/`,
        authConfig
      );

      setFranchises(previous =>
        previous.filter(f => f.id !== id)
      );

      alert('Franchise deleted successfully.');
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        'Could not delete franchise. It may have applications.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  // HELPERS
  const formatDate = date => {
    if (!date) return '—';

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? '—'
      : parsed.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
  };

  const formatMoney = amount =>
    `NPR ${Number(amount || 0).toLocaleString('en-IN')}`;

  const initials = name =>
    (name || 'Applicant')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('');

  const statusClass = status =>
    (status || 'Pending').toLowerCase().replace(/\s+/g, '-');

  const logout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    window.location.replace('/login');
  };

  const openApplication = app => {
    setSelectedApplication(app);
    setStatusDraft(app.status || 'Pending');
    setStatusEditing(false);
  };

  const closeApplication = () => {
    setSelectedApplication(null);
    setStatusEditing(false);
  };

  // RENDER
  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <a href="/" className="admin-brand">
          <span className="brand-symbol">F</span>
          <span className="brand-name">
            <strong>Franchise</strong>
            <small>NEPAL</small>
          </span>
        </a>

        <div className="sidebar-section-label">MENU</div>

        {['Overview', 'Applications', 'Franchises'].map(page => (
          <button
            key={page}
            className={`sidebar-link ${activePage === page ? 'active' : ''}`}
            onClick={() => {
              setActivePage(page);
              if (page === 'Applications') fetchApplications();
              if (page === 'Franchises') fetchFranchises();
            }}
          >
            <span className="nav-indicator" />
            {page}

            {page === 'Applications' && (
              <span className="sidebar-count">{stats.total}</span>
            )}

            {page === 'Franchises' && (
              <span className="sidebar-count">{franchises.length}</span>
            )}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile-card">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Management account</span>
            </div>
          </div>

          <button className="sidebar-logout" onClick={logout}>
            Sign out <span>↗</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="breadcrumb">
              Workspace / {activePage}
            </span>
            <h1>{activePage}</h1>
          </div>

          <button
            className="refresh-button"
            onClick={() =>
              activePage === 'Franchises'
                ? fetchFranchises()
                : fetchApplications()
            }
          >
            ↻ Refresh
          </button>
        </header>

        <div className="admin-content">

          {error && (
            <div className="admin-alert">
              {error}
              <button onClick={fetchApplications}>Try again</button>
            </div>
          )}

          <section className="page-intro">
            <div>
              <span className="section-kicker">FRANCHISE NEPAL</span>
              <h2>
                {activePage === 'Franchises'
                  ? 'Manage franchise opportunities'
                  : activePage === 'Applications'
                    ? 'Manage applications'
                    : 'Welcome to your workspace'}
              </h2>
              <p>
                Manage franchise applications and monitor business enquiries.
              </p>
            </div>
          </section>

          {/* APPLICATION PAGES */}
          {activePage !== 'Franchises' && (
            <>
              <section className="stats-grid">
                {[
                  ['Total applications', stats.total],
                  ['Pending', stats.pending],
                  ['Under Review', stats.underReview],
                  ['Approved', stats.approved],
                  ['Rejected', stats.rejected]
                ].map(([label, value]) => (
                  <div className="stat-card" key={label}>
                    <span className="stat-label">{label}</span>
                    <strong>{loading ? '—' : value}</strong>
                    <span className="stat-description">
                      Application statistics
                    </span>
                  </div>
                ))}
              </section>

              {/* ANALYTICS */}
              {activePage === 'Overview' && (
                <section className="analytics-grid">

                  <div className="analytics-card activity-card">
                    <div className="analytics-heading">
                      <div>
                        <span className="section-kicker">PERFORMANCE</span>
                        <h2>Application activity</h2>
                        <p>Monthly submissions over six months.</p>
                      </div>
                    </div>

                    <div className="activity-chart">
                      {analytics.months.map(month => (
                        <div
                          className="chart-column"
                          key={`${month.year}-${month.month}`}
                        >
                          <strong>{month.count}</strong>
                          <div className="chart-bar-area">
                            <div
                              className="chart-bar"
                              style={{
                                height: `${Math.max(
                                  month.count / analytics.peak * 100,
                                  4
                                )}%`
                              }}
                            />
                          </div>
                          <span>{month.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="analytics-card category-card">
                    <div className="analytics-heading">
                      <div>
                        <span className="section-kicker">PORTFOLIO</span>
                        <h2>Franchise categories</h2>
                        <p>Listings grouped by category.</p>
                      </div>
                    </div>

                    <div className="category-summary">
                      <strong>{franchises.length}</strong>
                      <span>Total franchises</span>
                    </div>

                    {analytics.categories.map(category => (
                      <div className="category-item" key={category.name}>
                        <div className="category-item-heading">
                          <span>{category.name}</span>
                          <strong>{category.count}</strong>
                        </div>
                        <div className="category-track">
                          <div
                            className="category-progress"
                            style={{
                              width: `${
                                franchises.length
                                  ? category.count / franchises.length * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>
                    ))}

                    <div className="active-franchise-summary">
                      <span>Active listings</span>
                      <strong>{analytics.active}</strong>
                    </div>
                  </div>

                </section>
              )}

              {/* APPLICATION TABLE */}
              <section className="applications-section">
                <div className="applications-heading">
                  <div>
                    <span className="section-kicker">MANAGEMENT</span>
                    <h2>
                      {activePage === 'Overview'
                        ? 'Recent applications'
                        : 'All applications'}
                    </h2>
                    <p>Review and manage submitted enquiries.</p>
                  </div>
                </div>

                <div className="applications-toolbar">
                  <div className="search-box">
                    <span>⌕</span>
                    <input
                      type="search"
                      placeholder="Search applicants or franchises"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    className="status-filter"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All statuses</option>
                    {STATUSES.map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="table-container">
                  <table className="applications-table">
                    <thead>
                      <tr>
                        <th>APPLICANT</th>
                        <th>FRANCHISE</th>
                        <th>INVESTMENT</th>
                        <th>DATE</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            Loading applications...
                          </td>
                        </tr>
                      ) : filteredApplications.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            No applications found.
                          </td>
                        </tr>
                      ) : filteredApplications.map(app => (
                        <tr key={app.id}>
                          <td>
                            <div className="applicant-info">
                              <div className="applicant-initials">
                                {initials(app.full_name)}
                              </div>
                              <div>
                                <strong>{app.full_name || 'Unnamed applicant'}</strong>
                                <span>{app.email || 'No email provided'}</span>
                              </div>
                            </div>
                          </td>

                          <td className="franchise-name">
                            {app.franchise_name || '—'}
                          </td>

                          <td className="investment-value">
                            {formatMoney(app.investment_budget)}
                          </td>

                          <td className="application-date">
                            {formatDate(app.applied_at)}
                          </td>

                          <td>
                            <span className={`status-badge ${statusClass(app.status)}`}>
                              {app.status || 'Pending'}
                            </span>
                          </td>

                          <td>
                            <button
                              className="view-button"
                              onClick={() => openApplication(app)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  Showing {filteredApplications.length} of {applications.length} applications
                </div>
              </section>
            </>
          )}

          {/* FRANCHISE MANAGEMENT */}
          {activePage === 'Franchises' && (
            <section className="applications-section franchise-management">
              <div className="applications-heading">
                <div>
                  <span className="section-kicker">LISTING MANAGEMENT</span>
                  <h2>Franchise directory</h2>
                  <p>Manage all franchise listings.</p>
                </div>

                <button
                  className="add-franchise-button"
                  onClick={openAddFranchise}
                >
                  + Add franchise
                </button>
              </div>

              <div className="applications-toolbar">
                <div className="search-box">
                  <span>⌕</span>
                  <input
                    placeholder="Search franchises"
                    value={franchiseSearch}
                    onChange={e => setFranchiseSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-container">
                <table className="applications-table">
                  <thead>
                    <tr>
                      <th>FRANCHISE</th>
                      <th>CATEGORY</th>
                      <th>INVESTMENT</th>
                      <th>LOCATION</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {franchiseLoading ? (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          Loading franchises...
                        </td>
                      </tr>
                    ) : filteredFranchises.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          No franchises found.
                        </td>
                      </tr>
                    ) : filteredFranchises.map(franchise => (
                      <tr key={franchise.id}>
                        <td>
                          <div className="franchise-admin-info">
                            {franchise.image
                              ? <img src={franchise.image} alt="" />
                              : <div className="franchise-placeholder">F</div>}
                            <strong>{franchise.name}</strong>
                          </div>
                        </td>

                        <td>{franchise.category}</td>
                        <td>{formatMoney(franchise.investment)}</td>
                        <td>{franchise.location}</td>

                        <td>
                          <span className={`status-badge ${
                            franchise.is_active ? 'approved' : 'rejected'
                          }`}>
                            {franchise.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              className="view-button"
                              onClick={() => openEditFranchise(franchise)}
                            >
                              Edit
                            </button>

                            <button
                              className="approve-button"
                              disabled={actionLoading === franchise.id}
                              onClick={() => toggleFranchise(franchise)}
                            >
                              {franchise.is_active ? 'Off' : 'On'}
                            </button>

                            <button
                              className="reject-button"
                              disabled={actionLoading === franchise.id}
                              onClick={() => deleteFranchise(franchise.id)}
                            >
                              ×
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                Showing {filteredFranchises.length} of {franchises.length} franchises
              </div>
            </section>
          )}
        </div>
      </main>

      {/* ADD / EDIT FRANCHISE MODAL */}
      {showFranchiseForm && (
        <div
          className="modal-backdrop"
          onClick={() => setShowFranchiseForm(false)}
        >
          <form
            className="application-modal franchise-form-modal"
            onSubmit={saveFranchise}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="section-kicker">FRANCHISE MANAGEMENT</span>
                <h2>{editingFranchise ? 'Edit franchise' : 'Add new franchise'}</h2>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowFranchiseForm(false)}
              >
                ×
              </button>
            </div>

            <div className="franchise-form-grid">
              <label>
                Franchise name *
                <input
                  name="name"
                  value={franchiseForm.name}
                  onChange={handleFranchiseInput}
                  required
                />
              </label>

              <label>
                Category *
                <input
                  name="category"
                  value={franchiseForm.category}
                  onChange={handleFranchiseInput}
                  required
                />
              </label>

              <label>
                Investment (NPR) *
                <input
                  name="investment"
                  type="number"
                  min="0"
                  step="0.01"
                  value={franchiseForm.investment}
                  onChange={handleFranchiseInput}
                  required
                />
              </label>

              <label>
                Location *
                <input
                  name="location"
                  value={franchiseForm.location}
                  onChange={handleFranchiseInput}
                  required
                />
              </label>

              <label className="form-full">
                Image URL
                <input
                  name="image"
                  type="url"
                  value={franchiseForm.image}
                  onChange={handleFranchiseInput}
                />
              </label>

              <label className="form-full">
                Contact email
                <input
                  name="contact_email"
                  type="email"
                  value={franchiseForm.contact_email}
                  onChange={handleFranchiseInput}
                />
              </label>

              <label className="form-full">
                Description *
                <textarea
                  name="description"
                  rows="4"
                  value={franchiseForm.description}
                  onChange={handleFranchiseInput}
                  required
                />
              </label>

              <label className="franchise-active-option">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={franchiseForm.is_active}
                  onChange={handleFranchiseInput}
                />
                Show this franchise publicly
              </label>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-reject"
                onClick={() => setShowFranchiseForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="modal-approve"
                disabled={franchiseSaving}
              >
                {franchiseSaving ? 'Saving...' : 'Save franchise'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* APPLICANT DETAILS MODAL */}
      {selectedApplication && (
        <div className="modal-backdrop" onClick={closeApplication}>
          <div
            className="application-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="section-kicker">APPLICATION DETAILS</span>
                <h2>Applicant information</h2>
              </div>

              <button className="modal-close" onClick={closeApplication}>
                ×
              </button>
            </div>

            <div className="modal-person">
              <div className="applicant-initials modal-initials">
                {initials(selectedApplication.full_name)}
              </div>

              <div>
                <strong>{selectedApplication.full_name}</strong>
                <span>{selectedApplication.email}</span>
              </div>
            </div>

            <div className="details-grid">
              <div>
                <span>Franchise</span>
                <strong>{selectedApplication.franchise_name || '—'}</strong>
              </div>

              <div>
                <span>Username</span>
                <strong>{selectedApplication.username || '—'}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{selectedApplication.phone || '—'}</strong>
              </div>

              <div>
                <span>Investment budget</span>
                <strong>{formatMoney(selectedApplication.investment_budget)}</strong>
              </div>

              <div>
                <span>Applied date</span>
                <strong>{formatDate(selectedApplication.applied_at)}</strong>
              </div>

              <div className="detail-full">
                <span>Address</span>
                <strong>{selectedApplication.address || '—'}</strong>
              </div>

              <div className="detail-full">
                <span>Applicant message</span>
                <p>{selectedApplication.message || 'No message provided.'}</p>
              </div>

              {/* STATUS EDITOR */}
              <div className="detail-full admin-status-field">
                <div className="status-edit-heading">
                  <span>Current Status</span>

                  <button
                    type="button"
                    className="status-edit-icon"
                    title="Edit application status"
                    onClick={() => {
                      setStatusDraft(selectedApplication.status || 'Pending');
                      setStatusEditing(true);
                    }}
                  >
                    ✏️
                  </button>
                </div>

                {!statusEditing ? (
                  <span className={`status-badge ${statusClass(selectedApplication.status)}`}>
                    {selectedApplication.status || 'Pending'}
                  </span>
                ) : (
                  <div className="status-edit-controls">
                    <select
                      value={statusDraft}
                      onChange={e => setStatusDraft(e.target.value)}
                    >
                      {STATUSES.map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="modal-approve"
                      disabled={actionLoading === selectedApplication.id}
                      onClick={() =>
                        updateStatus(selectedApplication.id, statusDraft)
                      }
                    >
                      {actionLoading === selectedApplication.id
                        ? 'Saving...'
                        : 'Save'}
                    </button>

                    <button
                      type="button"
                      className="modal-reject"
                      onClick={() => {
                        setStatusEditing(false);
                        setStatusDraft(selectedApplication.status || 'Pending');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* PRIVATE ADMIN REMARKS */}
              <div className="detail-full admin-remarks-field">
                <span>Private admin remarks</span>

                <textarea
                  rows="4"
                  placeholder="Write internal notes..."
                  value={selectedApplication.admin_remarks || ''}
                  onChange={e =>
                    setSelectedApplication(previous => ({
                      ...previous,
                      admin_remarks: e.target.value
                    }))
                  }
                />

                <button
                  type="button"
                  className="modal-approve"
                  disabled={actionLoading === selectedApplication.id}
                  onClick={saveAdminRemarks}
                >
                  Save remarks
                </button>

                <small>These remarks are for administrator use only.</small>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="modal-delete"
                disabled={actionLoading === selectedApplication.id}
                onClick={() => deleteApplication(selectedApplication.id)}
              >
                Delete application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
