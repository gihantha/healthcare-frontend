import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@api/client';
import type { paths } from '../types/openapi';

type Prescription = paths['/pharmacy/prescription/{prescriptionId}']['get']['responses']['200']['content']['application/json'];
type IssuePrescriptionResponse = paths['/pharmacy/prescription/{prescriptionId}/issue']['post']['responses']['200']['content']['application/json'];

export const useGetPrescriptionById = () => {
  return useMutation({
    mutationFn: async (prescriptionId: string) => {
      const response = await apiClient.get<Prescription>(`/pharmacy/prescription/${prescriptionId}`);
      return response.data;
    }
  });
};

export const useGetPrescriptionByQR = () => {
  return useMutation({
    mutationFn: async (qrToken: string) => {
      const response = await apiClient.get<Prescription>('/pharmacy/prescription/qr', {
        headers: { 'x-qr-token': qrToken }
      });
      return response.data;
    }
  });
};

export const useIssuePrescriptionById = () => {
  return useMutation({
    mutationFn: async (prescriptionId: string) => {
      const response = await apiClient.post<IssuePrescriptionResponse>(
        `/pharmacy/prescription/${prescriptionId}/issue`
      );
      return response.data;
    }
  });
};

export const useIssuePrescriptionByQR = () => {
  return useMutation({
    mutationFn: async (qrToken: string) => {
      const response = await apiClient.post<IssuePrescriptionResponse>(
        '/pharmacy/prescription/qr/issue',
        {},
        { headers: { 'x-qr-token': qrToken } }
      );
      return response.data;
    }
  });
};