import axios from 'axios';

// Determine base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

console.log('🌐 API Base URL:', API_BASE_URL);

export const accessTokenKey = 'hospital_auth_access_token';
export const refreshTokenKey = 'hospital_auth_refresh_token';
export const roleKey = 'hospital_auth_role';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15000,
  withCredentials: false,
});

// Request interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(accessTokenKey);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, {
    data: config.data,
    params: config.params
  });
  
  return config;
}, (error) => {
  console.error('❌ Request error:', error);
  return Promise.reject(error);
});

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`, {
      data: response.data
    });
    return response;
  },
  async (error) => {
    console.error('❌ Response error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    const originalRequest = error.config;
    
    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshTokenValue = localStorage.getItem(refreshTokenKey);
        if (refreshTokenValue) {
          console.log('🔄 Attempting token refresh...');
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken: refreshTokenValue,
          });
          
          const { accessToken, refreshToken: newRefreshToken } = response.data;
          
          if (accessToken) {
            localStorage.setItem(accessTokenKey, accessToken);
            if (newRefreshToken) {
              localStorage.setItem(refreshTokenKey, newRefreshToken);
            }
            
            // Retry original request
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
      }
      
      // Clear tokens and redirect to login
      localStorage.removeItem(accessTokenKey);
      localStorage.removeItem(refreshTokenKey);
      localStorage.removeItem(roleKey);
      
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Helper functions
export const setAuthTokens = (tokens: {
  accessToken: string;
  refreshToken: string;
  role?: string;
}) => {
  localStorage.setItem(accessTokenKey, tokens.accessToken);
  localStorage.setItem(refreshTokenKey, tokens.refreshToken);
  if (tokens.role) {
    localStorage.setItem(roleKey, tokens.role);
  }
};

export const clearAuthTokens = () => {
  localStorage.removeItem(accessTokenKey);
  localStorage.removeItem(refreshTokenKey);
  localStorage.removeItem(roleKey);
};

export const getCurrentToken = () => {
  return localStorage.getItem(accessTokenKey);
};

export const getCurrentRole = () => {
  return localStorage.getItem(roleKey) as string | null;
};