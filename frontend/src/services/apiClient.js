const DEFAULT_API_URL = 'https://mongodb-analices-backend.onrender.com/api';
const API_BASE = (process.env.REACT_APP_API_URL || DEFAULT_API_URL).replace(
  /\/+$/,
  ''
);
const ADMIN_KEY_STORAGE_KEY = 'mongo_storage_admin_key';

export function getStoredAdminKey() {
  try {
    return sessionStorage.getItem(ADMIN_KEY_STORAGE_KEY) || '';
  } catch (_err) {
    return '';
  }
}

export function setStoredAdminKey(key) {
  try {
    if (key) {
      sessionStorage.setItem(ADMIN_KEY_STORAGE_KEY, key);
    } else {
      sessionStorage.removeItem(ADMIN_KEY_STORAGE_KEY);
    }
  } catch (_err) {
    // Ignore storage restriction errors
  }
}

async function request(path, options = {}) {
  const { includeAdminKey = false, headers = {}, ...rest } = options;

  const finalHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (includeAdminKey) {
    const adminKey = getStoredAdminKey();
    if (adminKey) {
      finalHeaders['x-admin-key'] = adminKey;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: finalHeaders,
  });

  let data = null;
  try {
    data = await response.json();
  } catch (_err) {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      (data && data.error) || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.payload = data;
    error.adminAuthRequired = Boolean(data && data.adminAuthRequired);
    throw error;
  }

  return data;
}

export function fetchHealth() {
  return request('/health');
}

export function verifyAdminKey(adminKey) {
  return request('/admin/verify', {
    method: 'GET',
    headers: { 'x-admin-key': adminKey },
  });
}

export function fetchAdminStats(forceRefresh = false) {
  const query = forceRefresh ? '?refresh=true' : '';
  return request(`/admin/stats${query}`, {
    method: 'GET',
    includeAdminKey: true,
  });
}

export function updateCapacityLimit(totalCapacityGB) {
  return request('/admin/capacity', {
    method: 'PUT',
    includeAdminKey: true,
    body: JSON.stringify({ totalCapacityGB }),
  });
}

export function updateAdminConfig(configPayload) {
  return request('/admin/config', {
    method: 'PUT',
    includeAdminKey: true,
    body: JSON.stringify(configPayload),
  });
}

export function regeneratePublicShareLink() {
  return request('/admin/share/regenerate', {
    method: 'POST',
    includeAdminKey: true,
  });
}

export function fetchPublicDashboard(token) {
  return request(`/public/dashboard/${encodeURIComponent(token)}`, {
    method: 'GET',
    includeAdminKey: false,
  });
}
