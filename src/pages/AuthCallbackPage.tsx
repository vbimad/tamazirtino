// ============================================================================
// Tamazirtino — OAuth Callback Handler
// Handles redirect after Google (or other OAuth) login
// ============================================================================

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/client';

export default function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Supabase automatically exchanges the code/token from the URL hash.
    // We just need to wait for the session to be established, then redirect.
    const handleCallback = async () => {
      try {
        const { error } = await supabase.auth.getSession();
        if (error) {
          console.error('[AuthCallback] Error:', error.message);
          navigate('/login', { replace: true });
          return;
        }
        // Session established — go to account page
        navigate('/account', { replace: true });
      } catch {
        navigate('/login', { replace: true });
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF5533]" />
    </div>
  );
}
