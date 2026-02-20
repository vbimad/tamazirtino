// ============================================================================
// Tamazirtino — Supabase Client
// Simple client initialization (matches working project pattern)
// ============================================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local',
  );
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // Bypass navigator.locks — prevents AbortError in React StrictMode
    // Safe for single-tab apps; autoRefreshToken handles token renewal
    lock: async <R>(_name: string, _acquireTimeout: number, fn: () => Promise<R>): Promise<R> =>
      await fn(),
  },
});

// Clear all module-level caches when the user signs out so stale
// authenticated data is never shown to the next visitor / anon session.
if (typeof window !== 'undefined') {
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      window.dispatchEvent(new Event('tamazirtino:clear-cache'));
    }
  });
}
