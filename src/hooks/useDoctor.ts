import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@api/client';
import type { paths } from '../types/openapi';

type MedicalRecord = paths['/doctor/history']['get']['responses']['200']['content']['application/json'][0];
type Visit = paths['/doctor/visit/current']['get']['responses']['200']['content']['application/json'];
type MedicalRecordResponse = paths['/doctor/add-record']['post']['responses']['201']['content']['application/json'];

export const useGetMedicalHistory = () => {
  return useMutation({
    mutationFn: async (qrToken: string) => {
      const response = await apiClient.get<MedicalRecord[]>('/doctor/history', {
        headers: { 'x-qr-token': qrToken }
      });
      return response.data;
    }
  });
};

export const useGetCurrentVisit = () => {
  return useMutation({
    mutationFn: async (qrToken: string) => {
      const response = await apiClient.get<Visit>('/doctor/visit/current', {
        headers: { 'x-qr-token': qrToken }
      });
      return response.data;
    }
  });
};

export const useAddMedicalRecord = () => {
  return useMutation({
    mutationFn: async (params: { qrToken: string; data: { diagnosis: string; prescriptions?: any[]; notes?: string } }) => {
      const response = await apiClient.post<MedicalRecordResponse>(
        '/doctor/add-record',
        params.data,
        { headers: { 'x-qr-token': params.qrToken } }
      );
      return response.data;
    }
  });
};