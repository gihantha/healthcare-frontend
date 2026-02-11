import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@api/client';
import type { paths } from '../types/openapi';

type LoginResponse = paths['/auth/login']['post']['responses']['200']['content']['application/json'];
type UserProfile = paths['/user/profile']['get']['responses']['200']['content']['application/json'];
type SuccessResponse = paths['/example/admin-only']['get']['responses']['200']['content']['application/json'];

export const useLogin = () => {
  return useMutation({
    mutationFn: async (credentials: { nic: string; password: string }) => {
      const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
      return response.data;
    }
  });
};

export const useUserProfile = () => {
  return useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const response = await apiClient.get<UserProfile>('/user/profile');
      return response.data;
    },
    enabled: !!localStorage.getItem('hospital_auth_access_token')
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { name?: string; contact?: string }) => {
      const response = await apiClient.put<SuccessResponse>('/user/profile', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    }
  });
};

export const useCreateUser = () => {
  return useMutation({
    mutationFn: async (userData: {
      nic: string;
      name: string;
      contact?: string;
      role: string;
      licenseExpiry?: string;
      password: string;
    }) => {
      const response = await apiClient.post<SuccessResponse>('/auth/create-user', userData);
      return response.data;
    }
  });
};