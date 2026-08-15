/**
 * Thin, reusable fetch wrapper around the backend's { success, message, data, meta }
 * envelope. Copy this file as-is into any future app that talks to a similarly
 * shaped API — only the resource files (tasks.js, users.js, ...) change.
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class ApiClientError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors || [];
  }
}

async function request(path, { method = 'GET', body, params } = {}) {
  let url = `${BASE_URL}${path}`;

  if (params) {
    const cleaned = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
    const qs = new URLSearchParams(cleaned).toString();
    if (qs) url += `?${qs}`;
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError('Could not reach the server. Check that the API is running.', 0, []);
  }

  const json = await res.json().catch(() => ({}));

  if (!res.ok || json.success === false) {
    throw new ApiClientError(json.message || `Request failed (${res.status})`, res.status, json.errors);
  }

  return json;
}

export const apiClient = {
  get: (path, params) => request(path, { method: 'GET', params }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
