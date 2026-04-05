import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { logAuditEvent } from '@/lib/auditClient';
import { AUDIT_EVENT_TYPES } from '@/lib/auditLog';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]                       = useState(null);
  const [session, setSession]                 = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth]     = useState(true);

  const handleSession = (session) => {
    setSession(session);
    if (session?.user) {
      setUser(session.user);
      setIsAuthenticated(true);
    } else {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleSession(session);
      setIsLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        handleSession(session);
        setIsLoadingAuth(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) throw error;

    // CRITICAL: if email confirmation is enabled in Supabase and the user
    // hasn't confirmed yet, data.session will be null even with no error.
    if (!data.session) {
      throw new Error(
        'Confirme seu e-mail antes de entrar. ' +
        'Verifique sua caixa de entrada e clique no link de confirmação.'
      );
    }

    handleSession(data.session);

    logAuditEvent({
      eventType: AUDIT_EVENT_TYPES.AUTH_LOGIN,
      accessToken: data.session.access_token,
      metadata: {
        provider: 'password',
        source: 'AuthContext.signIn',
      },
    }).catch((auditError) => {
      console.warn('[audit] Falha ao registrar login bem-sucedido.', auditError);
    });

    return data;
  };

  const signUp = async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) throw error;
    return data;
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setIsAuthenticated(false);
    window.location.href = '/login';
  };

  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      userEmail: user?.email ?? null,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings: false,
      authError: null,
      signIn,
      signUp,
      signInWithGoogle,
      logout,
      navigateToLogin: () => { window.location.href = '/login'; },
      resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
