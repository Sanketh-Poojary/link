'use client';

import { useState, useEffect, useMemo } from 'react';
import { getLinks, createLink, deleteLink, updateLink, LinkData } from './actions';
import { 
  Link2, 
  Plus, 
  Trash2, 
  Edit3, 
  LogOut, 
  Lock, 
  Search, 
  Copy, 
  Check, 
  X, 
  ExternalLink,
  MousePointerClick,
  TrendingUp,
  BarChart2
} from 'lucide-react';

const CREDENTIALS = { username: 'pratheek', password: 'adminpratheek' };

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [links, setLinks] = useState<LinkData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState<LinkData | null>(null);
  const [formData, setFormData] = useState({ url: '', slug: '' });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      setIsAuthenticated(true);
      setLoginError('');
      fetchData();
    } else {
      setLoginError('Invalid username or password');
    }
  };

  // Fetch Links from Database
  async function fetchData() {
    setLoading(true);
    const result = await getLinks();
    if (result.success) {
      setLinks(result.data);
    }
    setLoading(false);
  }

  // Handle Form Submission
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');

    const trimmedSlug = formData.slug.trim().replace(/[^a-zA-Z0-9-_]/g, '-');
    const data = new FormData();
    data.append('url', formData.url.trim());
    data.append('slug', trimmedSlug);

    const result = editMode
      ? await updateLink(editMode.id, formData.url.trim(), trimmedSlug)
      : await createLink(data);

    setIsSubmitting(false);

    if (result.success) {
      setIsModalOpen(false);
      setFormData({ url: '', slug: '' });
      setEditMode(null);
      fetchData();
    } else {
      setFormError(result.error || 'Failed to save link');
    }
  }

  // Delete Link
  async function handleDelete(id: number) {
    if (confirm('Are you sure you want to delete this link?')) {
      await deleteLink(id);
      fetchData();
    }
  }

  // Filter links based on search
  const filteredLinks = useMemo(() => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return links;
    return links.filter(l => 
      l.slug.toLowerCase().includes(term) || 
      l.url.toLowerCase().includes(term)
    );
  }, [searchQuery, links]);

  // Total statistics
  const totalVisits = useMemo(() => {
    return links.reduce((acc, curr) => acc + (curr.visits || 0), 0);
  }, [links]);

  const copyToClipboard = (slug: string) => {
    const fullUrl = `link.pratheek.app/${slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const openCreateModal = () => {
    setEditMode(null);
    setFormData({ url: '', slug: '' });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (link: LinkData) => {
    setEditMode(link);
    setFormData({ url: link.url, slug: link.slug });
    setFormError('');
    setIsModalOpen(true);
  };

  // --- 1. LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-header-icon">
            <Lock size={22} />
          </div>
          <h2 className="login-title">Admin Access</h2>
          <p className="login-sub">Sign in to manage your custom short links</p>

          {loginError && <div className="alert-danger">{loginError}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <input
                type="text"
                className="form-input"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <input
                type="password"
                className="form-input"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Continue
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- 2. MAIN DASHBOARD ---
  return (
    <div className="app-wrapper">
      {/* Navigation */}
      <header className="top-nav">
        <div className="brand">
          <div className="brand-icon">
            <Link2 size={18} />
          </div>
          <span className="brand-title">link.pratheek.app</span>
          <span className="brand-badge">Dashboard</span>
        </div>

        <button 
          onClick={() => setIsAuthenticated(false)} 
          className="btn btn-secondary"
          style={{ padding: '7px 12px', fontSize: '0.8rem' }}
        >
          <LogOut size={14} /> Logout
        </button>
      </header>

      {/* Stats Summary Bar */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Links</div>
          <div className="stat-value">{links.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Clicks</div>
          <div className="stat-value">{totalVisits}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Clicks / Link</div>
          <div className="stat-value">
            {links.length > 0 ? (totalVisits / links.length).toFixed(1) : 0}
          </div>
        </div>
      </section>

      {/* Action Controls */}
      <div className="controls-bar">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search links or slugs..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        <button onClick={openCreateModal} className="btn btn-primary">
          <Plus size={16} /> New Link
        </button>
      </div>

      {/* Links Display List */}
      <main className="links-container">
        {loading ? (
          <div className="empty-box">Loading your links...</div>
        ) : filteredLinks.length === 0 ? (
          <div className="empty-box">
            {searchQuery ? 'No links found matching your query.' : 'No short links created yet. Click "New Link" to get started.'}
          </div>
        ) : (
          filteredLinks.map(link => (
            <div key={link.id} className="link-card">
              <div className="link-info">
                <div className="link-head">
                  <span className="link-slug">/{link.slug}</span>
                  <button
                    onClick={() => copyToClipboard(link.slug)}
                    className="btn-ghost"
                    title="Copy full short URL"
                    style={{ padding: '4px 6px', borderRadius: '6px' }}
                  >
                    {copiedSlug === link.slug ? (
                      <Check size={14} color="#10b981" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>

                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-target"
                  title={link.url}
                >
                  <span>{link.url}</span>
                  <ExternalLink size={12} style={{ flexShrink: 0 }} />
                </a>
              </div>

              <div className="link-actions">
                <div className="clicks-pill">
                  <span className="clicks-count">{link.visits || 0}</span>
                  <span className="clicks-label">Clicks</span>
                </div>

                <button
                  onClick={() => openEditModal(link)}
                  className="btn-ghost"
                  title="Edit link"
                >
                  <Edit3 size={15} />
                </button>

                <button
                  onClick={() => handleDelete(link.id)}
                  className="btn-danger-ghost"
                  title="Delete link"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </main>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editMode ? 'Edit Short Link' : 'Create New Link'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-ghost">
                <X size={18} />
              </button>
            </div>

            {formError && <div className="alert-danger">{formError}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Destination URL</label>
                <input
                  required
                  type="url"
                  className="form-input"
                  placeholder="https://example.com/very-long-url"
                  value={formData.url}
                  onChange={e => setFormData({ ...formData, url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Custom Slug</label>
                <div className="slug-input-wrapper">
                  <span className="slug-prefix">link.pratheek.app/</span>
                  <input
                    required
                    type="text"
                    className="form-input"
                    placeholder="custom-slug"
                    value={formData.slug}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        slug: e.target.value.replace(/\s+/g, '-'),
                      })
                    }
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : editMode ? 'Update Link' : 'Create Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
