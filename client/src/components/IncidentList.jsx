import { SEVERITY_OPTIONS, STATUS_OPTIONS } from '../constants/incident.js';
import IncidentCard from './IncidentCard.jsx';

export default function IncidentList({
  incidents,
  statusFilter,
  severityFilter,
  onStatusFilterChange,
  onSeverityFilterChange,
  onClearFilters,
  onStatusChange,
  onDelete,
  isLoading,
  error,
  onRetry,
  updatingId,
  deletingId,
}) {
  const hasFilters = Boolean(statusFilter || severityFilter);

  return (
    <section className="panel list-panel" aria-labelledby="active-incidents-heading">
      <div className="panel-header list-header">
        <div>
          <h2 id="active-incidents-heading" className="panel-title">
            Active Incidents
            <span className="count-pill">{incidents.length}</span>
          </h2>
          <p className="panel-subtitle">
            Monitor, filter, and progress incidents from Open to Resolved.
          </p>
        </div>

        <div className="filter-bar">
          {/* TODO (CodeZero Task 2): Add keyword search input wired to searchQuery state */}
          <div className="filter-control">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-control">
            <label htmlFor="severity-filter" className="sr-only">
              Filter by severity
            </label>
            <select
              id="severity-filter"
              value={severityFilter}
              onChange={(e) => onSeverityFilterChange(e.target.value)}
            >
              <option value="">All Severities</option>
              {SEVERITY_OPTIONS.map((severity) => (
                <option key={severity} value={severity}>
                  {severity}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button type="button" className="btn btn-ghost-sm" onClick={onClearFilters}>
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="banner banner-error banner-with-action" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-retry" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="skeleton-list" aria-live="polite" aria-label="Loading incidents">
          {[1, 2, 3].map((item) => (
            <div key={item} className="skeleton-card">
              <div className="skeleton-line skeleton-short" />
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line skeleton-body" />
            </div>
          ))}
        </div>
      ) : incidents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
              <path
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h3>{hasFilters ? 'No matching incidents' : 'All systems operational'}</h3>
          <p>
            {hasFilters
              ? 'No incidents match your current filter selection. Try adjusting or clearing filters.'
              : 'There are no logged incidents right now. Use the form on the left to report an issue.'}
          </p>
          {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="incident-list">
          {incidents.map((incident) => (
            <IncidentCard
              key={incident._id}
              incident={incident}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
              isUpdating={updatingId === incident._id}
              isDeleting={deletingId === incident._id}
            />
          ))}
        </div>
      )}
    </section>
  );
}
