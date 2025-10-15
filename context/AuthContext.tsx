import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { api } from '../lib/api';
import { AUTH_CONFIG } from '../config/auth.config';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
    
    // Listen for storage events (when token is set in another tab/window)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token' || e.key === 'tokenExpiry') {
        checkAuth();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Also check auth when router changes (for OAuth callbacks)
  useEffect(() => {
    const handleRouteChange = () => {
      const token = localStorage.getItem('token');
      if (token && !user) {
        checkAuth();
      }
    };
    
    router.events?.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events?.off('routeChangeComplete', handleRouteChange);
    };
  }, [user, router.events]);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      const tokenExpiry = localStorage.getItem('tokenExpiry');
      
      if (token && tokenExpiry) {
        // Check if token has expired
        const expiryTime = parseInt(tokenExpiry, 10);
        const currentTime = Date.now();
        
        if (currentTime > expiryTime) {
          // Token expired - force logout
          console.log('Session expired. Please login again.');
          localStorage.removeItem('token');
          localStorage.removeItem('tokenExpiry');
          setUser(null);
          setLoading(false);
          return;
        }
        
        // Token is valid, verify with backend
        const userData = await api.getProfile();
        setUser(userData);
      } else {
        // No token or expiry found
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('tokenExpiry');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.login({ email, password });
      
      // Store token with expiration (configurable timeout)
      const expiryTime = Date.now() + AUTH_CONFIG.SESSION_TIMEOUT;
      localStorage.setItem('token', response.token);
      localStorage.setItem('tokenExpiry', expiryTime.toString());
      
      setUser(response.user);
      
      // Redirect based on role
      redirectToDashboard(response.user.role);
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData: any) => {
    try {
      const response = await api.register(userData);
      
      // Store token with expiration (configurable timeout)
      const expiryTime = Date.now() + AUTH_CONFIG.SESSION_TIMEOUT;
      localStorage.setItem('token', response.token);
      localStorage.setItem('tokenExpiry', expiryTime.toString());
      
      setUser(response.user);
      
      // Redirect based on role
      redirectToDashboard(response.user.role);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tokenExpiry');
    setUser(null);
    router.push('/');
  };

  const redirectToDashboard = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        router.push('/admin/dashboard');
        break;
      case 'CAREER_ADVISOR':
        router.push('/advisor/dashboard');
        break;
      case 'COMPANY_ADMIN':
        router.push('/company/dashboard');
        break;
      case 'HR':
        router.push('/hr/dashboard');
        break;
      case 'CANDIDATE':
        router.push('/candidate/dashboard');
        break;
      default:
        router.push('/');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
