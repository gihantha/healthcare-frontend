// src/pages/auth/LoginPage.test.tsx
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginPage } from './LoginPage';

// Mock hooks to avoid needing full providers and real network
const mockLogin = vi.fn().mockRejectedValue(
  Object.assign(new Error('Network error'), {
    response: { data: { message: 'Login failed (test)' } }
  })
);
const showError = vi.fn();

vi.mock('@contexts/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin })
}));

vi.mock('@contexts/ToastContext', () => ({
  useToast: () => ({ showError, showSuccess: vi.fn(), showInfo: vi.fn() })
}));

describe('LoginPage', () => {
  it('renders without crashing', () => {
    render(<LoginPage />);
    expect(screen.getByText(/Government Hospital System/i)).toBeInTheDocument();
  });

  it('handles failed login gracefully and shows toast', async () => {
    const { container } = render(<LoginPage />);

    const nicInput = container.querySelector('input[name="nic"]') as HTMLInputElement;
    const passwordInput = container.querySelector('input[name="password"]') as HTMLInputElement;

    expect(nicInput).toBeTruthy();
    expect(passwordInput).toBeTruthy();

    fireEvent.change(nicInput, { target: { value: '12345' } });
    fireEvent.change(passwordInput, { target: { value: 'pwd' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalled();
      expect(showError).toHaveBeenCalledWith('Login failed', 'Login failed (test)');
    });
  });
});


