import axios from 'axios';

const api = axios.create({
  baseURL: process.env.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// console.log('API FILE LOADED');
// console.log('API BASE URL:', api.defaults.baseURL);
// console.log('NODE ENV:', process.env.NODE_ENV);
// console.log('API URL:', process.env.API_BASE_URL);

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  console.log('API Request:', config.baseURL, config.url);

  return config;
});

export default api;
