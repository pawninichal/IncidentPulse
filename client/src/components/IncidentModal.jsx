import { useState } from 'react';
import { X } from 'lucide-react';

export function IncidentModal({ runbooks, initialRunbookId = '', onClose, onSubmit }) {
  const matchedRunbook = runbooks.find((rb) => rb._id === initialRunbookId);

  const [form, setForm] = useState({
    title: '',
    service: matchedRunbook?.service || '',
    environment: 'production',
    severity: matchedRunbook?.severityTarget || 'high',
    reporter: 'Pawni Nichal',
    assignee: 'Pawni Nichal',
    runbook: initialRunbookId,
    summary: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        runbook: form.runbook || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Report New Incident</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="inc-title">Incident Title *</label>
              <input
                id="inc-title"
                className="input"
                required
                minLength={4}
                placeholder="e.g., Elevated 502 errors on checkout-api"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="inc-service">Affected Service *</label>
                <input
                  id="inc-service"
                  className="input"
                  required
                  placeholder="e.g., api-gateway"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inc-env">Environment</label>
                <select
                  id="inc-env"
                  className="select"
                  value={form.environment}
                  onChange={(e) => setForm({ ...form, environment: e.target.value })}
                >
                  <option value="production">Production</option>
                  <option value="staging">Staging</option>
                  <option value="development">Development</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inc-severity">Severity</label>
                <select
                  id="inc-severity"
                  className="select"
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inc-runbook">Linked Runbook (Optional)</label>
                <select
                  id="inc-runbook"
                  className="select"
                  value={form.runbook}
                  onChange={(e) => setForm({ ...form, runbook: e.target.value })}
                >
                  <option value="">None</option>
                  {runbooks.map((rb) => (
                    <option key={rb._id} value={rb._id}>
                      {rb.title} ({rb.service})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inc-reporter">Reporter *</label>
                <input
                  id="inc-reporter"
                  className="input"
                  required
                  value={form.reporter}
                  onChange={(e) => setForm({ ...form, reporter: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="inc-assignee">Assignee</label>
                <input
                  id="inc-assignee"
                  className="input"
                  placeholder="Unassigned"
                  value={form.assignee}
                  onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="inc-summary">Impact &amp; Symptoms Summary *</label>
              <textarea
                id="inc-summary"
                className="textarea"
                rows={3}
                required
                minLength={10}
                placeholder="Describe customer impact, error rates, and initial observations..."
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

