import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, accessTokenKey, refreshTokenKey, roleKey } from '@api/client';

type Role = 'ADMIN' | 'MODERATOR' | 'DOCTOR' | 'NURSE' | 'PHARMACIST' | 'LAB' | null;

interface AuthContextValue {
  user: any;
  role: Role;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  useMock: boolean;
  setUseMock: (value: boolean) => void;
  login: (nic: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (roles: string[] | string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Mock credentials for development
const MOCK_CREDENTIALS: {
  nic: string;
  password: string;
  role: Exclude<Role, null>;
  name: string;
}[] = [
  { nic: '991001730V', password: '991001730V', role: 'DOCTOR', name: 'Nadun' },
  { nic: 'admin123', password: 'password123', role: 'ADMIN', name: 'System Admin' },
  { nic: 'nurse456', password: 'password123', role: 'NURSE', name: 'Test Nurse' },
  { nic: 'doctor789', password: 'password123', role: 'DOCTOR', name: 'Test Doctor' },
  { nic: 'pharma012', password: 'password123', role: 'PHARMACIST', name: 'Test Pharmacist' },
];


export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<Role>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [useMock, setUseMockState] = useState(() => {
    // Check localStorage first, then default based on environment
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('useMockAPI');
      if (saved !== null) return saved === 'true';
    }
    return import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API !== 'false';
  });
  const navigate = useNavigate();

  // Function to update useMock state
  const setUseMock = (value: boolean) => {
    setUseMockState(value);
    localStorage.setItem('useMockAPI', value.toString());
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem(accessTokenKey);
const storedRoleRaw = localStorage.getItem(roleKey);

const validRoles: Exclude<Role, null>[] = [
  'ADMIN',
  'MODERATOR',
  'DOCTOR',
  'NURSE',
  'PHARMACIST',
  'LAB',
];

const storedRole: Role =
  storedRoleRaw && validRoles.includes(storedRoleRaw as any)
    ? (storedRoleRaw as Role)
    : null;
      
      if (token && storedRole) {
        // We have tokens, validate them
        try {
          // Set basic user info first
          setUser({ role: storedRole });
          setRole(storedRole);
          
          // Try to fetch full profile
          const response = await apiClient.get('/user/profile');
          // Check if profile response has the nested structure
          if (response.data && response.data.data) {
            setUser(response.data.data);
          } else {
            setUser(response.data);
          }
        } catch (error) {
          console.log('Token validation failed, clearing tokens');
          logout();
        }
      }
      
      setIsBootstrapping(false);
    };
    
    initializeAuth();
  }, []);

  const login = async (nic: string, password: string) => {
    console.log(`🔐 Login attempt: ${nic}, useMock: ${useMock}`);
    
    if (useMock) {
      console.log('🔧 Using mock login');
      const mockCred = MOCK_CREDENTIALS.find(c => c.nic === nic && c.password === password);
      
      if (!mockCred) {
        throw new Error('Invalid NIC or password');
      }
      
      // Mock tokens
      localStorage.setItem(accessTokenKey, 'mock-access-token-' + Date.now());
      localStorage.setItem(refreshTokenKey, 'mock-refresh-token-' + Date.now());
      localStorage.setItem(roleKey, mockCred.role);
      
      setRole(mockCred.role);
      setUser({ 
        nic: mockCred.nic, 
        name: mockCred.name, 
        role: mockCred.role 
      });
      
      // Navigate based on role
      if (mockCred.role === 'ADMIN') navigate('/admin');
      else if (mockCred.role === 'NURSE' || mockCred.role === 'MODERATOR') navigate('/nurse');
      else if (mockCred.role === 'DOCTOR') navigate('/doctor');
      else if (mockCred.role === 'PHARMACIST') navigate('/pharmacy');
      else navigate('/profile');
      
      return;
    }
    
    // Real API login
    console.log('🌐 Using real API login');
    try {
      // Make the API call
      const response = await apiClient.post('/auth/login', { 
        nic: nic.trim(), 
        password 
      });
      
      console.log('✅ Login response received:', response.data);
      
      // Check if response has the expected structure
      if (!response.data || !response.data.success) {
        console.error('❌ Invalid response structure:', response.data);
        throw new Error(response.data?.message || 'Invalid response from server');
      }
      
      // Extract tokens from the nested data object
      const { accessToken, refreshToken, role: userRole, name } = response.data.data;
      
      if (!accessToken || !userRole) {
        console.error('❌ Missing required fields in response.data:', response.data.data);
        throw new Error('Invalid response from server');
      }
      
      console.log('✅ Extracted tokens:', { accessToken: !!accessToken, userRole, name });
      
      // Store tokens
      localStorage.setItem(accessTokenKey, accessToken);
      if (refreshToken) {
        localStorage.setItem(refreshTokenKey, refreshToken);
      }
      localStorage.setItem(roleKey, userRole);
      
      // Fetch user profile for complete data
      try {
        // Update apiClient headers with new token
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        const profileResponse = await apiClient.get('/user/profile');
        console.log('✅ Profile fetched:', profileResponse.data);
        
        // Handle nested data structure
        if (profileResponse.data && profileResponse.data.data) {
          setUser(profileResponse.data.data);
        } else {
          setUser(profileResponse.data);
        }
      } catch (profileError) {
        console.log('⚠️ Profile fetch failed, using basic info:', profileError);
        setUser({ nic, name: name || nic, role: userRole });
      }
      
setRole(userRole as Role);
      // Navigate based on role - DON'T call showSuccess here, let LoginPage handle it
      setTimeout(() => {
        if (userRole === 'ADMIN') {
          navigate('/admin', { replace: true });
        } else if (userRole === 'NURSE' || userRole === 'MODERATOR') {
          navigate('/nurse', { replace: true });
        } else if (userRole === 'DOCTOR') {
          navigate('/doctor', { replace: true });
        } else if (userRole === 'PHARMACIST') {
          navigate('/pharmacy', { replace: true });
        } else {
          navigate('/profile', { replace: true });
        }
      }, 100);
      
      // Return success - LoginPage will show success toast
      return;
      
    } catch (error: any) {
      console.error('❌ Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // Clear any existing tokens
      localStorage.removeItem(accessTokenKey);
      localStorage.removeItem(refreshTokenKey);
      localStorage.removeItem(roleKey);
      setUser(null);
      setRole(null);
      
      // Provide user-friendly error messages
      if (error.response?.data?.code === 'INVALID_CREDENTIALS') {
        throw new Error('Invalid NIC or password');
      } else if (error.response?.data?.code === 'LICENSE_EXPIRED') {
        throw new Error('Your medical license has expired');
      } else if (error.code === 'ERR_NETWORK') {
        throw new Error('Cannot connect to server. Please check if backend is running.');
      } else if (error.response?.status === 500) {
        throw new Error('Server error. Please try again.');
      } else {
        throw new Error(error.response?.data?.message || error.message || 'Login failed');
      }
    }
  };

  const logout = () => {
    console.log('👋 Logging out');
    localStorage.removeItem(accessTokenKey);
    localStorage.removeItem(refreshTokenKey);
    localStorage.removeItem(roleKey);
    setUser(null);
    setRole(null);
    navigate('/login', { replace: true });
  };

  const hasRole = (roles: string[] | string) => {
    if (!role) return false;
    const list = Array.isArray(roles) ? roles : [roles];
    return list.includes(role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!role,
        isBootstrapping,
        useMock,
        setUseMock,
        login,
        logout,
        hasRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};