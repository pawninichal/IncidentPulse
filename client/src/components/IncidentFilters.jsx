import { Search } from 'lucide-react';

export function IncidentFilters({ filters, onChange }) {
  return (
    <div className="card filters-bar">
      <div className="search-wrap">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search key, title, service, or assignee..."
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.target.value })}
          aria-label="Search incidents"
        />
      </div>

      <select
        className="select"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
        aria-label="Filter by status"
      >
        <option value="all">All Statuses</option>
        <option value="open">Open</option>
        <option value="investigating">Investigating</option>
        <option value="monitoring">Monitoring</option>
        <option value="resolved">Resolved</option>
      </select>

      <select
        className="select"
        value={filters.severity}
        onChange={(e) => onChange({ ...filters, severity: e.target.value })}
        aria-label="Filter by severity"
      >
        <option value="all">All Severities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        className="select"
        value={filters.environment}
        onChange={(e) => onChange({ ...filters, environment: e.target.value })}
        aria-label="Filter by environment"
      >
        <option value="all">All Environments</option>
        <option value="production">Production</option>
        <option value="staging">Staging</option>
        <option value="development">Development</option>
      </select>

      <select
        className="select"
        value={filters.sort}
        onChange={(e) => onChange({ ...filters, sort: e.target.value })}
        aria-label="Sort incidents"
      >
        <option value="newest">Newest First</option>
        <option value="severity">Highest Severity</option>
        <option value="oldest">Oldest First</option>
      </select>
    </div>
  );
}

