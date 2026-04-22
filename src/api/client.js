// const BASE = '/api/v1';
const BASE = 'http://localhost:8080/api/v1';


function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  // 401 → clear token and redirect to login
  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg =
      data?.message ||
      (data?.fieldErrors
        ? Object.values(data.fieldErrors).join(', ')
        : `Request failed (${res.status})`);
    throw new Error(msg);
  }

  return data;
}

// ── Auth ──────────────────────────────────────────
export const authApi = {
  login:    (body)  => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  register: (body)  => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me:       ()      => request('/users/me'),
};

// ── Records ───────────────────────────────────────
export const recordsApi = {
  list:   (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    ).toString();
    return request(`/records${qs ? `?${qs}` : ''}`);
  },
  create: (body)        => request('/records',     { method: 'POST',   body: JSON.stringify(body) }),
  update: (id, body)    => request(`/records/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id)          => request(`/records/${id}`, { method: 'DELETE' }),
  get:    (id)          => request(`/records/${id}`),
};

// ── Dashboard ─────────────────────────────────────
export const dashboardApi = {
  summary: () => request('/dashboard/summary'),
};

// ── Users (Admin) ─────────────────────────────────
export const usersApi = {
  list:   (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''))
    ).toString();
    return request(`/users${qs ? `?${qs}` : ''}`);
  },
  create: (body)        => request('/users',      { method: 'POST',   body: JSON.stringify(body) }),
  update: (id, body)    => request(`/users/${id}`, { method: 'PUT',   body: JSON.stringify(body) }),
  delete: (id)          => request(`/users/${id}`, { method: 'DELETE' }),
};
