import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface LoginResult {
  success: boolean;
  errorType: 'credentials' | 'confirmation' | 'unknown' | null;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  signUp: (email: string, password: string, name: string) => Promise<{ error: AuthError | null }>;
  logout: () => Promise<void>;
  loginAsDemo: () => void;
  isAuthenticated: boolean;
  isDemoUser: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isDemoUser, setIsDemoUser] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoUser) {
        setLoading(false);
        return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isDemoUser]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Login error:', error);
      if (error.message.includes('Email not confirmed')) {
        return { success: false, errorType: 'confirmation' };
      }
      return { success: false, errorType: 'credentials' };
    }
      
    if (!data.session) {
        return { success: false, errorType: 'unknown' };
    }

    return { success: true, errorType: null };
  };

  const signUp = async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: `${window.location.origin}/app/dashboard`,
      },
    });
    return { error };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/app/dashboard`,
      },
    });

    if (error) {
      console.error('Google Sign-In Error:', error.message);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    return { error };
  };

  const loginAsDemo = () => {
    const mockUser = {
      id: 'demo-user-id',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: { name: 'Demo Admin', role: 'admin' },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
      email: 'admin@university.edu',
    } as unknown as User;
    setUser(mockUser);
    setIsDemoUser(true);
    setLoading(false);
  };

  const logout = async () => {
    if (!isDemoUser) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsDemoUser(false);
  };

  const value = {
    user,
    login,
    logout,
    loginAsDemo,
    isAuthenticated: !!user,
    isDemoUser,
    loading,
    signInWithGoogle,
    resetPassword,
    signUp,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
