const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detailText = Array.isArray(payload.details)
      ? payload.details.map((d) => d.message).join(' ')
      : '';
    const message = detailText || payload.error || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export const api = {
  getStats: () => request('/stats'),
  seedDemo: () => request('/seed', { method: 'POST' }),

  listIncidents: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== 'all') {
        query.set(key, value);
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return request(`/incidents${suffix}`);
  },
  getIncident: (id) => request(`/incidents/${id}`),
  createIncident: (data) =>
    request('/incidents', { method: 'POST', body: JSON.stringify(data) }),
  updateIncident: (id, data) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  addTimelineEntry: (id, data) =>
    request(`/incidents/${id}/timeline`, { method: 'POST', body: JSON.stringify(data) }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),

  listRunbooks: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== 'all') {
        query.set(key, value);
      }
    });
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return request(`/runbooks${suffix}`);
  },
  createRunbook: (data) =>
    request('/runbooks', { method: 'POST', body: JSON.stringify(data) }),
  updateRunbook: (id, data) =>
    request(`/runbooks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteRunbook: (id) => request(`/runbooks/${id}`, { method: 'DELETE' }),
};

