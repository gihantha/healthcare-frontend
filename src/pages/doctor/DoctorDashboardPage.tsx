// src/pages/doctor/DoctorDashboardPage.tsx
import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { apiClient } from '@api/client';
import { useToast } from '@contexts/ToastContext';
import { normalizeQrResult } from '@utils/qr';

interface Visit {
  visitId: string;
  patientId: string;
  unit: string;
  patient?: {
    name?: string;
    gender?: string;
    dob?: string;
  };
}

interface MedicalRecord {
  _id: string;
  diagnosis: string;
  notes?: string;
  createdAt: string;
  createdBy?: {
    name?: string;
    role?: string;
  };
}

export const DoctorDashboardPage: React.FC = () => {
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [tab, setTab] = useState<'scan' | 'manual'>('scan');
  const [currentVisit, setCurrentVisit] = useState<Visit | null>(null);
  const [history, setHistory] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [prescriptions, setPrescriptions] = useState<
    { name: string; dosage: string; frequency: string; duration?: string; notes?: string }[]
  >([{ name: '', dosage: '', frequency: '' }]);
  const [saving, setSaving] = useState(false);
  const { showError, showSuccess } = useToast();

  const loadContext = async (token: string) => {
    setLoading(true);
    try {
      const [visitRes, historyRes] = await Promise.all([
        apiClient.get<Visit>('/doctor/visit/current', {
          headers: { 'x-qr-token': token }
        }),
        apiClient.get<MedicalRecord[]>('/doctor/history', {
          headers: { 'x-qr-token': token }
        })
      ]);
      setCurrentVisit(visitRes.data);
      setHistory(historyRes.data);
      setQrToken(token);
    } catch (error: any) {
      const code = error?.response?.data?.code;
      let message = error?.response?.data?.message ?? 'Failed to load visit details.';
      if (code === 'QR_EXPIRED') {
        message = 'This QR code has expired. Ask the patient to get a new visit.';
      } else if (code === 'LICENSE_EXPIRED') {
        message = 'Your medical license has expired.';
      }
      showError('QR access failed', message);
      setCurrentVisit(null);
      setHistory([]);
      setQrToken(null);
    } finally {
      setLoading(false);
    }
  };

  const onScan = (res: { text?: string } | null) => {
    const token = normalizeQrResult(res?.text);
    if (token) {
      loadContext(token);
    }
  };

  const onScanError = () => {
    // Non-fatal; user can retry.
  };

  const updatePrescriptionField = (
    index: number,
    field: keyof (typeof prescriptions)[number],
    value: string
  ) => {
    setPrescriptions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const addPrescriptionRow = () => {
    setPrescriptions((prev) => [...prev, { name: '', dosage: '', frequency: '' }]);
  };

  const submitRecord = async () => {
    if (!qrToken || !diagnosis.trim()) return;
    setSaving(true);
    try {
      const payload = {
        diagnosis,
        notes,
        prescriptions: prescriptions
          .filter((p) => p.name.trim() && p.dosage.trim())
          .map((p) => ({
            name: p.name,
            dosage: p.dosage,
            frequency: p.frequency,
            duration: p.duration,
            notes: p.notes
          }))
      };
      const res = await apiClient.post<{ prescriptionId?: string }>('/doctor/add-record', payload, {
        headers: { 'x-qr-token': qrToken }
      });
      showSuccess(
        'Medical record saved',
        res.data.prescriptionId
          ? `Prescription ID: ${res.data.prescriptionId}`
          : 'No prescription was generated.'
      );
      setDiagnosis('');
      setNotes('');
      setPrescriptions([{ name: '', dosage: '', frequency: '' }]);
      if (qrToken) {
        await loadContext(qrToken);
      }
    } catch (error: any) {
      const message = error?.response?.data?.message ?? 'Failed to save medical record.';
      showError('Save failed', message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-semibold text-slate-900">Doctor Dashboard</h1>
        <p className="text-sm text-slate-600">
          Scan the patient&apos;s QR to access this visit and record diagnosis and prescriptions.
        </p>

        <section className="rounded-lg bg-white p-4 shadow">
          <div className="flex gap-4 border-b border-slate-200 pb-2 text-sm">
            <button
              type="button"
              className={`border-b-2 pb-1 ${
                tab === 'scan'
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-slate-500'
              }`}
              onClick={() => setTab('scan')}
            >
              Scan QR
            </button>
            <button
              type="button"
              className={`border-b-2 pb-1 ${
                tab === 'manual'
                  ? 'border-primary-600 text-primary-700'
                  : 'border-transparent text-slate-500'
              }`}
              onClick={() => setTab('manual')}
            >
              Enter token manually
            </button>
          </div>

          {tab === 'scan' && (
            <div className="mt-4">
              <p className="text-xs text-slate-600">
                Use your device camera to scan the patient&apos;s QR. Make sure camera access is
                allowed.
              </p>
              <div className="mt-3 h-64 overflow-hidden rounded-md border border-slate-200">
                <QrScanner
                  delay={500}
                  style={{ width: '100%', height: '100%' }}
                  onError={onScanError}
                  onScan={onScan}
                />
              </div>
            </div>
          )}

          {tab === 'manual' && (
            <div className="mt-4 space-y-2">
              <label className="block text-sm font-medium text-slate-700">QR token</label>
              <textarea
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                rows={3}
                value={qrToken ?? ''}
                onChange={(e) => setQrToken(e.target.value)}
              />
              <button
                type="button"
                disabled={!qrToken || loading}
                onClick={() => qrToken && loadContext(qrToken)}
                className="inline-flex items-center rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-500 disabled:opacity-60"
              >
                {loading ? 'Loading visit...' : 'Load visit from token'}
              </button>
            </div>
          )}
        </section>

        {currentVisit && (
          <section className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <div className="rounded-lg bg-white p-4 shadow">
                <h2 className="text-sm font-semibold text-slate-800">Current visit</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Visit ID: <span className="font-mono">{currentVisit.visitId}</span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Patient ID: <span className="font-mono">{currentVisit.patientId}</span>
                </p>
                {currentVisit.patient && (
                  <div className="mt-2 text-sm text-slate-800">
                    <p className="font-medium">{currentVisit.patient.name}</p>
                    <p className="text-slate-700">
                      {currentVisit.patient.gender} · {currentVisit.patient.dob}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-white p-4 shadow">
                <h2 className="text-sm font-semibold text-slate-800">Medical history</h2>
                {history.length === 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    No previous medical records available for this visit context.
                  </p>
                )}
                <ul className="mt-2 space-y-2 text-xs">
                  {history.map((record) => (
                    <li
                      key={record._id}
                      className="rounded-md border border-slate-200 bg-slate-50 p-2"
                    >
                      <p className="font-medium text-slate-800">{record.diagnosis}</p>
                      {record.notes && (
                        <p className="mt-1 text-slate-700 line-clamp-2">{record.notes}</p>
                      )}
                      <p className="mt-1 text-[10px] text-slate-500">
                        {record.createdBy?.name} ({record.createdBy?.role}) ·{' '}
                        {new Date(record.createdAt).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-lg bg-white p-4 shadow">
              <h2 className="text-sm font-semibold text-slate-800">Add medical record</h2>
              <div className="mt-3 space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Diagnosis *</label>
                  <textarea
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    rows={3}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Prescriptions</label>
                  <div className="mt-1 space-y-2">
                    {prescriptions.map((p, index) => (
                      <div
                        key={index}
                        className="grid gap-2 rounded-md border border-slate-200 p-2 md:grid-cols-2"
                      >
                        <input
                          placeholder="Medicine name"
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                          value={p.name}
                          onChange={(e) => updatePrescriptionField(index, 'name', e.target.value)}
                        />
                        <input
                          placeholder="Dosage"
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                          value={p.dosage}
                          onChange={(e) =>
                            updatePrescriptionField(index, 'dosage', e.target.value)
                          }
                        />
                        <input
                          placeholder="Frequency"
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                          value={p.frequency}
                          onChange={(e) =>
                            updatePrescriptionField(index, 'frequency', e.target.value)
                          }
                        />
                        <input
                          placeholder="Duration (optional)"
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                          value={p.duration ?? ''}
                          onChange={(e) =>
                            updatePrescriptionField(index, 'duration', e.target.value)
                          }
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addPrescriptionRow}
                      className="text-xs text-primary-600 underline"
                    >
                      + Add another medicine
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Notes</label>
                  <textarea
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  disabled={!diagnosis.trim() || !qrToken || saving}
                  onClick={submitRecord}
                  className="mt-2 inline-flex items-center rounded-md bg-primary-600 px-4 py-2 text-xs font-medium text-white hover:bg-primary-500 disabled:opacity-60"
                >
                  {saving ? 'Saving record...' : 'Save record & prescription'}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

