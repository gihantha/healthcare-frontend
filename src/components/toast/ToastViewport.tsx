// src/components/toast/ToastViewport.tsx
import { useToastContext } from '@contexts/ToastContext';
import React from 'react';

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useToastContext();

  if (!toasts.length) return null;

  return (
    <div className="fixed inset-x-0 top-4 z-50 flex flex-col items-center space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`w-full max-w-md rounded-lg border px-4 py-3 shadow-md ${
            toast.variant === 'success'
              ? 'border-green-200 bg-green-50 text-green-900'
              : toast.variant === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-slate-200 bg-slate-50 text-slate-900'
          }`}
        >
          <div className="flex items-start justify-between space-x-3">
            <div>
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && <p className="mt-1 text-xs">{toast.description}</p>}
            </div>
            <button
              type="button"
              className="text-xs text-slate-500 hover:text-slate-900"
              onClick={() => dismissToast(toast.id)}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

