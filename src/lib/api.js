import axios from 'axios';

export const apiRoot = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '');
export const apiOrigin = apiRoot.replace(/\/api\/v1$/, '');

export const api = axios.create({
  baseURL: apiRoot,
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json' },
});

export async function beginAdminSession(credentials) {
  await axios.get(`${apiOrigin}/sanctum/csrf-cookie`, { withCredentials: true });
  return api.post('/admin/login', credentials);
}

export function imageUrl(value) {
  if (!value || typeof value !== 'string') return '';
  if (value.startsWith('/')) return `${apiOrigin}${value}`;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export function messageFrom(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message || Object.values(error?.response?.data?.errors || {})[0]?.[0] || fallback
  );
}
