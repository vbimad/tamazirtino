// ============================================================================
// Tamazirtino — Auth Context
// Customer authentication with Supabase Auth
// ============================================================================

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  ReactNode,
} from 'react';
import { supabase } from '../lib/supabase';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  created_at: string;
}

export interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

async function fetchProfile(userId: string): Promise<UserProfile | null> {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();  // استخدام maybeSingle بدلاً من single لتجنب خطأ 406

    if (error) {
      // Table might not exist — graceful fallback
      if (error.code !== 'PGRST116') {
        console.warn('[AuthContext] Could not fetch profile:', error.message);
      }
      return null;
    }
    return data as UserProfile;
  } catch {
    return null;
  }
}

async function upsertProfile(profile: Partial<UserProfile> & { id: string }): Promise<void> {
  try {
    const client = requireClient();
    await client.from('profiles').upsert(profile, { onConflict: 'id' });
  } catch (err) {
    console.warn('[AuthContext] Could not upsert profile:', err);
  }
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const isChangingPassword = useRef(false);

  // Build user profile from session + profiles table
  const loadUser = useCallback(async () => {
    if (!supabase) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        setUser(null);
        return;
      }

      const authUser = session.user;
      // Try to get profile from profiles table
      const profile = await fetchProfile(authUser.id);

      if (profile) {
        setUser(profile);
      } else {
        // Fallback: build from auth metadata
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || '',
          phone: authUser.user_metadata?.phone || undefined,
          avatar_url: authUser.user_metadata?.avatar_url || undefined,
          created_at: authUser.created_at || new Date().toISOString(),
        });
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    loadUser();

    if (!supabase) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        // During password change, signInWithPassword triggers a transient
        // SIGNED_OUT event. Ignore it so the user isn't redirected away.
        if (!session?.user && isChangingPassword.current) return;

        if (session?.user) {
          const profile = await fetchProfile(session.user.id);
          if (profile) {
            setUser(profile);
          } else {
            setUser({
              id: session.user.id,
              email: session.user.email || '',
              full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || '',
              phone: session.user.user_metadata?.phone || undefined,
              avatar_url: session.user.user_metadata?.avatar_url || undefined,
              created_at: session.user.created_at || new Date().toISOString(),
            });
          }
        } else {
          setUser(null);
        }
      },
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [loadUser]);

  // Sign in
  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Authentication service is not configured.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, []);

  // Sign in with Google OAuth
  const signInWithGoogle = useCallback(async () => {
    if (!supabase) throw new Error('Authentication service is not configured.');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw new Error(error.message);
  }, []);

  // Sign up
  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (!supabase) throw new Error('Authentication service is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (error) throw new Error(error.message);

    // Create profile row
    if (data.user) {
      await upsertProfile({
        id: data.user.id,
        email,
        full_name: fullName,
        created_at: new Date().toISOString(),
      });
    }
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    if (!supabase) { setUser(null); return; }
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    setUser(null);
  }, []);

  // Update profile
  const updateProfile = useCallback(async (data: Partial<UserProfile>) => {
    if (!user) throw new Error('Not authenticated');
    if (!supabase) throw new Error('Authentication service is not configured.');

    // Update profiles table
    try {
      const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', user.id);
      if (error) console.warn('[AuthContext] Profile update error:', error.message);
    } catch {
      // profiles table might not exist
    }

    // Update auth metadata too
    await supabase.auth.updateUser({
      data: {
        full_name: data.full_name ?? user.full_name,
        phone: data.phone ?? user.phone,
      },
    });

    setUser((prev) => prev ? { ...prev, ...data } : prev);
  }, [user]);

  // Update password (re-authenticates with current password first)
  const updatePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!supabase) throw new Error('Authentication service is not configured.');
    if (!user?.email) throw new Error('No authenticated user found.');

    // Prevent onAuthStateChange from clearing the user during re-auth
    isChangingPassword.current = true;
    try {
      // Verify current password by re-authenticating
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (signInError) throw new Error('Current password is incorrect');

      // Then update to new password
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
    } finally {
      isChangingPassword.current = false;
    }
  }, [user?.email]);

  const value: AuthContextType = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      updateProfile,
      updatePassword,
    }),
    [user, loading, signIn, signInWithGoogle, signUp, signOut, updateProfile, updatePassword],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an <AuthProvider>.');
  }
  return context;
}
