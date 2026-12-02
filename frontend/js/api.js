/**
 * Thin wrapper around fetch() that:
 *  - Prefixes requests with API_BASE_URL
 *  - Attaches the JWT Authorization header automatically
 *  - Parses JSON and throws a normalized Error on failure
 *  - Redirects to login on 401 (expired/invalid token)
 */
const Api = {
  async request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };

    if (auth) {
      const token = localStorage.getItem('token');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (networkErr) {
      throw new Error('Cannot reach the server. Please make sure the backend is running.');
    }

    let data;
    try {
      data = await response.json();
    } catch (parseErr) {
      data = { success: false, message: 'Unexpected server response.' };
    }

    if (response.status === 401 && auth) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') {
        window.location.href = 'index.html';
      }
    }

    if (!response.ok || data.success === false) {
      const err = new Error(data.message || 'Something went wrong');
      err.errors = data.errors;
      err.status = response.status;
      throw err;
    }

    return data;
  },

  get(path) { return this.request(path, { method: 'GET' }); },
  post(path, body) { return this.request(path, { method: 'POST', body }); },
  put(path, body) { return this.request(path, { method: 'PUT', body }); },
  del(path) { return this.request(path, { method: 'DELETE' }); }
};
