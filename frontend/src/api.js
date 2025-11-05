const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export async function apiFetch(path, token, opts = {}) {
  const headers = opts.headers ? { ...opts.headers } : {};
  headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw body || { error: 'Network error' };
  return body;
}
