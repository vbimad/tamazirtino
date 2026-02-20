import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { hasActiveAdminSession, isAdminSessionValid } from '../../lib/adminAuth';

/**
 * Simple protected route: check session → show content or redirect.
 * No monitoring loops, no event listeners — matches working project pattern.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<'loading' | 'authenticated' | 'unauthenticated'>(() => {
    // Fast initial check using local encrypted storage
    return hasActiveAdminSession() ? 'authenticated' : 'loading';
  });

  useEffect(() => {
    let cancelled = false;

    async function verify() {
      // Quick local check first
      if (!hasActiveAdminSession()) {
        if (!cancelled) setAuthState('unauthenticated');
        return;
      }

      // Show content immediately based on local session
      if (!cancelled) setAuthState('authenticated');

      // Verify session validity in background
      try {
        const valid = await isAdminSessionValid();
        if (!cancelled && !valid) {
          setAuthState('unauthenticated');
        }
      } catch {
        // Network error - trust local session
      }
    }

    verify();

    return () => { cancelled = true; };
  }, []);

  if (authState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF5533]" />
      </div>
    );
  }

  if (authState === 'unauthenticated') {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
