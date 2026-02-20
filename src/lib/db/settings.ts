// ============================================================================
// Site Settings Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';

// Settings value type — covers all possible JSON-parsed values
type SettingsValue = string | number | boolean | null | Record<string, unknown> | unknown[];
type SettingsMap = Record<string, SettingsValue>;

// Keys that contain secrets and must NEVER be exposed to the public frontend.
// These are filtered out from the public fetch and only loaded in admin context.
const SENSITIVE_KEYS = [
  'chatbot_api_key',
];

// Simple cache for site settings (reduces duplicate fetches from StrictMode / navigation)
const CACHE_TTL = 60_000; // 60 seconds
const settingsCache: { data: SettingsMap | null; timestamp: number } = { data: null, timestamp: 0 };

// Clear cache (call after mutations)
export function clearSettingsCache() {
  settingsCache.data = null;
  settingsCache.timestamp = 0;
}

// Auto-clear cache on auth sign-out
if (typeof window !== 'undefined') {
  window.addEventListener('tamazirtino:clear-cache', clearSettingsCache);
}

// GET all site settings as key-value object (public-safe: excludes secrets)
export async function getSiteSettings(): Promise<SettingsMap> {
  // Return cached data if valid
  if (settingsCache.data && Date.now() - settingsCache.timestamp < CACHE_TTL) {
    return settingsCache.data;
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select('*');

  if (error) {
    console.error('[getSiteSettings] Error:', error.message);
    return settingsCache.data || {};
  }

  const settings: SettingsMap = {};
  (data || []).forEach((row) => {
    // Skip sensitive keys in public context
    if (SENSITIVE_KEYS.includes(row.key)) return;
    try {
      settings[row.key] = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
    } catch {
      settings[row.key] = row.value;
    }
  });

  // Cache the result
  settingsCache.data = settings;
  settingsCache.timestamp = Date.now();

  return settings;
}

// GET all site settings INCLUDING secrets (admin-only, for ChatBotTab etc.)
export async function getAdminSiteSettings(): Promise<SettingsMap> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*');

  if (error) {
    console.error('[getAdminSiteSettings] Error:', error.message);
    return {};
  }

  const settings: SettingsMap = {};
  (data || []).forEach((row) => {
    try {
      settings[row.key] = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
    } catch {
      settings[row.key] = row.value;
    }
  });

  return settings;
}

// UPDATE site setting
export async function updateSiteSetting(key: string, value: SettingsValue): Promise<boolean> {
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

  const { error } = await supabase
    .from('site_settings')
    .upsert({ key, value: stringValue }, { onConflict: 'key' });

  if (error) throw error;
  clearSettingsCache();
  return true;
}

// GET booking settings
export async function getBookingSettings(): Promise<SettingsMap> {
  const { data, error } = await supabase
    .from('booking_settings')
    .select('*');

  if (error) {
    console.error('[getBookingSettings]', error.message);
    return {};
  }

  const settings: SettingsMap = {};
  (data || []).forEach((row) => {
    try {
      settings[row.key] = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
    } catch {
      settings[row.key] = row.value;
    }
  });

  return settings;
}

// UPDATE booking setting
export async function updateBookingSetting(key: string, value: SettingsValue): Promise<boolean> {
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

  const { error } = await supabase
    .from('booking_settings')
    .upsert({ key, value: stringValue }, { onConflict: 'key' });

  if (error) throw error;
  return true;
}
