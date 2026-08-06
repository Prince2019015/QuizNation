import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { User } from '@/types';
import { supabase, type ProfileRow } from '@/lib/supabaseClient';
import { loadProgress, saveProgress, refreshDaily } from '@/lib/storage';

interface AuthContextValue {
  user: User | null;
  users: User[];
  loading: boolean;
  isAdmin: boolean;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updater: (u: User) => User) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/** Combine a Supabase profile row + this device's local progress into the app's User shape. */
function buildUser(profile: ProfileRow): User {
  const raw = loadProgress(profile.id);
  const progress = refreshDaily(raw);
  if (progress !== raw) saveProgress(profile.id, progress);
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    coins: profile.quiz_coins,
    createdAt: profile.created_at,
    progress,
  };
}

async function fetchProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  return data as ProfileRow;
}

async function checkIsAdmin(userId: string): Promise<boolean> {
  const { data } = await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle();
  return !!data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Fetch every profile (for the coin leaderboard). Quiz-accuracy leaderboard
  // still relies on local progress, same as before, so only entries with
  // locally-cached progress will show meaningful accuracy numbers.
  const refreshLeaderboard = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('quiz_coins', { ascending: false });
    if (error || !data) return;
    setUsers((data as ProfileRow[]).map(buildUser));
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        if (active && profile) setUser(buildUser(profile));
        if (active) setIsAdmin(await checkIsAdmin(session.user.id));
      }
      if (active) setLoading(false);
      refreshLeaderboard();
    }
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setUser(null);
        setIsAdmin(false);
        return;
      }
      const profile = await fetchProfile(session.user.id);
      if (profile) setUser(buildUser(profile));
      setIsAdmin(await checkIsAdmin(session.user.id));
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim()) return { ok: false, error: 'Please enter your name.' };
    if (!cleanEmail || !cleanEmail.includes('@')) return { ok: false, error: 'Please enter a valid email.' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { name: name.trim() } },
    });

    if (error) {
      const msg = /already registered|already exists/i.test(error.message)
        ? 'An account with this email already exists.'
        : error.message;
      return { ok: false, error: msg };
    }
    if (!data.user) return { ok: false, error: 'Registration failed.' };

    // The profiles row is created automatically by a DB trigger (see supabase-setup.sql).
    if (!data.session) {
      // Email confirmation is enabled on this Supabase project.
      return { ok: false, error: 'Account created! Please check your email to confirm, then sign in.' };
    }

    const profile = await fetchProfile(data.user.id);
    if (!profile) return { ok: false, error: 'Account created, but profile could not be loaded. Try logging in.' };

    setUser(buildUser(profile));
    setIsAdmin(await checkIsAdmin(data.user.id));
    refreshLeaderboard();
    return { ok: true };
  }, [refreshLeaderboard]);

  const login = useCallback(async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.user) return { ok: false, error: 'Invalid email or password.' };

    const profile = await fetchProfile(data.user.id);
    if (!profile) return { ok: false, error: 'Could not load your profile. Please try again.' };

    setUser(buildUser(profile));
    setIsAdmin(await checkIsAdmin(data.user.id));
    refreshLeaderboard();
    return { ok: true };
  }, [refreshLeaderboard]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  }, []);

  const updateUser = useCallback((updater: (u: User) => User) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = updater(prev);

      // Progress (videos/quizzes/streaks) stays local, exactly like before.
      saveProgress(updated.id, updated.progress);

      // Coins are the only field that lives in Supabase.
      if (updated.coins !== prev.coins) {
        supabase
          .from('profiles')
          .update({ quiz_coins: updated.coins })
          .eq('id', updated.id)
          .then(({ error }) => {
            if (error) {
              // eslint-disable-next-line no-console
              console.error('Failed to sync QuizCoins to Supabase:', error.message);
            }
          });
        setUsers((us) => us.map((u) => (u.id === updated.id ? { ...u, coins: updated.coins } : u)));
      }

      return updated;
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id;
    if (!uid) return;
    const profile = await fetchProfile(uid);
    if (profile) {
      setUser((prev) => (prev ? { ...prev, coins: profile.quiz_coins, name: profile.name } : prev));
      setUsers((us) => us.map((u) => (u.id === profile.id ? { ...u, coins: profile.quiz_coins } : u)));
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, users, loading, isAdmin, register, login, logout, updateUser, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
