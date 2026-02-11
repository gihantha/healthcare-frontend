// src/pages/nurse/NurseDashboardPage.tsx
import React, { useState } from 'react';
import { Layout } from '@components/Layout';
import { PatientSearch } from '@components/dashboard/PatientSearch';
import { QRDisplay } from '@components/dashboard/QRDisplay';
import { useRegisterPatient, useCreateVisit } from '@hooks/usePatients';
import { useToast } from '@contexts/ToastContext';
import type { paths } from '../../types/openapi';

// Patient search response type
type PatientBasicInfo = paths['/patient/search']['get']['responses']['200']['content']['application/json'];

export const NurseDashboardPage: React.FC = () => {
  const [selectedPatient, setSelectedPatient] = useState<PatientBasicInfo | null>(null);
  const [searchedNic, setSearchedNic] = useState(''); // Store NIC separately
  const [visitInfo, setVisitInfo] = useState<{ visitId: string; qrToken: string } | null>(null);
  const [registerData, setRegisterData] = useState({ name: '', address: '', phone: '' });
  const [unit, setUnit] = useState<'OPD' | 'SPECIAL'>('OPD');

  const { mutate: registerPatient, isPending: isRegistering } = useRegisterPatient();
  const { mutate: createVisit, isPending: isCreatingVisit } = useCreateVisit();
  const { showSuccess, showError } = useToast();

  // When a patient is selected from search results
  const handlePatientSelect = (patient: PatientBasicInfo | null) => {
    setSelectedPatient(patient);
  };

  // When nurse enters NIC manually
  const handleSearchInput = (nic: string) => {
    setSearchedNic(nic);
    setSelectedPatient(null); // Clear previous selection
  };

  const handleRegisterPatient = () => {
    if (!searchedNic) return;

    registerPatient(
      {
        name: registerData.name || 'Unknown',
        nic: searchedNic,
        address: registerData.address,
        phone: registerData.phone,
      },
      {
        onSuccess: (response: any) => {
          showSuccess('Patient registered', `Patient ID: ${response.data?.patientId || 'Generated'}`);
          setSelectedPatient(null);
          setRegisterData({ name: '', address: '', phone: '' });
          setSearchedNic('');
        },
        onError: (error: any) => {
          showError('Registration failed', error?.response?.data?.message || 'Failed to register patient.');
        },
      }
    );
  };

  const handleCreateVisit = () => {
    if (!selectedPatient?.patientId) return;

    createVisit(
      { patientId: selectedPatient.patientId, unit },
      {
        onSuccess: (response: any) => {
          setVisitInfo({
            visitId: response.visitId || '',
            qrToken: response.qrToken || '',
          });
          showSuccess('Visit created', `Visit ID: ${response.visitId}`);
        },
        onError: (error: any) => {
          showError('Visit creation failed', error?.response?.data?.message || 'Failed to create visit.');
        },
      }
    );
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Nurse / Moderator Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search patients by NIC, register new patients, and create visits with QR codes.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left panel */}
          <div className="space-y-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-slate-900">Patient Management</h2>
              <PatientSearch
                onPatientSelect={handlePatientSelect}
                onSearchInput={handleSearchInput} // New prop for NIC input
              />
            </div>

            {/* Register new patient if not found */}
            {!selectedPatient?.patientId && searchedNic && (
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="text-sm font-semibold text-slate-900">Register New Patient</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Patient not found. Register with this NIC:
                </p>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">NIC</label>
                    <input
                      type="text"
                      value={searchedNic}
                      disabled
                      className="mt-1 w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Full Name</label>
                    <input
                      type="text"
                      value={registerData.name}
                      onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                      placeholder="Enter patient name"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Address</label>
                    <input
                      type="text"
                      value={registerData.address}
                      onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                      placeholder="Enter patient address"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Phone</label>
                    <input
                      type="text"
                      value={registerData.phone}
                      onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                      placeholder="Enter patient phone"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    onClick={handleRegisterPatient}
                    disabled={isRegistering}
                    className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
                  >
                    {isRegistering ? 'Registering...' : 'Register Patient'}
                  </button>
                </div>
              </div>
            )}

            {/* Create visit if patient exists */}
            {selectedPatient?.patientId && (
              <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h3 className="text-sm font-semibold text-slate-900">Create Visit</h3>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Unit</label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value as 'OPD' | 'SPECIAL')}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="OPD">OPD (Outpatient Department)</option>
                      <option value="SPECIAL">Special Unit</option>
                    </select>
                  </div>
                  <button
                    onClick={handleCreateVisit}
                    disabled={isCreatingVisit}
                    className="w-full rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
                  >
                    {isCreatingVisit ? 'Creating Visit...' : 'Create Visit & Generate QR'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div>
            {visitInfo && <QRDisplay qrToken={visitInfo.qrToken} visitId={visitInfo.visitId} />}

            <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="text-sm font-semibold text-slate-900">Quick Actions</h3>
              <div className="mt-4 space-y-3">
                <button
                  onClick={() => {
                    setSelectedPatient(null);
                    setSearchedNic('');
                    setVisitInfo(null);
                    setRegisterData({ name: '', address: '', phone: '' });
                  }}
                  className="w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
