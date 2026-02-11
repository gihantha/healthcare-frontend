//src/routes.tsx
import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LoginPage } from '@pages/auth/LoginPage';
import { FirstTimeSetupPage } from '@pages/auth/FirstTimeSetupPage';
import { NurseDashboardPage } from '@pages/nurse/NurseDashboardPage';
import { DoctorDashboardPage } from '@pages/doctor/DoctorDashboardPage';
import { PharmacyDashboardPage } from '@pages/pharmacy/PharmacyDashboardPage';
import { AdminDashboardPage } from '@pages/admin/AdminDashboardPage';
import { AuditLogsPage } from '@pages/admin/AuditLogsPage';
import { ProfilePage } from '@pages/profile/ProfilePage';
import { ForbiddenPage } from '@pages/system/ForbiddenPage';
import { NotFoundPage } from '@pages/system/NotFoundPage';
import { RootLanding } from '@pages/system/RootLanding';
import { Layout } from '@components/Layout';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootLanding />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/setup" element={<FirstTimeSetupPage />} />

      {/* Wrap protected routes with Layout */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={
          <Layout>
            <ProfilePage />
          </Layout>
        } />
      </Route>

      <Route element={<ProtectedRoute roles={['NURSE', 'MODERATOR']} />}>
        <Route path="/nurse" element={
          <Layout>
            <NurseDashboardPage />
          </Layout>
        } />
      </Route>

      <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
        <Route path="/doctor" element={
          <Layout>
            <DoctorDashboardPage />
          </Layout>
        } />
      </Route>

      <Route element={<ProtectedRoute roles={['PHARMACIST']} />}>
        <Route path="/pharmacy" element={
          <Layout>
            <PharmacyDashboardPage />
          </Layout>
        } />
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/admin" element={
          <Layout>
            <AdminDashboardPage />
          </Layout>
        } />
        <Route path="/admin/audit-logs" element={
          <Layout>
            <AuditLogsPage />
          </Layout>
        } />
      </Route>

      <Route path="/dashboard" element={<Navigate to="/" replace />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
