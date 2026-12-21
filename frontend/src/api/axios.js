import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api'),
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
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