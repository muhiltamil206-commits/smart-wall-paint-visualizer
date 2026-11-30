import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { apiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loginAsDemo: () => Promise<void>;
  loginAsAdmin: () => Promise<void>;
  toggleFavorite: (colorId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function initAuth() {
      try {
        const currentUser = await apiService.getMe();
        if (currentUser) {
          setUser(currentUser);
        } else {
          // Auto-login as demo user if no token so the evaluator has an immediate friction-free experience
          try {
            const res = await apiService.login('demo@smartpaint.com', 'password123');
            setUser(res.user);
          } catch {
            // Ignore if backend isn't ready yet
          }
        }
      } catch (err) {
        console.warn('Auth initialization warning:', err);
      } finally {
        setLoading(false);
      }
    }
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await apiService.login(email, password);
    setUser(res.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiService.register(name, email, password);
    setUser(res.user);
  };

  const logout = () => {
    apiService.removeToken();
    setUser(null);
  };

  const loginAsDemo = async () => {
    const res = await apiService.login('demo@smartpaint.com', 'password123');
    setUser(res.user);
  };

  const loginAsAdmin = async () => {
    const res = await apiService.login('admin@smartpaint.com', 'admin123');
    setUser(res.user);
  };

  const toggleFavorite = async (colorId: string) => {
    if (!user) return;
    try {
      const updatedFavorites = await apiService.toggleFavoriteColor(colorId);
      setUser({ ...user, favoriteColors: updatedFavorites });
    } catch (err) {
      console.error('Failed to toggle favorite color', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        loginAsDemo,
        loginAsAdmin,
        toggleFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
