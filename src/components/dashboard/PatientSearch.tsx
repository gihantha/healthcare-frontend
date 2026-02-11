import React, { useState } from 'react';
import type { paths } from '../../types/openapi';
import { apiClient } from '@api/client';
import { useToast } from '@contexts/ToastContext';

type PatientBasicInfo =
  paths['/patient/search']['get']['responses']['200']['content']['application/json'] & {
    _id?: string; // include MongoDB _id if backend provides it
  };

interface PatientSearchProps {
  onPatientSelect?: (patient: PatientBasicInfo | null) => void;
  onSearchInput?: (nic: string) => void;
}

export const PatientSearch: React.FC<PatientSearchProps> = ({
  onPatientSelect,
  onSearchInput,
}) => {
  const [nic, setNic] = useState('');
  const [loading, setLoading] = useState(false);
  const { showError } = useToast();

  const handleSearch = async () => {
    if (!nic.trim()) return;

    if (onSearchInput) onSearchInput(nic);

    setLoading(true);
    try {
      // Call backend
      const res = await apiClient.get(`/patient/search`, { params: { nic } });
      // backend returns { success: true, data: {...} }
      const patient: PatientBasicInfo = res.data.data;

      if (!patient) {
        if (onPatientSelect) onPatientSelect(null);
      } else {
        // Ensure _id is present for downstream API calls
        if (!('_id' in patient)) {
          patient._id = patient.patientId; // fallback if backend doesn't send _id
        }
        if (onPatientSelect) onPatientSelect(patient);
      }
    } catch (err: any) {
      if (err.response?.status === 404) {
        if (onPatientSelect) onPatientSelect(null);
      } else {
        showError('Search failed', err?.response?.data?.message || 'Unable to search patient.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-700">Search by NIC</label>
      <input
        type="text"
        value={nic}
        onChange={(e) => setNic(e.target.value)}
        placeholder="Enter NIC"
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
      <button
        onClick={handleSearch}
        disabled={loading}
        className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
      >
        {loading ? 'Searching...' : 'Search'}
      </button>
    </div>
  );
};
