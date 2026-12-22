import axios from 'axios';

const baseURL = (process.env.API_BASE_URL || '').replace(/\/+$/, '');

if (!baseURL) {
  throw new Error('API_BASE_URL is not configured');
}

export const apiInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiInstance.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
