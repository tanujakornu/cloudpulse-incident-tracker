import { useState } from 'react';
import {
  STATUS_OPTIONS,
  formatRelativeTime,
  formatTimestamp,
} from '../constants/incident.js';

export default function IncidentCard({
  incident,
  onStatusChange,
  onDelete,
  isUpdating,
  isDeleting,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const severitySlug = incident.severity.toLowerCase();
  const statusSlug = incident.status.toLowerCase();
  const busy = isUpdating || isDeleting;

  return (
    <article className={`incident-card severity-border-${severitySlug}`}>
      <div className="incident-card-top">
        <div className="badge-row">
          <span className={`severity-badge badge-${severitySlug}`}>{incident.severity}</span>
          <span className="service-tag">{incident.service}</span>
        </div>

        <span
          className="incident-time"
          title={`Logged: ${formatTimestamp(incident.createdAt)}`}
        >
          {formatRelativeTime(incident.createdAt)}
        </span>
      </div>

      <h3 className="incident-title">{incident.title}</h3>
      <p className="incident-description">{incident.description}</p>

      <div className="incident-card-footer">
        <div className="status-control">
          <label htmlFor={`status-${incident._id}`} className="sr-only">
            Update status for {incident.title}
          </label>
          <span className={`status-dot dot-${statusSlug}`} aria-hidden="true" />
          <select
            id={`status-${incident._id}`}
            value={incident.status}
            onChange={(e) => onStatusChange(incident._id, e.target.value)}
            disabled={busy}
            className={`status-select select-${statusSlug}`}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
          {isUpdating && <span className="inline-hint">Saving...</span>}
        </div>

        <div className="card-actions">
          {confirmingDelete ? (
            <div className="delete-confirm-group">
              <span className="confirm-label">Delete?</span>
              <button
                type="button"
                className="btn btn-danger-sm"
                onClick={() => onDelete(incident._id)}
                disabled={busy}
              >
                {isDeleting ? 'Removing...' : 'Confirm'}
              </button>
              <button
                type="button"
                className="btn btn-ghost-sm"
                onClick={() => setConfirmingDelete(false)}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-ghost-danger"
              onClick={() => setConfirmingDelete(true)}
              disabled={busy}
              aria-label={`Delete incident ${incident.title}`}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
