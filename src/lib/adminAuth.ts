/**
 * Admin Authentication Module
 * Secure admin authentication with session tokens and encrypted storage
 */

import { supabase } from './client';
// Plain localStorage helpers — encrypted storage was causing decryption
// failures across origin changes (www ↔ non-www, http ↔ https) which
// silently wiped the session and created a login redirect loop.
function storageSet(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* quota exceeded */ }
}
function storageGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function storageRemove(key: string): void {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}
function storageHas(key: string): boolean {
  try { return localStorage.getItem(key) !== null; } catch { return false; }
}

// Session storage keys
const SESSION_TOKEN_KEY = 'admin_session_token';
const SESSION_EXPIRY_KEY = 'admin_session_expiry';
const SESSION_ADMIN_ID_KEY = 'admin_session_id';
const SESSION_EMAIL_KEY = 'admin_session_email';

// Session duration: 8 hours
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
// Warning threshold: 30 minutes before expiry
const SESSION_WARNING_MS = 30 * 60 * 1000;

interface AdminSession {
  token: string;
  adminId: string;
  email: string;
  expiresAt: number;
}

interface LoginResult {
  success: boolean;
  message: string;
  session?: AdminSession;
}

/**
 * Generate a cryptographically secure session token
 */
function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Login admin using Supabase Auth
 */
export async function adminLogin(email: string, password: string): Promise<LoginResult> {
  try {
    if (!email || !password) {
      return { success: false, message: 'Email and password are required.' };
    }

    // Sign in with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    });

    if (error) {
      console.error('Admin login error:', error.message);
      return { success: false, message: error.message || 'Invalid email or password.' };
    }

    if (!data.user) {
      return { success: false, message: 'Login failed. Please try again.' };
    }

    // Verify the user is actually an admin by checking the admin_users table
    const { data: adminData, error: adminError } = await supabase
      .from('admin_users')
      .select('id')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (adminError) {
      console.error('Admin check error:', adminError);
      await supabase.auth.signOut();
      return { success: false, message: 'Failed to verify admin status. Please try again.' };
    }

    if (!adminData) {
      await supabase.auth.signOut();
      return { success: false, message: 'Access denied. You are not an administrator.' };
    }

    // Create secure session
    const sessionToken = generateSessionToken();
    const expiresAt = Date.now() + SESSION_DURATION_MS;

    const session: AdminSession = {
      token: sessionToken,
      adminId: data.user.id,
      email: data.user.email || email,
      expiresAt,
    };

    // Store session data in localStorage
    storageSet(SESSION_TOKEN_KEY, sessionToken);
    storageSet(SESSION_EXPIRY_KEY, expiresAt.toString());
    storageSet(SESSION_ADMIN_ID_KEY, data.user.id);
    storageSet(SESSION_EMAIL_KEY, data.user.email || email);

    return {
      success: true,
      message: 'Login successful',
      session,
    };
  } catch (error: unknown) {
    console.error('Admin login error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.';
    return { success: false, message };
  }
}

/**
 * Check if the current admin session is valid
 */
export async function isAdminSessionValid(): Promise<boolean> {
  try {
    if (!storageHas(SESSION_TOKEN_KEY)) return false;

    const expiryStr = storageGet(SESSION_EXPIRY_KEY);
    if (!expiryStr) return false;

    const expiry = parseInt(expiryStr, 10);
    if (isNaN(expiry) || Date.now() > expiry) {
      await adminLogout();
      return false;
    }

    return true;
  } catch (error) {
    console.error('Session validation error:', error);
    return false;
  }
}

/**
 * Logout admin and clear all session data
 */
export async function adminLogout(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch {
    // Continue with clearing storage even if sign out fails
  }

  // Clear all admin session data
  storageRemove(SESSION_TOKEN_KEY);
  storageRemove(SESSION_EXPIRY_KEY);
  storageRemove(SESSION_ADMIN_ID_KEY);
  storageRemove(SESSION_EMAIL_KEY);
}

/**
 * Get current admin info
 */
export async function getAdminInfo(): Promise<{ adminId: string | null; email: string | null }> {
  return {
    adminId: storageGet(SESSION_ADMIN_ID_KEY),
    email: storageGet(SESSION_EMAIL_KEY),
  };
}

/**
 * Refresh admin token expiry (call on user activity)
 */
export async function refreshSession(): Promise<void> {
  if (storageHas(SESSION_TOKEN_KEY)) {
    storageSet(SESSION_EXPIRY_KEY, (Date.now() + SESSION_DURATION_MS).toString());
  }
}

/**
 * Check if session is about to expire
 */
export async function isSessionExpiringSoon(): Promise<boolean> {
  const expiryStr = storageGet(SESSION_EXPIRY_KEY);
  if (!expiryStr) return false;
  const expiry = parseInt(expiryStr, 10);
  if (isNaN(expiry)) return false;
  return Date.now() > expiry - SESSION_WARNING_MS;
}

/**
 * Quick synchronous check for active admin session
 */
export function hasActiveAdminSession(): boolean {
  return storageHas(SESSION_TOKEN_KEY) && storageHas(SESSION_EXPIRY_KEY);
}

/**
 * Change admin password
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  try {
    const email = storageGet(SESSION_EMAIL_KEY);
    if (!email) {
      return { success: false, message: 'Not authenticated' };
    }

    // Re-authenticate with current password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    });

    if (signInError) {
      return { success: false, message: 'Current password is incorrect' };
    }

    // Update password
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      return { success: false, message: updateError.message };
    }

    return { success: true, message: 'Password changed successfully' };
  } catch (error: unknown) {
    console.error('Change password error:', error);
    return { success: false, message: 'Failed to change password' };
  }
}

// Legacy export for backward compatibility
export const adminAuth = {
  login: adminLogin,
  logout: adminLogout,
  isAuthenticated: hasActiveAdminSession,
  verifySession: isAdminSessionValid,
  getSession: getAdminInfo,
  changePassword,
};
