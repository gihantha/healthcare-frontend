import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { Lock, User, Smartphone } from 'lucide-react';

const loginSchema = z.object({
  nic: z.string().min(5, 'NIC is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// Mock credentials for development
const MOCK_CREDENTIALS = [
  { nic: 'admin123', password: 'password123', role: 'ADMIN', name: 'System Admin' },
  { nic: 'nurse456', password: 'password123', role: 'NURSE', name: 'Test Nurse' },
  { nic: 'doctor789', password: 'password123', role: 'DOCTOR', name: 'Test Doctor' },
  { nic: 'pharma012', password: 'password123', role: 'PHARMACIST', name: 'Test Pharmacist' },
];

export const LoginPage: React.FC = () => {
  const { login, useMock, setUseMock } = useAuth();
  const { showError, showSuccess, showInfo } = useToast();
  const [selectedMock, setSelectedMock] = useState('nurse456');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      nic: import.meta.env.DEV ? 'nurse456' : '',
      password: import.meta.env.DEV ? 'password123' : '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
  setIsLoading(true);
  try {
    await login(values.nic, values.password);
    // Show success toast here instead of in AuthContext
    showSuccess('Login successful', 'Welcome to Hospital System');
  } catch (error: any) {
    showError('Login failed', error.message || 'Invalid credentials');
  } finally {
    setIsLoading(false);
  }
};
  const handleMockSelect = (nic: string) => {
    const mock = MOCK_CREDENTIALS.find(c => c.nic === nic);
    if (mock) {
      setValue('nic', mock.nic);
      setValue('password', mock.password);
      setSelectedMock(nic);
    }
  };

  const toggleUseMock = () => {
    const newUseMockValue = !useMock;
    setUseMock(newUseMockValue);
    
    if (newUseMockValue) {
      showInfo('Switched to Mock Mode', 'Using mock data for development');
    } else {
      showInfo('Switched to Real API Mode', 'Now connecting to backend server');
    }
  };

  const testBackendConnection = async () => {
    try {
      showInfo('Testing connection', 'Checking backend...');
      const response = await fetch('http://localhost:3000/health');
      if (response.ok) {
        const data = await response.json();
        showSuccess('Backend Connected', `Database: ${data.database}`);
      } else {
        showError('Backend Issue', `HTTP ${response.status}`);
      }
    } catch (error) {
      showError('Backend Offline', 'Cannot connect to backend server');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
            <Smartphone className="h-8 w-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Government Hospital System</h1>
          <p className="mt-2 text-sm text-slate-600">Secure access for healthcare professionals</p>
        </div>

        {import.meta.env.DEV && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`h-3 w-3 rounded-full mr-2 ${useMock ? 'bg-amber-500' : 'bg-green-500'}`} />
                <h3 className="text-sm font-medium text-amber-800">
                  {useMock ? 'Mock Mode' : 'Real API Mode'}
                </h3>
              </div>
              <button
                type="button"
                onClick={toggleUseMock}
                className="text-xs font-medium text-amber-700 hover:text-amber-800"
              >
                {useMock ? 'Switch to Real API' : 'Switch to Mock'}
              </button>
            </div>
            
            {useMock ? (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-amber-700">
                  Using mock credentials. Backend not required.
                </p>
                <div className="flex flex-wrap gap-2">
                  {MOCK_CREDENTIALS.map((cred) => (
                    <button
                      key={cred.nic}
                      type="button"
                      onClick={() => handleMockSelect(cred.nic)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        selectedMock === cred.nic
                          ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {cred.role}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-xs text-amber-700">
                  Using real API. Backend must be running.
                </p>
                <button
                  type="button"
                  onClick={testBackendConnection}
                  className="mt-2 text-xs text-primary-600 hover:text-primary-800 font-medium"
                >
                  Test Backend Connection
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              <div className="mb-1 flex items-center">
                <User className="mr-2 h-4 w-4" />
                National Identity Card (NIC)
              </div>
              <input
                {...register('nic')}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-4 py-3 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                placeholder="199012345678"
                disabled={isLoading}
              />
            </label>
            {errors.nic && (
              <p className="mt-1 text-sm text-red-600">{errors.nic.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              <div className="mb-1 flex items-center">
                <Lock className="mr-2 h-4 w-4" />
                Password
              </div>
              <input
                type="password"
                {...register('password')}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-4 py-3 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                placeholder="••••••••"
                disabled={isLoading}
              />
            </label>
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="flex w-full items-center justify-center rounded-lg bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                {useMock ? 'Mock Signing in...' : 'Signing in...'}
              </>
            ) : (
              useMock ? 'Mock Sign in' : 'Sign in to Dashboard'
            )}
          </button>

          {import.meta.env.DEV && !useMock && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs text-slate-600">
                <span className="font-medium">Note:</span> Using real API at{' '}
                <code className="rounded bg-slate-200 px-1">http://localhost:3000</code>
                <br />
                <span className="text-slate-500 text-[11px] mt-1 block">
                  Use admin123/password123 for testing
                </span>
              </p>
            </div>
          )}
        </form>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <p className="text-center text-xs text-slate-500">
            For security, please log out after each session
            <br />
            Government Hospital System v1.0
            <br />
            {import.meta.env.DEV && (
              <span className={`text-xs mt-1 inline-block px-2 py-0.5 rounded-full ${
                useMock ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
              }`}>
                {useMock ? 'Mock Mode' : 'Real API Mode'}
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};