export const SEVERITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];
export const STATUS_OPTIONS = ['Open', 'Investigating', 'Resolved'];

export const SUGGESTED_SERVICES = [
  'api-gateway',
  'auth-service',
  'billing-service',
  'notification-worker',
  'orders-service',
  'payments-service',
  'search-indexer',
  'user-profile-api',
];

export const INITIAL_FORM_STATE = {
  title: '',
  service: '',
  severity: 'Medium',
  description: '',
};

/**
 * Formats an ISO timestamp into a readable local date-time string.
 */
export function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats an ISO timestamp into a compact relative age label (e.g. "5m ago").
 */
export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffSeconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
