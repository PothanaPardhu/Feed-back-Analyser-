import axios from 'axios';

// Create a configured axios instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Pointing to your Express Backend
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a "Interceptor" to attach the token to every request automatically
// This is critical for protected routes later
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;