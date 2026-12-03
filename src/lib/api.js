const TOKEN_KEY = 'prudhvi_admin_token';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getAdminToken();
  const headers = { ...(options.headers || {}) };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  getLocations: () => request('/api/locations'),
  getProperties: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '' && v !== 'All') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/api/properties${query ? `?${query}` : ''}`);
  },
  getProperty: (idOrSlug) => request(`/api/properties/${encodeURIComponent(idOrSlug)}`),
  submitEnquiry: (payload) =>
    request('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  getMe: () => request('/api/auth/me'),

  getAdminStats: () => request('/api/admin/stats'),
  createProperty: (formData) =>
    request('/api/admin/properties', {
      method: 'POST',
      body: formData,
    }),
  updateProperty: (id, formData) =>
    request(`/api/admin/properties/${id}`, {
      method: 'PUT',
      body: formData,
    }),
  updatePropertyStatus: (id, status) =>
    request(`/api/admin/properties/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updatePlotStatus: (plotId, status) =>
    request(`/api/admin/plots/${plotId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteImage: (imageId) =>
    request(`/api/admin/images/${imageId}`, {
      method: 'DELETE',
    }),
  deleteProperty: (id) =>
    request(`/api/admin/properties/${id}`, {
      method: 'DELETE',
    }),

  getEnquiries: () => request('/api/admin/enquiries'),
  updateEnquiryStatus: (id, status) =>
    request(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteEnquiry: (id) =>
    request(`/api/admin/enquiries/${id}`, {
      method: 'DELETE',
    }),
};
