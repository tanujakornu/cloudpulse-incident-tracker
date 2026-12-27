import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a clean, user-friendly error message from an Axios error.
 */
export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Verify that the API server is responding.';
  }
  if (error?.request && !error?.response) {
    return 'Unable to reach the CloudPulse API server. Ensure the backend is running on port 5000.';
  }
  return error?.message || fallback;
}

export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

export async function fetchIncidents({ status = '', severity = '', searchQuery = '' } = {}) {
  const params = {};
  if (status) params.status = status;
  if (severity) params.severity = severity;
  // Keyword search: match incident title, service, or description case-insensitively.
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    params.title = q ? { term: 'title', operator: 'ilike', value: q } : undefined;
    params.service = q ? { term: 'service', operator: 'ilike', value: q } : undefined;
    params.description = q ? { term: 'description', operator: 'ilike', value: q } : undefined;
  }

  const { data } = await apiClient.get('/incidents', { params });
  return data.data || [];
}

export async function createIncident(payload) {
  const { data } = await apiClient.post('/incidents', payload);
  return data.data;
}

export async function updateIncident(id, updates) {
  const { data } = await apiClient.patch(`/incidents/${id}`, updates);
  return data.data;
}

export async function deleteIncident(id) {
  const { data } = await apiClient.delete(`/incidents/${id}`);
  return data.data;
}
