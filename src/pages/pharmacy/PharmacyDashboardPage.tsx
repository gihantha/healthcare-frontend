// src/pages/pharmacy/PharmacyDashboardPage.tsx
import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { apiClient } from '@api/client';
import { useToast } from '@contexts/ToastContext';
import { normalizeQrResult } from '@utils/qr';

interface PrescriptionItem {
  name: string;
  dosage: string;
  frequency?: string;
  duration?: string;
  notes?: string;
}

interface Prescription {
  prescriptionId: string;
  visitId: string;
  patientId: string;
  medicines: PrescriptionItem[];
  issued: boolean;
  issuedAt?: string;
}

export const PharmacyDashboardPage: React.FC = () => {
  const [tab, setTab] = useState<'scan' | 'manual'>('scan');
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [prescriptionIdInput, setPrescriptionIdInput] = useState('');
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const { showError, showSuccess } = useToast();

  // Load prescription using QR token
  const loadByQr = async (token: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get<{ data: Prescription }>('/pharmacy/prescription/qr', {
        headers: { 'x-qr-token': token }
      });
      setPrescription(res.data.data); // <-- FIX: use .data
      setQrToken(token);
    } catch (error: any) {
      const code = error?.response?.data?.code;
      let message = error?.response?.data?.message ?? 'Failed to load prescription.';
      if (code === 'QR_EXPIRED') message = 'This QR code has expired.';
      else if (code === 'VISIT_CLOSED') message = 'This visit is already closed.';
      showError('Unable to load prescription', message);
      setPrescription(null);
      setQrToken(null);
    } finally {
      setLoading(false);
    }
  };

  // Load prescription using ID
  const loadById = async () => {
    if (!prescriptionIdInput.trim()) return;
    setLoading(true);
    try {
      const res = await apiClient.get<{ data: Prescription }>(
        `/pharmacy/prescription/${encodeURIComponent(prescriptionIdInput.trim())}`
      );
      setPrescription(res.data.data); // <-- FIX: use .data
      setQrToken(null);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ?? 'Failed to load prescription by ID. Check the ID.';
      showError('Lookup failed', message);
      setPrescription(null);
    } finally {
      setLoading(false);
    }
  };

  const onScan = (res: { text?: string } | null) => {
    const token = normalizeQrResult(res?.text);
    if (token) loadByQr(token);
  };

  const onScanError = () => {
    // Ignore transient scan errors
  };

  const issue = async () => {
    if (!prescription) return;
    setIssuing(true);
    try {
      if (qrToken) {
        await apiClient.post('/pharmacy/prescription/qr/issue', {}, { headers: { 'x-qr-token': qrToken } });
      } else {
        await apiClient.post(`/pharmacy/prescription/${prescription.prescriptionId}/issue`);
      }
      showSuccess('Medicine issued', `Prescription ${prescription.prescriptionId} has been marked as issued.`);
      setPrescription({ ...prescription, issued: true, issuedAt: new Date().toISOString() });
    } catch (error: any) {
      const code = error?.response?.data?.code;
      let message = error?.response?.data?.message ?? 'Failed to issue prescription.';
      if (code === 'ALREADY_ISSUED') message = 'This prescription has already been issued.';
      showError('Issue failed', message);
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-semibold text-slate-900">Pharmacy Dashboard</h1>
        <p className="text-sm text-slate-600">
          Scan QR or search by prescription ID to view and issue medicines. Medical diagnoses and notes are not visible here.
        </p>

        <section className="rounded-lg bg-white p-4 shadow">
          <div className="flex gap-4 border-b border-slate-200 pb-2 text-sm">
            <button
              type="button"
              className={`border-b-2 pb-1 ${
                tab === 'scan' ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500'
              }`}
              onClick={() => setTab('scan')}
            >
              Scan QR
            </button>
            <button
              type="button"
              className={`border-b-2 pb-1 ${
                tab === 'manual' ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500'
              }`}
              onClick={() => setTab('manual')}
            >
              Enter token / ID
            </button>
          </div>

          {tab === 'scan' && (
            <div className="mt-4">
              <p className="text-xs text-slate-600">
                Use your device camera to scan the QR from the patient. This will load the current visit's prescription.
              </p>
              <div className="mt-3 h-64 overflow-hidden rounded-md border border-slate-200">
                <QrScanner delay={500} style={{ width: '100%', height: '100%' }} onError={onScanError} onScan={onScan} />
              </div>
            </div>
          )}

          {tab === 'manual' && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2 text-sm">
                <label className="block text-xs font-medium text-slate-700">QR token</label>
                <textarea
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  rows={3}
                  value={qrToken ?? ''}
                  onChange={(e) => setQrToken(e.target.value)}
                />
                <button
                  type="button"
                  disabled={!qrToken || loading}
                  onClick={() => qrToken && loadByQr(qrToken)}
                  className="inline-flex items-center rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-500 disabled:opacity-60"
                >
                  {loading ? 'Loading...' : 'Load by QR token'}
                </button>
              </div>

              <div className="space-y-2 text-sm">
                <label className="block text-xs font-medium text-slate-700">Prescription ID (RX-...)</label>
                <input
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  value={prescriptionIdInput}
                  onChange={(e) => setPrescriptionIdInput(e.target.value)}
                  placeholder="RX-..."
                />
                <button
                  type="button"
                  disabled={!prescriptionIdInput.trim() || loading}
                  onClick={loadById}
                  className="inline-flex items-center rounded-md border border-primary-600 px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50 disabled:opacity-60"
                >
                  {loading ? 'Loading...' : 'Load by ID'}
                </button>
              </div>
            </div>
          )}
        </section>

        {prescription && (
          <section className="rounded-lg bg-white p-4 shadow">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-3 text-sm md:flex-row">
              <div>
                <p className="font-semibold text-slate-800">Prescription {prescription.prescriptionId}</p>
                <p className="text-xs text-slate-600">Visit: {prescription.visitId} · Patient: {prescription.patientId}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    prescription.issued ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {prescription.issued ? 'ISSUED' : 'PENDING'}
                </span>
                {prescription.issuedAt && (
                  <span className="text-[10px] text-slate-500">
                    Issued at {new Date(prescription.issuedAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3">
              <h2 className="text-xs font-semibold text-slate-700">Medicines</h2>
              <ul className="mt-2 space-y-2 text-xs">
                {prescription.medicines?.map((m, idx) => (
                  <li key={idx} className="grid gap-2 rounded-md border border-slate-200 bg-slate-50 p-2 md:grid-cols-3">
                    <div>
                      <p className="font-medium text-slate-800">{m.name}</p>
                      {m.dosage && <p className="text-slate-700">{m.dosage}</p>}
                    </div>
                    <div>
                      {m.frequency && <p className="text-slate-700">Frequency: {m.frequency}</p>}
                      {m.duration && <p className="text-slate-700">Duration: {m.duration}</p>}
                    </div>
                    {m.notes && <p className="text-slate-600">Notes: {m.notes}</p>}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                disabled={prescription.issued || issuing}
                onClick={issue}
                className="inline-flex items-center rounded-md bg-primary-600 px-4 py-2 text-xs font-medium text-white hover:bg-primary-500 disabled:opacity-60"
              >
                {issuing ? 'Issuing...' : 'Mark as issued & close visit'}
              </button>
              {prescription.issued && (
                <p className="text-[11px] text-slate-500">
                  The visit is considered completed and the QR for this visit is expired.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
