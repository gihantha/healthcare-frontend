// src/pages/admin/AuditLogsPage.tsx
import React, { useEffect, useState } from 'react';
import { apiClient } from '@api/client';
import { useToast } from '@contexts/ToastContext';

interface AuditLog {
  userId?: string;
  role?: string;
  action: string;
  visitId?: string;
  timestamp: string;
  ip?: string;
}

interface AuditLogResponse {
  logs: AuditLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const AuditLogsPage: React.FC = () => {
  const { showError } = useToast();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [roleFilter, setRoleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<AuditLogResponse>('/audit/logs', {
        params: {
          page,
          limit,
          role: roleFilter || undefined,
          action: actionFilter || undefined
        }
      });
      setLogs(res.data.logs);
      setTotalPages(res.data.pagination.pages || 1);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ?? 'Failed to load audit logs. You might not be an admin.';
      showError('Unable to load logs', message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, roleFilter, actionFilter]);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <h1 className="text-2xl font-semibold text-slate-900">Audit logs</h1>
        <p className="text-xs text-slate-600">
          Only administrators can view audit logs. Backend currently has known issues with some
          events not being recorded, but all available logs are shown here.
        </p>

        <section className="rounded-lg bg-white p-4 shadow">
          <div className="flex flex-wrap gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-medium text-slate-700">Role</label>
              <input
                className="mt-1 w-40 rounded-md border border-slate-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                placeholder="ADMIN / DOCTOR..."
                value={roleFilter}
                onChange={(e) => {
                  setPage(1);
                  setRoleFilter(e.target.value);
                }}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700">Action</label>
              <input
                className="mt-1 w-56 rounded-md border border-slate-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                placeholder="REGISTER_PATIENT, ISSUE_PRESCRIPTION..."
                value={actionFilter}
                onChange={(e) => {
                  setPage(1);
                  setActionFilter(e.target.value);
                }}
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-left text-[11px] font-medium text-slate-700">
                  <th className="border-b border-slate-200 px-2 py-1">Time</th>
                  <th className="border-b border-slate-200 px-2 py-1">User</th>
                  <th className="border-b border-slate-200 px-2 py-1">Role</th>
                  <th className="border-b border-slate-200 px-2 py-1">Action</th>
                  <th className="border-b border-slate-200 px-2 py-1">Visit</th>
                  <th className="border-b border-slate-200 px-2 py-1">IP</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={6} className="px-2 py-4 text-center text-xs text-slate-500">
                      Loading...
                    </td>
                  </tr>
                )}
                {!loading && logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-2 py-4 text-center text-xs text-slate-500">
                      No logs found for this filter.
                    </td>
                  </tr>
                )}
                {!loading &&
                  logs.map((log, idx) => (
                    <tr key={idx} className="border-b border-slate-100">
                      <td className="px-2 py-1">
                        {new Date(log.timestamp).toLocaleString() || '-'}
                      </td>
                      <td className="px-2 py-1 font-mono text-[11px]">
                        {log.userId || '-'}
                      </td>
                      <td className="px-2 py-1">{log.role || '-'}</td>
                      <td className="px-2 py-1">{log.action}</td>
                      <td className="px-2 py-1 font-mono text-[11px]">
                        {log.visitId || '-'}
                      </td>
                      <td className="px-2 py-1">{log.ip || '-'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
            <div>
              Page {page} of {totalPages}
            </div>
            <div className="space-x-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-slate-300 px-2 py-1 text-[11px] disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-md border border-slate-300 px-2 py-1 text-[11px] disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

