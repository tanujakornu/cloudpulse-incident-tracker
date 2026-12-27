import { useMemo } from 'react';

export default function Header({ incidents, apiStatus, onRefresh, isRefreshing }) {
  const stats = useMemo(() => {
    const total = incidents.length;
    const open = incidents.filter((item) => item.status === 'Open').length;
    const investigating = incidents.filter((item) => item.status === 'Investigating').length;
    const criticalOpen = incidents.filter(
      (item) => item.severity === 'Critical' && item.status !== 'Resolved'
    ).length;

    return { total, open, investigating, criticalOpen };
  }, [incidents]);

  const statusLabel =
    apiStatus === 'healthy'
      ? 'API Connected'
      : apiStatus === 'offline'
        ? 'API Offline'
        : 'Checking API';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <path
                d="M3 12h4l2.5-6 4 12 2.5-6H21"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">CloudPulse</h1>
            <p className="brand-subtitle">DevOps Incident &amp; Bug Tracker</p>
          </div>
        </div>

        <div className="topbar-actions">
          <div className={`health-pill health-${apiStatus}`} title="Backend API connectivity status">
            <span className="health-dot" aria-hidden="true" />
            <span>{statusLabel}</span>
          </div>
          <button
            type="button"
            className="btn btn-topbar"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? 'Syncing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="stats-bar">
        <div className="stats-inner">
          <div className="stat-item">
            <span className="stat-label">Visible Incidents</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-label">Open</span>
            <span className="stat-value stat-open">{stats.open}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-label">Investigating</span>
            <span className="stat-value stat-investigating">{stats.investigating}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-label">Active Critical</span>
            <span className="stat-value stat-critical">{stats.criticalOpen}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
