import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@api/client';
import type { paths } from '../types/openapi';

type AuditLogResponse = paths['/audit/logs']['get']['responses']['200']['content']['application/json'];

export const useAuditLogs = (params?: {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  role?: string;
  action?: string;
}) => {
  return useQuery({
    queryKey: ['audit-logs', params],
    queryFn: async () => {
      const response = await apiClient.get<AuditLogResponse>('/audit/logs', { params });
      return response.data;
    },
    enabled: true
  });
};