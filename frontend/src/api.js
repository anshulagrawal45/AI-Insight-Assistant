const API_BASE = '/api';

export async function sendMessage(message, filters = null) {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, filters }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${response.status})`);
  }
  return response.json();
}

export async function getMovies(params = {}) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${API_BASE}/data/movies?${query}`);
  if (!response.ok) throw new Error('Failed to fetch movies');
  return response.json();
}

export async function getGenrePerformance() {
  const response = await fetch(`${API_BASE}/data/genres`);
  if (!response.ok) throw new Error('Failed to fetch genre data');
  return response.json();
}

export async function getAnalyticsSummary(metric) {
  const response = await fetch(`${API_BASE}/analytics/summary/${metric}`);
  if (!response.ok) throw new Error('Failed to fetch analytics');
  return response.json();
}

export async function healthCheck() {
  const response = await fetch(`${API_BASE}/health`);
  if (!response.ok) throw new Error('Backend unavailable');
  return response.json();
}
