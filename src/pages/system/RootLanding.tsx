import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const RootLanding: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if we have a token
    const token = localStorage.getItem('hospital_auth_access_token');
    
    if (token) {
      // User has token, check if it's valid by trying to load profile
      // This will be handled by AuthContext
      navigate('/login?redirected=true', { replace: true });
    } else {
      // No token, go to login
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        <p className="mt-4 text-sm text-slate-600">Loading hospital system...</p>
      </div>
    </div>
  );
};