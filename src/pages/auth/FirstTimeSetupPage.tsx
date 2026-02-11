// src/pages/auth/FirstTimeSetupPage.tsx
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@api/client';
import { useToast } from '@contexts/ToastContext';

const setupSchema = z.object({
  nic: z.string().min(5, 'NIC is required'),
  name: z.string().min(3, 'Name is required'),
  contact: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

type SetupFormValues = z.infer<typeof setupSchema>;

interface SetupCheckResponse {
  isFirstTimeSetup: boolean;
}

export const FirstTimeSetupPage: React.FC = () => {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const { showError, showSuccess } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SetupFormValues>({
    resolver: zodResolver(setupSchema)
  });

  useEffect(() => {
    const check = async () => {
      try {
        const res = await apiClient.get<SetupCheckResponse>('/setup/check');
        setAllowed(res.data.isFirstTimeSetup);
        if (!res.data.isFirstTimeSetup) {
          navigate('/login', { replace: true });
        }
      } catch {
        showError('Failed to check setup status', 'Please verify API configuration.');
      } finally {
        setLoading(false);
      }
    };
    check();
  }, [navigate, showError]);

  const onSubmit = async (values: SetupFormValues) => {
    try {
      await apiClient.post('/auth/create-user', {
        nic: values.nic,
        name: values.name,
        contact: values.contact,
        role: 'ADMIN',
        password: values.password
      });
      showSuccess('Administrator created', 'You can now log in.');
      navigate('/login', { replace: true });
    } catch (error: any) {
      const message =
        error?.response?.data?.message ??
        (error?.response?.data?.code === 'NIC_EXISTS'
          ? 'An account with this NIC already exists.'
          : 'Failed to create administrator account.');
      showError('Setup failed', message);
    }
  };

  if (loading || allowed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="space-y-2 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          <p className="text-sm text-slate-600">Checking system setup...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow">
        <h1 className="text-xl font-semibold text-slate-900">First-time Setup</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create the initial administrator account for the government hospital system.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">NIC</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              {...register('nic')}
            />
            {errors.nic && <p className="mt-1 text-xs text-red-600">{errors.nic.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Full name</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Contact (optional)</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              {...register('contact')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              {...register('password')}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-60"
          >
            {isSubmitting ? 'Creating administrator...' : 'Create administrator'}
          </button>
        </form>
      </div>
    </div>
  );
};

