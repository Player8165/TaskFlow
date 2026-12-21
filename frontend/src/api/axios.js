import axios from 'axios';

const TAB_TOKEN_KEY = 'taskflow_tab_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach this tab's own session token so multiple tabs can stay signed in as different users
api.interceptors.request.use((config) => {
  try {
    const token = sessionStorage.getItem(TAB_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage errors
  }
  return config;
});

// Normalize API errors for consistent handling in components and thunks
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    const fieldErrors = error.response?.data?.errors || null;
    const status = error.response?.status || 500;

    return Promise.reject({ message, fieldErrors, status });
  }
);

export default api;