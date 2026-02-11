// src/pages/admin/AdminUserCreateForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiClient } from '@api/client';
import { useToast } from '@contexts/ToastContext';

const schema = z.object({
  nic: z.string().min(5, 'NIC is required'),
  name: z.string().min(3, 'Name is required'),
  contact: z.string().optional(),
  role: z.enum(['ADMIN', 'MODERATOR', 'DOCTOR', 'NURSE', 'PHARMACIST', 'LAB']),
  licenseExpiry: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

type FormValues = z.infer<typeof schema>;

export const AdminUserCreateForm: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      role: 'NURSE'
    }
  });

  const role = watch('role');

  const onSubmit = async (values: FormValues) => {
    try {
      await apiClient.post('/auth/create-user', values);
      showSuccess('User created', `${values.name} has been created successfully.`);
      reset({ role: values.role });
    } catch (error: any) {
      const code = error?.response?.data?.code;
      let message = error?.response?.data?.message ?? 'Failed to create user.';
      if (code === 'NIC_EXISTS') {
        message = 'A user with this NIC already exists.';
      } else if (code === 'FORBIDDEN') {
        message = 'Only administrators can create users.';
      }
      showError('Create failed', message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 text-sm md:grid-cols-2">
      <div>
        <label className="block text-xs font-medium text-slate-700">NIC</label>
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          {...register('nic')}
        />
        {errors.nic && <p className="mt-1 text-[11px] text-red-600">{errors.nic.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Full name</label>
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          {...register('name')}
        />
        {errors.name && <p className="mt-1 text-[11px] text-red-600">{errors.name.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Contact</label>
        <input
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          {...register('contact')}
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Role</label>
        <select
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          {...register('role')}
        >
          <option value="ADMIN">Admin</option>
          <option value="MODERATOR">Moderator</option>
          <option value="DOCTOR">Doctor</option>
          <option value="NURSE">Nurse</option>
          <option value="PHARMACIST">Pharmacist</option>
          <option value="LAB">Lab</option>
        </select>
      </div>
      {(role === 'DOCTOR' || role === 'NURSE') && (
        <div>
          <label className="block text-xs font-medium text-slate-700">
            License expiry (ISO date-time)
          </label>
          <input
            type="datetime-local"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            {...register('licenseExpiry')}
          />
          {errors.licenseExpiry && (
            <p className="mt-1 text-[11px] text-red-600">{errors.licenseExpiry.message}</p>
          )}
        </div>
      )}
      <div>
        <label className="block text-xs font-medium text-slate-700">Password</label>
        <input
          type="password"
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          {...register('password')}
        />
        {errors.password && (
          <p className="mt-1 text-[11px] text-red-600">{errors.password.message}</p>
        )}
      </div>
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex items-center rounded-md bg-primary-600 px-4 py-2 text-xs font-medium text-white hover:bg-primary-500 disabled:opacity-60"
        >
          {isSubmitting ? 'Creating user...' : 'Create user'}
        </button>
      </div>
    </form>
  );
};

