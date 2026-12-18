import { BookOpen, Clock, Server, User } from 'lucide-react';
import { EnvBadge, SeverityBadge, StatusBadge } from './StatusBadge';

function formatRelativeTime(isoDate) {
  if (!isoDate) return '';
  const diffMins = Math.max(1, Math.round((Date.now() - new Date(isoDate).getTime()) / 60000));
  if (diffMins < 60) return `${diffMins}m ago`;
  const hours = Math.round(diffMins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function IncidentList({ incidents, loading, onSelect, onSeedDemo }) {
  if (loading) {
    return <div className="empty-state">Loading incidents...</div>;
  }

  if (incidents.length === 0) {
    return (
      <div className="empty-state">
        <p style={{ marginTop: 0, fontWeight: 600 }}>No incidents match the current filters.</p>
        <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
          Report a new incident or load realistic Cloud/DevOps sample data to explore workflows.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onSeedDemo}>
          Load Demo Incidents &amp; Runbooks
        </button>
      </div>
    );
  }

  return (
    <div className="incident-list">
      {incidents.map((incident) => (
        <article
          key={incident._id}
          className="incident-row"
          onClick={() => onSelect(incident._id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(incident._id);
            }
          }}
        >
          <div className="incident-main">
            <div className="incident-meta-top">
              <span className="incident-key mono">{incident.incidentKey}</span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
              <EnvBadge environment={incident.environment} />
            </div>

            <h3 className="incident-title">{incident.title}</h3>
            <p className="incident-summary">{incident.summary}</p>

            <div className="incident-meta-bottom">
              <span className="meta-item">
                <Server size={13} />
                <span className="mono">{incident.service}</span>
              </span>
              <span className="meta-item">
                <User size={13} />
                {incident.assignee || 'Unassigned'}
              </span>
              <span className="meta-item">
                <Clock size={13} />
                Opened {formatRelativeTime(incident.createdAt)}
              </span>
              {incident.runbook && (
                <span className="meta-item" style={{ color: '#2563eb' }}>
                  <BookOpen size={13} />
                  {incident.runbook.title}
                </span>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

