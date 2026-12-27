import { useCallback, useEffect, useState } from 'react';
import {
  createIncident,
  deleteIncident,
  extractApiError,
  fetchHealth,
  fetchIncidents,
  updateIncident,
} from './api/incidents.js';
import Header from './components/Header.jsx';
import IncidentForm from './components/IncidentForm.jsx';
import IncidentList from './components/IncidentList.jsx';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState(''); // TODO: Add keyword search filter (CodeZero Task 2: manage searchQuery state and filter incidents by title, service, or description)

  const [apiStatus, setApiStatus] = useState('checking');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const checkApiHealth = useCallback(async () => {
    try {
      const health = await fetchHealth();
      setApiStatus(health.status === 'ok' ? 'healthy' : 'offline');
    } catch {
      setApiStatus('offline');
    }
  }, []);

  const loadIncidents = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError('');

      try {
        const data = await fetchIncidents({
          status: statusFilter,
          severity: severityFilter,
          searchQuery,
        });
        setIncidents(data);
        setApiStatus('healthy');
      } catch (err) {
        setError(extractApiError(err, 'Failed to load incidents.'));
        if (!err?.response) {
          setApiStatus('offline');
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [statusFilter, severityFilter, searchQuery]
  );

  useEffect(() => {
    checkApiHealth();
  }, [checkApiHealth]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  async function handleCreateIncident(payload) {
    try {
      const created = await createIncident(payload);
      setApiStatus('healthy');

      // Only prepend immediately if the new incident matches active filters
      const matchesStatus = !statusFilter || created.status === statusFilter;
      const matchesSeverity = !severityFilter || created.severity === severityFilter;

      if (matchesStatus && matchesSeverity) {
        setIncidents((prev) => [created, ...prev]);
      }
    } catch (err) {
      throw extractApiError(err, 'Failed to log incident.');
    }
  }

  async function handleStatusChange(id, nextStatus) {
    setUpdatingId(id);
    setError('');

    try {
      const updated = await updateIncident(id, { status: nextStatus });
      setIncidents((prev) => {
        // Remove item from view if it no longer matches the active status filter
        if (statusFilter && updated.status !== statusFilter) {
          return prev.filter((item) => item._id !== id);
        }
        return prev.map((item) => (item._id === id ? updated : item));
      });
    } catch (err) {
      setError(extractApiError(err, 'Failed to update incident status.'));
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteIncident(id) {
    setDeletingId(id);
    setError('');

    try {
      await deleteIncident(id);
      setIncidents((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete incident.'));
    } finally {
      setDeletingId(null);
    }
  }

  function handleClearFilters() {
    setStatusFilter('');
    setSeverityFilter('');
    setSearchQuery('');
  }

  return (
    <div className="app-shell">
      <Header
        incidents={incidents}
        apiStatus={apiStatus}
        onRefresh={() => loadIncidents({ silent: true })}
        isRefreshing={isRefreshing}
      />

      <main className="workspace">
        <div className="workspace-grid">
          <IncidentForm onCreate={handleCreateIncident} />

          <IncidentList
            incidents={incidents}
            statusFilter={statusFilter}
            severityFilter={severityFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onStatusFilterChange={setStatusFilter}
            onSeverityFilterChange={setSeverityFilter}
            onClearFilters={handleClearFilters}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteIncident}
            isLoading={isLoading}
            error={error}
            onRetry={() => loadIncidents()}
            updatingId={updatingId}
            deletingId={deletingId}
          />
        </div>
      </main>
    </div>
  );
}
