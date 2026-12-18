import { Activity, BookOpen, Plus, ShieldAlert } from 'lucide-react';

export function Navbar({ activeTab, onTabChange, onNewIncident, onNewRunbook }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={20} />
          </div>
          <div>
            <div className="brand-title">IncidentPulse</div>
            <div className="brand-sub">Cloud Incident &amp; Runbook Tracker</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'incidents' ? 'active' : ''}`}
            onClick={() => onTabChange('incidents')}
          >
            <ShieldAlert size={16} />
            Incidents
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'runbooks' ? 'active' : ''}`}
            onClick={() => onTabChange('runbooks')}
          >
            <BookOpen size={16} />
            Runbooks
          </button>
        </nav>

        <div className="nav-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onNewRunbook}>
            <Plus size={15} />
            New Runbook
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNewIncident}>
            <Plus size={15} />
            Report Incident
          </button>
        </div>
      </div>
    </header>
  );
}

