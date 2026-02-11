// src/api/mock-client.ts
import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';

// Check if we should use mock data
const USE_MOCK = import.meta.env.DEV && !import.meta.env.VITE_API_BASE_URL;

export const createMockClient = (): AxiosInstance => {
  const mockClient = axios.create({
    baseURL: '/mock-api',
  });

  // Mock responses
  mockClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      
      // Mock successful responses for development
      if (originalRequest.url?.includes('/auth/login')) {
        return Promise.resolve({
          data: {
            accessToken: 'mock-access-token-123',
            refreshToken: 'mock-refresh-token-456',
            role: 'NURSE', // Change this to test different roles
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: originalRequest,
        } as AxiosResponse);
      }

      if (originalRequest.url?.includes('/user/profile')) {
        return Promise.resolve({
          data: {
            nic: '199012345678',
            name: 'Test User',
            contact: '0712345678',
            role: 'NURSE',
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: originalRequest,
        } as AxiosResponse);
      }

      if (originalRequest.url?.includes('/setup/check')) {
        return Promise.resolve({
          data: {
            success: true,
            database: 'connected',
            userCount: 1,
            users: [{ nic: 'admin', name: 'Admin', role: 'ADMIN' }],
            isFirstTimeSetup: false,
            message: 'System ready',
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: originalRequest,
        } as AxiosResponse);
      }

      return Promise.reject(error);
    }
  );

  return mockClient;
};

// Use mock client if no API URL is set
export const apiClient = USE_MOCK ? createMockClient() : axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Export token keys
export const accessTokenKey = 'hospital_auth_access_token';
export const refreshTokenKey = 'hospital_auth_refresh_token';
export const roleKey = 'hospital_auth_role';