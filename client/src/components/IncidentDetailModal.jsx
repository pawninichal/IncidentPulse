import { useEffect, useState } from 'react';
import { BookOpen, Trash2, X } from 'lucide-react';
import { EnvBadge, SeverityBadge, StatusBadge } from './StatusBadge';

export function IncidentDetailModal({
  incident,
  runbooks,
  onClose,
  onUpdate,
  onAddTimeline,
  onDelete,
}) {
  const [status, setStatus] = useState(incident.status);
  const [severity, setSeverity] = useState(incident.severity);
  const [assignee, setAssignee] = useState(incident.assignee || '');
  const [runbookId, setRunbookId] = useState(incident.runbook?._id || '');
  const [rootCause, setRootCause] = useState(incident.rootCause || '');
  const [preventionNotes, setPreventionNotes] = useState(incident.preventionNotes || '');
  const [noteAuthor, setNoteAuthor] = useState(incident.assignee || 'Pawni Nichal');
  const [noteType, setNoteType] = useState('note');
  const [noteMessage, setNoteMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(incident.status);
    setSeverity(incident.severity);
    setAssignee(incident.assignee || '');
    setRunbookId(incident.runbook?._id || '');
    setRootCause(incident.rootCause || '');
    setPreventionNotes(incident.preventionNotes || '');
  }, [incident]);

  async function handleSaveChanges(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onUpdate(incident._id, {
        status,
        severity,
        assignee,
        runbook: runbookId || null,
        rootCause,
        preventionNotes,
        actor: assignee || 'On-call Engineer',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePostTimeline(e) {
    e.preventDefault();
    if (!noteMessage.trim()) return;
    setError('');
    setSaving(true);
    try {
      await onAddTimeline(incident._id, {
        author: noteAuthor || 'On-call Engineer',
        type: noteType,
        message: noteMessage.trim(),
      });
      setNoteMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete incident ${incident.incidentKey}? This cannot be undone.`)) {
      return;
    }
    try {
      await onDelete(incident._id);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal modal-wide"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="incident-key mono">{incident.incidentKey}</span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
              <EnvBadge environment={incident.environment} />
            </div>
            <h2 style={{ margin: '0.35rem 0 0', fontSize: '1.15rem' }}>{incident.title}</h2>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>
              <Trash2 size={14} />
              Delete
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}

          <p style={{ marginTop: 0, color: 'var(--text-muted)' }}>{incident.summary}</p>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-subtle)', marginBottom: '1rem' }}>
            Service: <strong className="mono">{incident.service}</strong> · Reporter:{' '}
            <strong>{incident.reporter}</strong> · Created:{' '}
            {new Date(incident.createdAt).toLocaleString()}
            {incident.resolutionMinutes ? ` · Resolved in ${incident.resolutionMinutes}m` : ''}
          </div>

          <form onSubmit={handleSaveChanges}>
            <div className="section-heading">Triage &amp; Postmortem</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="det-status">Status</label>
                <select
                  id="det-status"
                  className="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="open">Open</option>
                  <option value="investigating">Investigating</option>
                  <option value="monitoring">Monitoring</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="det-severity">Severity</label>
                <select
                  id="det-severity"
                  className="select"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="det-assignee">Assignee</label>
                <input
                  id="det-assignee"
                  className="input"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="det-runbook">Linked Runbook</label>
                <select
                  id="det-runbook"
                  className="select"
                  value={runbookId}
                  onChange={(e) => setRunbookId(e.target.value)}
                >
                  <option value="">None</option>
                  {runbooks.map((rb) => (
                    <option key={rb._id} value={rb._id}>
                      {rb.title} ({rb.service})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="det-rca">Root Cause Analysis</label>
                <textarea
                  id="det-rca"
                  className="textarea"
                  rows={2}
                  placeholder="Document confirmed root cause..."
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="det-prev">Prevention Action Items</label>
                <textarea
                  id="det-prev"
                  className="textarea"
                  rows={2}
                  placeholder="Follow-up fixes, alerts, or tests..."
                  value={preventionNotes}
                  onChange={(e) => setPreventionNotes(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save Triage Updates'}
            </button>
          </form>

          {incident.runbook && (
            <>
              <div className="section-heading">
                <BookOpen size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                Attached Runbook: {incident.runbook.title}
              </div>
              <div className="runbook-steps-preview">
                <div style={{ color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  {incident.runbook.summary}
                </div>
                <ol>
                  {(incident.runbook.steps || []).map((step) => (
                    <li key={step.order}>
                      <strong>{step.title}</strong>
                      {step.notes && (
                        <div style={{ color: 'var(--text-subtle)', fontSize: '0.8rem' }}>{step.notes}</div>
                      )}
                      {step.command && <pre className="command-box">{step.command}</pre>}
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}

          <div className="section-heading">Investigation Timeline</div>
          <form onSubmit={handlePostTimeline} style={{ marginBottom: '1rem' }}>
            <div className="form-grid" style={{ marginBottom: '0.5rem' }}>
              <input
                className="input"
                placeholder="Author"
                value={noteAuthor}
                onChange={(e) => setNoteAuthor(e.target.value)}
                required
              />
              <select
                className="select"
                value={noteType}
                onChange={(e) => setNoteType(e.target.value)}
              >
                <option value="note">Observation / Note</option>
                <option value="action">Action Taken</option>
                <option value="mitigation">Mitigation Applied</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                className="input"
                placeholder="Add timeline update (e.g., Rolled back deployment v2.14.0)..."
                value={noteMessage}
                onChange={(e) => setNoteMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary" disabled={saving}>
                Post
              </button>
            </div>
          </form>

          <div className="timeline">
            {[...(incident.timeline || [])].reverse().map((entry) => (
              <div key={entry._id} className="timeline-item">
                <span className="timeline-dot" />
                <div style={{ fontSize: '0.88rem' }}>{entry.message}</div>
                <div className="timeline-meta">
                  {entry.author} · {entry.type.replace('_', ' ')} ·{' '}
                  {new Date(entry.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

