const isLocalDevelopment = typeof window !== 'undefined'
  && ['localhost', '127.0.0.1'].includes(window.location.hostname)
  && window.location.port !== '8080';
const API_BASE = isLocalDevelopment
  ? `${window.location.protocol}//${window.location.hostname}:8080`
  : '';

async function request(path, options = {}) {
  let response;
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(`Unable to reach the backend at ${url}. Check that the backend is running and can connect to MongoDB.`);
  }

  const contentType = response.headers.get('content-type') || '';
  let data = {};
  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      try { data = await response.json(); } catch { data = {}; }
    } else {
      const message = await response.text();
      data = message ? { error: message } : {};
    }
  }
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function authenticate(mode, credentials) {
  return request(`/api/auth/${mode}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
}

export function analyzeResume(token, resume, jobDescription, file) {
  const body = new FormData();
  body.append('text', resume);
  body.append('jobDescription', jobDescription);
  if (file) body.append('resume', file);
  return request('/api/analyze', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body });
}

export function parseResume(token, file) {
  const body = new FormData(); body.append('resume', file);
  return request('/api/parse-resume', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body });
}
export function listAnalyses(token) { return request('/api/analyses', { headers: { Authorization: `Bearer ${token}` } }); }
export function getAnalysis(token, id) { return request(`/api/analyses/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token}` } }); }
export function deleteAnalysis(token, id) { return request(`/api/analyses/${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }); }
