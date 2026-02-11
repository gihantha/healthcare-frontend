// src/pages/admin/AdminDashboardPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { AdminUserCreateForm } from './AdminUserCreateForm';

export const AdminDashboardPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-600">
              Manage users and review system audit logs.
            </p>
          </div>
          <Link
            to="/admin/audit-logs"
            className="rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-500"
          >
            View audit logs
          </Link>
        </div>

        <section className="rounded-lg bg-white p-4 shadow">
          <h2 className="text-sm font-semibold text-slate-800">Create user</h2>
          <p className="mt-1 text-xs text-slate-600">
            Create nurses, moderators, doctors, pharmacists, and other admins.
          </p>
          <div className="mt-4">
            <AdminUserCreateForm />
          </div>
        </section>
      </div>
    </div>
  );
};

