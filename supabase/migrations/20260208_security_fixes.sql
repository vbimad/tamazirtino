-- ============================================================================
-- MIGRATION: Security Fixes - API Key Protection, Notification Spam, Auth Check
-- Date: 2026-02-08
-- Description: Fixes 3 security issues:
--   1. site_settings: Filter out sensitive API keys from anon access
--   2. notifications: Remove anon INSERT to prevent spam
--   3. increment_coupon_usage: Add auth check to SECURITY DEFINER function
-- ============================================================================
--
-- HOW TO RUN:
-- 1. Go to your Supabase Dashboard -> SQL Editor
-- 2. Paste this entire file and click "Run"
--
-- All statements use IF EXISTS guards for idempotent re-runs.
-- ============================================================================

BEGIN;

-- ============================================================================
-- FIX 1: site_settings RLS - Protect sensitive API keys from anon access
-- ============================================================================
-- Currently anon can read ALL site_settings including chatbot_api_key.
-- New policy filters out sensitive keys for anon users.
-- ============================================================================

-- Drop any existing anon read policies on site_settings
DROP POLICY IF EXISTS "Anon read site_settings" ON site_settings;
DROP POLICY IF EXISTS "Anon can read site_settings" ON site_settings;
DROP POLICY IF EXISTS "Public read site_settings" ON site_settings;
DROP POLICY IF EXISTS "Anyone can read settings" ON site_settings;
DROP POLICY IF EXISTS "Anon read non-sensitive settings" ON site_settings;

-- New policy: anon can read all EXCEPT sensitive keys
CREATE POLICY "Anon read non-sensitive settings"
  ON site_settings FOR SELECT TO anon
  USING (key NOT IN ('chatbot_api_key'));

-- Drop existing admin read policy so we can recreate it cleanly
DROP POLICY IF EXISTS "Admin read site_settings" ON site_settings;
DROP POLICY IF EXISTS "Admin read all settings" ON site_settings;

-- Admin can read everything (including sensitive keys)
CREATE POLICY "Admin read all settings"
  ON site_settings FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Drop any existing combined admin manage policy before creating
DROP POLICY IF EXISTS "Admin manage settings" ON site_settings;

-- Admin can insert/update/delete (using FOR ALL covers INSERT, UPDATE, DELETE)
-- Note: We keep the existing granular admin insert/update/delete policies from
-- the security hardening migration. Only add this if those don't exist.
-- Since the 20260206 migration already creates separate insert/update/delete
-- policies, we do NOT create a FOR ALL policy here to avoid conflicts.
-- The separate policies are: "Admin insert site_settings", "Admin update site_settings",
-- "Admin delete site_settings" - these remain unchanged.

-- ============================================================================
-- FIX 2: notifications - Restrict anon INSERT to prevent spam
-- ============================================================================
-- Currently anon can insert unlimited notifications (spam/abuse risk).
-- Removing anon insert policy. Only authenticated admin users (or system via
-- service_role) can insert notifications.
-- ============================================================================

-- Drop existing anon insert policies on notifications
DROP POLICY IF EXISTS "Anon insert notifications" ON notifications;
DROP POLICY IF EXISTS "anon_insert_notifications" ON notifications;

-- Only authenticated users can insert notifications
-- (The "Admin insert notifications" policy from security_hardening already
-- exists and restricts to is_admin(). If we also want non-admin authenticated
-- users to insert, we create a separate policy. For now, only admins + system.)
-- The existing "Admin insert notifications" policy handles this.
-- No new INSERT policy for anon = anon cannot insert notifications anymore.

-- ============================================================================
-- FIX 3: increment_coupon_usage - Add authentication check
-- ============================================================================
-- The function is SECURITY DEFINER but had no auth check, meaning anon users
-- could call it to arbitrarily increment coupon usage counts.
-- Now requires authentication before allowing the update.
-- ============================================================================

CREATE OR REPLACE FUNCTION increment_coupon_usage(coupon_id_input UUID)
RETURNS VOID AS $$
BEGIN
  -- Only authenticated users can increment coupon usage
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  UPDATE coupons
  SET usage_count = usage_count + 1
  WHERE id = coupon_id_input;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;

-- ============================================================================
-- VERIFICATION QUERIES (optional - run these to confirm the migration worked)
-- ============================================================================
--
-- 1. Check site_settings policies:
--    SELECT policyname, cmd, qual FROM pg_policies WHERE tablename = 'site_settings';
--
-- 2. Check notifications policies (should have NO anon insert):
--    SELECT policyname, cmd, roles FROM pg_policies WHERE tablename = 'notifications';
--
-- 3. Check function definition:
--    SELECT prosrc FROM pg_proc WHERE proname = 'increment_coupon_usage';
-- ============================================================================
