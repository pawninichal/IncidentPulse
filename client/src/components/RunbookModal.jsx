import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

export function RunbookModal({ initialData = null, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    service: initialData?.service || '',
    category: initialData?.category || 'application',
    severityTarget: initialData?.severityTarget || 'high',
    estimatedMinutes: initialData?.estimatedMinutes || 15,
    owner: initialData?.owner || 'Platform SRE',
    summary: initialData?.summary || '',
    steps:
      initialData?.steps?.length > 0
        ? initialData.steps
        : [{ title: '', command: '', notes: '' }],
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function updateStep(index, field, value) {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((step, i) => (i === index ? { ...step, [field]: value } : step)),
    }));
  }

  function addStep() {
    setForm((prev) => ({
      ...prev,
      steps: [...prev.steps, { title: '', command: '', notes: '' }],
    }));
  }

  function removeStep(index) {
    if (form.steps.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        estimatedMinutes: Number(form.estimatedMinutes),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            {initialData ? 'Edit Runbook' : 'Create Operational Runbook'}
          </h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="rb-title">Runbook Title *</label>
              <input
                id="rb-title"
                className="input"
                required
                minLength={3}
                placeholder="e.g., API Gateway 5xx Mitigation"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="rb-service">Service *</label>
                <input
                  id="rb-service"
                  className="input"
                  required
                  placeholder="e.g., api-gateway"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rb-owner">Owner *</label>
                <input
                  id="rb-owner"
                  className="input"
                  required
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rb-cat">Category</label>
                <select
                  id="rb-cat"
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="application">Application</option>
                  <option value="database">Database</option>
                  <option value="infrastructure">Infrastructure</option>
                  <option value="networking">Networking</option>
                  <option value="security">Security</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rb-sev">Target Severity &amp; ETA (mins)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select
                    id="rb-sev"
                    className="select"
                    value={form.severityTarget}
                    onChange={(e) => setForm({ ...form, severityTarget: e.target.value })}
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    className="input"
                    style={{ width: '95px' }}
                    value={form.estimatedMinutes}
                    onChange={(e) => setForm({ ...form, estimatedMinutes: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rb-summary">Summary *</label>
              <textarea
                id="rb-summary"
                className="textarea"
                rows={2}
                required
                placeholder="When should an on-call engineer follow this runbook?"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span className="form-label">Mitigation Steps *</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addStep}>
                <Plus size={14} /> Add Step
              </button>
            </div>

            {form.steps.map((step, idx) => (
              <div key={idx} className="step-editor-row">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <strong style={{ fontSize: '0.82rem' }}>Step {idx + 1}</strong>
                  {form.steps.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeStep(idx)}
                      aria-label={`Remove step ${idx + 1}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                  <input
                    className="input"
                    required
                    placeholder="Step title (e.g., Inspect pod readiness)"
                    value={step.title}
                    onChange={(e) => updateStep(idx, 'title', e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                  <input
                    className="input mono"
                    placeholder="Optional CLI command"
                    value={step.command || ''}
                    onChange={(e) => updateStep(idx, 'command', e.target.value)}
                  />
                </div>
                <input
                  className="input"
                  placeholder="Optional verification notes"
                  value={step.notes || ''}
                  onChange={(e) => updateStep(idx, 'notes', e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialData ? 'Save Runbook' : 'Create Runbook'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

