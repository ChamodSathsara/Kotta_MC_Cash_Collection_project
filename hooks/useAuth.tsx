'use client';

import React, { useEffect, createContext, useContext, useReducer } from 'react';
import { AuthUser, LoginResponse } from '@/types';
import { getUser, setTokens, setUser, clearAuth } from '@/lib/auth';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

type AuthAction =
  | { type: 'LOGIN'; payload: { user: AuthUser } }
  | { type: 'LOGOUT' }
  | { type: 'INITIALIZE'; payload: { user: AuthUser | null } };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'INITIALIZE':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user,
        isLoading: false,
      };
    case 'LOGIN':
      return { ...state, user: action.payload.user, isAuthenticated: true };
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false };
    default:
      return state;
  }
}

interface AuthContextType extends AuthState {
  login: (data: LoginResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const user = getUser();
    dispatch({ type: 'INITIALIZE', payload: { user } });
  }, []);

  const login = (data: LoginResponse) => {
    const user: AuthUser = {
      userId: data.userId,
      fullName: data.fullName,
      username: data.username,
      email: data.email,
      role: data.role,
    };
    setTokens(data.accessToken, data.refreshToken);
    setUser(user);
    dispatch({ type: 'LOGIN', payload: { user } });
  };

  const logout = () => {
    clearAuth();
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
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
