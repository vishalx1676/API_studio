import axios from 'axios';

const configuredUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const useVercelProxy =
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('.vercel.app') &&
  configuredUrl === 'https://api-studio-ns2i.onrender.com/api';

const api = axios.create({
  baseURL: useVercelProxy ? '/api' : configuredUrl || '/api',
  timeout: 20000,
  // Allow the browser to send and receive the HttpOnly authentication cookie.
  withCredentials: true,
});

export default api;
