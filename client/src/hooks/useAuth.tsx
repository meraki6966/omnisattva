import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../utils/api';

interface User {
  id: string;
  email: string;
  displayName: string | null;
  currentStreak: number;
  longestStreak: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('omnisattva_token');
    if (token) {
      refreshUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const refreshUser = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser({
        id: data.id,
        email: data.email,
        displayName: data.displayName,
        currentStreak: data.currentStreak,
        longestStreak: data.longestStreak,
      });
    } catch {
      localStorage.removeItem('omnisattva_token');
      setUser(null);
    }
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('omnisattva_token', data.token);
    setUser(data.user);
  };

  const register = async (email: string, password: string, displayName?: string) => {
    const { data } = await api.post('/auth/register', { email, password, displayName });
    localStorage.setItem('omnisattva_token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('omnisattva_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
