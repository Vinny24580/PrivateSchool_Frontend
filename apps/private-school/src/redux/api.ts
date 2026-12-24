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

let onUnauthorizedCallback: (() => Promise<void> | void) | null = null;
let isLoggingOut = false;

export const setUnauthorizedHandler = (handler: () => Promise<void> | void) => {
  onUnauthorizedCallback = handler;
};

// 1. Request Interceptor: sessionStorage se accessToken attach karein
apiInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = sessionStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor: Network Error aur 401 Unauthorized handle karein
apiInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Case A: Server unreachable / internet off / CORS (Network Error)
    if (!error.response) {
      error.message =
        'Network Error: Server se connection nahi ho paa raha hai.';
      return Promise.reject(error);
    }

    // Case B: 401 Unauthorized (Token expired ya invalid)
    const requestUrl = error.config?.url || '';
    const isLogoutRequest = requestUrl.toLowerCase().includes('logout');

    if (error.response.status === 401 && !isLogoutRequest) {
      error.message =
        'Network Error: Session expired or unauthorized. Please login again.';

      if (!isLoggingOut) {
        isLoggingOut = true;
        try {
          if (onUnauthorizedCallback) {
            await onUnauthorizedCallback();
          } else if (typeof window !== 'undefined') {
            sessionStorage.removeItem('accessToken');
            sessionStorage.removeItem('authUser');
            window.location.replace('/');
          }
        } finally {
          isLoggingOut = false;
        }
      }
    }

    return Promise.reject(error);
  }
);
