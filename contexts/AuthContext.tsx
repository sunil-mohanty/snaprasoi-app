// contexts/AuthContext.tsx
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';

const BACKEND_URL = 'https://snaprasoi-server-production.up.railway.app';

interface User {
  phone: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string, token: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSavedAuth();
  }, []);

  const loadSavedAuth = async () => {
    try {
      const savedPhone = await SecureStore.getItemAsync('user_phone');
      const savedToken = await SecureStore.getItemAsync('auth_token');

      if (savedPhone && savedToken) {
        // Verify token is still valid
        const isValid = await verifyToken(savedToken);
        
        if (isValid) {
          setUser({ phone: savedPhone, token: savedToken });
          console.log('✅ Auto-login successful');
        } else {
          await logout();
        }
      }
    } catch (error) {
      console.error('Failed to load saved auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyToken = async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${BACKEND_URL}/auth/verify-token`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  };

  const login = async (phone: string, token: string) => {
    try {
      await SecureStore.setItemAsync('user_phone', phone);
      await SecureStore.setItemAsync('auth_token', token);
      setUser({ phone, token });
      console.log('✅ Login successful');
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('user_phone');
      await SecureStore.deleteItemAsync('auth_token');
      setUser(null);
      console.log('✅ Logout successful');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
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
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}