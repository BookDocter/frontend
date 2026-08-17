import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

export interface Slot {
  slotId: string;
  date: string;
  time: string;
  isBooked: boolean; // mapped as isBooked
  booked?: boolean;
}

export interface DoctorProfile {
  id: string;
  userId: string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  availableSlots: Slot[];
  clinicAddress: string;
  bio: string;
  photoUrl: string;
  isApproved: boolean;
  rating: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  phone: string;
  profile?: DoctorProfile | null;
  createdAt: string;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (userData: any) => Promise<any>;
  logout: () => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
  toasts: Toast[];
  updateUserProfile: (profileData: any) => Promise<any>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const fallbackAuthContext: AuthContextType = {
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  loading: false,
  login: async () => {
    console.warn('AuthProvider is missing. Wrap the app in <AuthProvider>.');
    return null;
  },
  register: async () => {
    console.warn('AuthProvider is missing. Wrap the app in <AuthProvider>.');
    return null;
  },
  logout: () => {
    console.warn('AuthProvider is missing. Wrap the app in <AuthProvider>.');
  },
  showToast: () => {},
  toasts: [],
  updateUserProfile: async () => {
    console.warn('AuthProvider is missing. Wrap the app in <AuthProvider>.');
    return null;
  },
  setUser: () => undefined,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const fetchCurrentUser = async () => {
    try {
      const res = await API.get('/api/auth/me');
      setUser(res.data);
    } catch (err) {
      console.error('Failed to retrieve user details:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    try {
      const res = await API.post('/api/auth/login', { email, password });
      const { token: receivedToken, role } = res.data;
      localStorage.setItem('token', receivedToken);
      localStorage.setItem('role', role);
      setToken(receivedToken);
      showToast('Logged in successfully!');
      return res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please check credentials.';
      showToast(msg, 'error');
      throw err;
    }
  };

  const register = async (userData: any) => {
    try {
      const res = await API.post('/api/auth/register', userData);
      showToast('Registration successful! Please sign in.');
      return res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      showToast(msg, 'error');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setUser(null);
    showToast('Logged out successfully.');
  };

  const updateUserProfile = async (profileData: any) => {
    try {
      const res = await API.put('/api/doctor/profile', profileData);
      setUser((prev) => prev ? { ...prev, profile: res.data } : null);
      showToast('Profile updated successfully!');
      return res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update profile.';
      showToast(msg, 'error');
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, showToast, toasts, updateUserProfile, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    console.warn('useAuth called outside AuthProvider. Returning fallback auth state.');
    return fallbackAuthContext;
  }

  return context;
};

export default AuthContext;
