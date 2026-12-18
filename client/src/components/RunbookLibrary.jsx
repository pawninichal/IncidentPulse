import { useState } from 'react';
import { Clock, Edit3, Plus, Search, Trash2, User } from 'lucide-react';
import { SeverityBadge } from './StatusBadge';

export function RunbookLibrary({
  runbooks,
  loading,
  onEdit,
  onDelete,
  onCreateIncidentFromRunbook,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = runbooks.filter((rb) => {
    const matchesCat = category === 'all' || rb.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      rb.title.toLowerCase().includes(q) ||
      rb.service.toLowerCase().includes(q) ||
      rb.summary.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (loading) {
    return <div className="empty-state">Loading runbooks...</div>;
  }

  return (
    <div>
      <div
        className="card filters-bar"
        style={{ gridTemplateColumns: '2fr 1fr', marginBottom: '1rem' }}
      >
        <div className="search-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search runbooks by title, service, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="application">Application</option>
          <option value="database">Database</option>
          <option value="infrastructure">Infrastructure</option>
          <option value="networking">Networking</option>
          <option value="security">Security</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">No runbooks match your search.</div>
      ) : (
        <div className="runbooks-grid">
          {filtered.map((rb) => (
            <article key={rb._id} className="runbook-card">
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.45rem',
                  }}
                >
                  <span className="badge badge-env">{rb.category}</span>
                  <SeverityBadge severity={rb.severityTarget} />
                </div>

                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.02rem' }}>{rb.title}</h3>
                <p style={{ margin: '0 0 0.65rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {rb.summary}
                </p>

                <div
                  style={{
                    display: 'flex',
                    gap: '0.9rem',
                    fontSize: '0.78rem',
                    color: 'var(--text-subtle)',
                    marginBottom: '0.7rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="mono">{rb.service}</span>
                  <span className="meta-item">
                    <Clock size={12} /> ~{rb.estimatedMinutes}m
                  </span>
                  <span className="meta-item">
                    <User size={12} /> {rb.owner}
                  </span>
                </div>

                <div className="runbook-steps-preview">
                  <strong>{rb.steps.length} Mitigation Steps</strong>
                  <ol>
                    {rb.steps.slice(0, 2).map((step) => (
                      <li key={step.order}>{step.title}</li>
                    ))}
                  </ol>
                  {rb.steps.length > 2 && (
                    <div style={{ color: 'var(--text-subtle)', marginTop: '0.25rem' }}>
                      +{rb.steps.length - 2} more step(s)
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onCreateIncidentFromRunbook(rb._id)}
                >
                  <Plus size={14} />
                  Open Incident
                </button>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEdit(rb)}
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      if (window.confirm(`Delete runbook "${rb.title}"?`)) {
                        onDelete(rb._id);
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

