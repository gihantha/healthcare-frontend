import React, { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { LogOut, User, Home, Shield, Stethoscope, Pill, ClipboardList } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, role, logout, useMock } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const getDashboardPath = () => {
    if (role === 'ADMIN') return '/admin';
    if (role === 'NURSE' || role === 'MODERATOR') return '/nurse';
    if (role === 'DOCTOR') return '/doctor';
    if (role === 'PHARMACIST') return '/pharmacy';
    return '/profile';
  };

  const getRoleLabel = () => {
    switch (role) {
      case 'ADMIN': return 'Administrator';
      case 'MODERATOR': return 'Moderator';
      case 'DOCTOR': return 'Doctor';
      case 'NURSE': return 'Nurse';
      case 'PHARMACIST': return 'Pharmacist';
      case 'LAB': return 'Lab Technician';
      default: return 'User';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center space-x-4">
            <Link to={getDashboardPath()} className="flex items-center space-x-2">
              <div className="rounded-md bg-primary-600 p-1.5">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-semibold text-slate-900">Hospital System</span>
            </Link>
            <div className="flex items-center gap-2">
              {role && (
                <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                  {getRoleLabel()}
                </span>
              )}
              {import.meta.env.DEV && role && (
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  useMock ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                }`}>
                  {useMock ? 'MOCK' : 'LIVE'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center space-x-1.5 rounded-md px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
                >
                  <User className="h-4 w-4" />
                  <span className="max-w-[120px] truncate">{user.name || user.nic || 'Profile'}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-1.5 rounded-md bg-primary-50 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
};