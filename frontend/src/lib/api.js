import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 20000,
  // Allow the browser to send and receive the HttpOnly authentication cookie.
  withCredentials: true,
});

export default api;
