import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '@api/client';
import type { paths } from '../types/openapi';

type PatientBasicInfo = paths['/patient/search']['get']['responses']['200']['content']['application/json'];
type SuccessResponse = paths['/patient/register']['post']['responses']['201']['content']['application/json'];
type VisitResponse = paths['/visit/create']['post']['responses']['201']['content']['application/json'];

export const useSearchPatient = () => {
  return useMutation({
    mutationFn: async (nic: string) => {
      const response = await apiClient.get<PatientBasicInfo>('/patient/search', {
        params: { nic }
      });
      return response.data;
    }
  });
};

export const useRegisterPatient = () => {
  return useMutation({
    mutationFn: async (patientData: {
      name: string;
      nic: string;
      address?: string;
      phone?: string;
    }) => {
      const response = await apiClient.post<SuccessResponse>('/patient/register', patientData);
      return response.data;
    }
  });
};

export const useCreateVisit = () => {
  return useMutation({
    mutationFn: async (visitData: { patientId: string; unit: 'OPD' | 'SPECIAL' }) => {
      const response = await apiClient.post<VisitResponse>('/visit/create', visitData);
      return response.data;
    }
  });
};