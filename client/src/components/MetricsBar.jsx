import { AlertTriangle, BookOpen, CheckCircle2, Clock, Flame } from 'lucide-react';

export function MetricsBar({ stats }) {
  const data = stats || {
    activeIncidents: 0,
    criticalActive: 0,
    resolvedIncidents: 0,
    avgResolutionMinutes: 0,
    runbookCount: 0,
    totalIncidents: 0,
  };

  return (
    <section className="metrics-grid" aria-label="Operational metrics">
      <div className="metric-card">
        <div className="metric-top">
          <span>Active Incidents</span>
          <AlertTriangle size={16} color="#d97706" />
        </div>
        <div className="metric-value">{data.activeIncidents}</div>
        <div className="metric-sub">{data.totalIncidents} total recorded</div>
      </div>

      <div className="metric-card">
        <div className="metric-top">
          <span>Critical Active</span>
          <Flame size={16} color="#dc2626" />
        </div>
        <div className="metric-value" style={{ color: data.criticalActive > 0 ? '#dc2626' : 'inherit' }}>
          {data.criticalActive}
        </div>
        <div className="metric-sub">Requires immediate triage</div>
      </div>

      <div className="metric-card">
        <div className="metric-top">
          <span>Resolved</span>
          <CheckCircle2 size={16} color="#059669" />
        </div>
        <div className="metric-value">{data.resolvedIncidents}</div>
        <div className="metric-sub">Completed post-triage</div>
      </div>

      <div className="metric-card">
        <div className="metric-top">
          <span>Avg MTTR</span>
          <Clock size={16} color="#2563eb" />
        </div>
        <div className="metric-value">{data.avgResolutionMinutes}m</div>
        <div className="metric-sub">Mean time to resolve</div>
      </div>

      <div className="metric-card">
        <div className="metric-top">
          <span>Runbooks</span>
          <BookOpen size={16} color="#7c3aed" />
        </div>
        <div className="metric-value">{data.runbookCount}</div>
        <div className="metric-sub">Linked mitigation playbooks</div>
      </div>
    </section>
  );
}

