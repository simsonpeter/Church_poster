'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { nanoid } from 'nanoid';
import { createClient } from '@/lib/supabase/client';
import { demoStore, isDemoMode } from '@/lib/utils/demo-store';
import type { Language, Profile } from '@/types';

interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  isDemo: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInDemo: (role?: 'user' | 'admin') => void;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function makeDemoProfile(email: string, fullName: string, role: 'user' | 'admin' = 'user'): Profile {
  const now = new Date().toISOString();
  return {
    id: nanoid(12),
    email,
    full_name: fullName,
    avatar_url: null,
    role,
    preferred_language: 'en' as Language,
    created_at: now,
    updated_at: now,
  };
}

const emptySubscribe = () => () => {};

function useDemoSessionUser() {
  return useSyncExternalStore(
    emptySubscribe,
    () => demoStore.getSession()?.user ?? null,
    () => null,
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const demo = isDemoMode();
  const demoUser = useDemoSessionUser();
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(!demo);
  const [demoVersion, setDemoVersion] = useState(0);

  // Re-read demo session when version bumps after sign-in/out
  const effectiveUser = demo ? (demoVersion >= 0 ? demoStore.getSession()?.user ?? demoUser : demoUser) : user;

  useEffect(() => {
    if (demo) return;

    const supabase = createClient();
    if (!supabase) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user;
      if (!sessionUser) {
        setLoading(false);
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionUser.id)
        .single();
      if (!mounted) return;
      setUser(
        (profile as Profile) ??
          makeDemoProfile(sessionUser.email ?? 'user@example.com', 'Church User'),
      );
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setUser(null);
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      setUser(
        (profile as Profile) ??
          makeDemoProfile(session.user.email ?? 'user@example.com', 'Church User'),
      );
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [demo]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (demo) {
        const existing = demoStore.getProfile();
        const profile =
          existing && existing.email === email
            ? existing
            : makeDemoProfile(email, email.split('@')[0] ?? 'User');
        demoStore.setSession(profile);
        setDemoVersion((v) => v + 1);
        return {};
      }

      const supabase = createClient();
      if (!supabase) return { error: 'Supabase is not configured' };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? { error: error.message } : {};
    },
    [demo],
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (demo) {
        const profile = makeDemoProfile(email, fullName);
        demoStore.setSession(profile);
        setDemoVersion((v) => v + 1);
        return {};
      }

      const supabase = createClient();
      if (!supabase) return { error: 'Supabase is not configured' };
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      return error ? { error: error.message } : {};
    },
    [demo],
  );

  const signInWithGoogle = useCallback(async () => {
    if (demo) {
      const profile = makeDemoProfile('google.user@church.org', 'Google User');
      demoStore.setSession(profile);
      setDemoVersion((v) => v + 1);
      return {};
    }

    const supabase = createClient();
    if (!supabase) return { error: 'Supabase is not configured' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    return error ? { error: error.message } : {};
  }, [demo]);

  const signInDemo = useCallback((role: 'user' | 'admin' = 'user') => {
    const profile = makeDemoProfile(
      role === 'admin' ? 'admin@church.org' : 'demo@church.org',
      role === 'admin' ? 'Demo Admin' : 'Demo User',
      role,
    );
    demoStore.setSession(profile);
    setDemoVersion((v) => v + 1);
  }, []);

  const signOut = useCallback(async () => {
    if (demo) {
      demoStore.setSession(null);
      setDemoVersion((v) => v + 1);
      return;
    }
    const supabase = createClient();
    await supabase?.auth.signOut();
    setUser(null);
  }, [demo]);

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      const current = demo ? demoStore.getSession()?.user : user;
      if (!current) return;
      const updated = { ...current, ...patch, updated_at: new Date().toISOString() };
      if (demo) {
        demoStore.upsertProfile(updated);
        setDemoVersion((v) => v + 1);
        return;
      }
      const supabase = createClient();
      await supabase?.from('profiles').update(patch).eq('id', current.id);
      setUser(updated);
    },
    [demo, user],
  );

  const value = useMemo(
    () => ({
      user: effectiveUser,
      loading: demo ? false : loading,
      isDemo: demo,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInDemo,
      signOut,
      updateProfile,
    }),
    [
      effectiveUser,
      loading,
      demo,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInDemo,
      signOut,
      updateProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
