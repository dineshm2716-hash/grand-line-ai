import axios from 'axios';

export const TOKEN_KEY = 'gl-token';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '') + '/api',
  timeout: 90000, // AI calls can take a while
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    /* storage unavailable */
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    const isAuthCall = url.startsWith('/auth/');
    if (err.response?.status === 401 && !isAuthCall) {
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(err);
  }
);

/** Turns any axios error into a short, user-facing message. */
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code === 'ECONNABORTED') return 'The request took too long. Please try again.';
  if (err?.response) return err.response.data?.message || fallback;
  if (err?.request) return 'Cannot reach the server. Check your connection and that the backend is running.';
  return fallback;
}

/** Field-level errors from the backend validation response, if any. */
export function getFieldErrors(err) {
  return err?.response?.data?.fields || {};
}

export default api;
