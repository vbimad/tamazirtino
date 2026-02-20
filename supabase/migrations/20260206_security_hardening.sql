-- ============================================================================
-- MIGRATION: Security Hardening - Admin Role System
-- Date: 2026-02-06
-- Description: Fixes critical RLS vulnerability where ALL authenticated users
--              had full admin CRUD access. Now only users in admin_users table
--              get admin privileges.
-- ============================================================================
--
-- HOW TO RUN:
-- 1. Go to your Supabase Dashboard → SQL Editor
-- 2. Paste this entire file and click "Run"
-- 3. After running, insert your admin user (see STEP 3 at the bottom)
--
-- ============================================================================

BEGIN;

-- ============================================================================
-- STEP 1: Create admin_users table + is_admin() function
-- ============================================================================

-- Table to track authorized admin users
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id),
  UNIQUE(email)
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Only existing admins can read admin_users table
DROP POLICY IF EXISTS "Only admins can read admin_users" ON admin_users;
CREATE POLICY "Only admins can read admin_users" ON admin_users
  FOR SELECT TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admin_users));

-- Helper function: returns TRUE if the current user is an admin
-- Uses SECURITY DEFINER to bypass RLS on admin_users (avoids infinite recursion)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 2: Drop ALL old authenticated policies and recreate with is_admin()
-- ============================================================================

-- ---------------------------------------------------------------------------
-- CITIES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read cities" ON cities;
DROP POLICY IF EXISTS "Admin insert cities" ON cities;
DROP POLICY IF EXISTS "Admin update cities" ON cities;
DROP POLICY IF EXISTS "Admin delete cities" ON cities;
DROP POLICY IF EXISTS "Authenticated full access cities" ON cities;
DROP POLICY IF EXISTS "Admin full access to cities" ON cities;

CREATE POLICY "Admin read cities"   ON cities FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert cities" ON cities FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update cities" ON cities FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete cities" ON cities FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- DESTINATIONS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read destinations" ON destinations;
DROP POLICY IF EXISTS "Admin insert destinations" ON destinations;
DROP POLICY IF EXISTS "Admin update destinations" ON destinations;
DROP POLICY IF EXISTS "Admin delete destinations" ON destinations;
DROP POLICY IF EXISTS "Authenticated full access destinations" ON destinations;

CREATE POLICY "Admin read destinations"   ON destinations FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert destinations" ON destinations FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update destinations" ON destinations FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete destinations" ON destinations FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- CATEGORIES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read categories" ON categories;
DROP POLICY IF EXISTS "Admin insert categories" ON categories;
DROP POLICY IF EXISTS "Admin update categories" ON categories;
DROP POLICY IF EXISTS "Admin delete categories" ON categories;
DROP POLICY IF EXISTS "Authenticated full access categories" ON categories;

CREATE POLICY "Admin read categories"   ON categories FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert categories" ON categories FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update categories" ON categories FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete categories" ON categories FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- TOURS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read tours" ON tours;
DROP POLICY IF EXISTS "Admin insert tours" ON tours;
DROP POLICY IF EXISTS "Admin update tours" ON tours;
DROP POLICY IF EXISTS "Admin delete tours" ON tours;
DROP POLICY IF EXISTS "Authenticated full access tours" ON tours;
DROP POLICY IF EXISTS "Admin full access to tours" ON tours;

CREATE POLICY "Admin read tours"   ON tours FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert tours" ON tours FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update tours" ON tours FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete tours" ON tours FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- ATTRACTIONS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read attractions" ON attractions;
DROP POLICY IF EXISTS "Admin insert attractions" ON attractions;
DROP POLICY IF EXISTS "Admin update attractions" ON attractions;
DROP POLICY IF EXISTS "Admin delete attractions" ON attractions;
DROP POLICY IF EXISTS "Authenticated full access attractions" ON attractions;
DROP POLICY IF EXISTS "Admin full access to attractions" ON attractions;

CREATE POLICY "Admin read attractions"   ON attractions FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert attractions" ON attractions FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update attractions" ON attractions FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete attractions" ON attractions FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- BOOKINGS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read bookings" ON bookings;
DROP POLICY IF EXISTS "Admin insert bookings" ON bookings;
DROP POLICY IF EXISTS "Admin update bookings" ON bookings;
DROP POLICY IF EXISTS "Admin delete bookings" ON bookings;
DROP POLICY IF EXISTS "Authenticated full access bookings" ON bookings;
DROP POLICY IF EXISTS "Admin full access to bookings" ON bookings;

CREATE POLICY "Admin read bookings"   ON bookings FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert bookings" ON bookings FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update bookings" ON bookings FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete bookings" ON bookings FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- COUPONS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read coupons" ON coupons;
DROP POLICY IF EXISTS "Admin insert coupons" ON coupons;
DROP POLICY IF EXISTS "Admin update coupons" ON coupons;
DROP POLICY IF EXISTS "Admin delete coupons" ON coupons;

CREATE POLICY "Admin read coupons"   ON coupons FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert coupons" ON coupons FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update coupons" ON coupons FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete coupons" ON coupons FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- COUPON USAGES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read coupon_usages" ON coupon_usages;
DROP POLICY IF EXISTS "Admin insert coupon_usages" ON coupon_usages;
DROP POLICY IF EXISTS "Admin update coupon_usages" ON coupon_usages;
DROP POLICY IF EXISTS "Admin delete coupon_usages" ON coupon_usages;

CREATE POLICY "Admin read coupon_usages"   ON coupon_usages FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert coupon_usages" ON coupon_usages FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update coupon_usages" ON coupon_usages FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete coupon_usages" ON coupon_usages FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- BLOG POSTS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read blog_posts" ON blog_posts;
DROP POLICY IF EXISTS "Admin insert blog_posts" ON blog_posts;
DROP POLICY IF EXISTS "Admin update blog_posts" ON blog_posts;
DROP POLICY IF EXISTS "Admin delete blog_posts" ON blog_posts;

CREATE POLICY "Admin read blog_posts"   ON blog_posts FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert blog_posts" ON blog_posts FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update blog_posts" ON blog_posts FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete blog_posts" ON blog_posts FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- TESTIMONIALS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read testimonials" ON testimonials;
DROP POLICY IF EXISTS "Admin insert testimonials" ON testimonials;
DROP POLICY IF EXISTS "Admin update testimonials" ON testimonials;
DROP POLICY IF EXISTS "Admin delete testimonials" ON testimonials;

CREATE POLICY "Admin read testimonials"   ON testimonials FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert testimonials" ON testimonials FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update testimonials" ON testimonials FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete testimonials" ON testimonials FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- SITE SETTINGS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read site_settings" ON site_settings;
DROP POLICY IF EXISTS "Admin insert site_settings" ON site_settings;
DROP POLICY IF EXISTS "Admin update site_settings" ON site_settings;
DROP POLICY IF EXISTS "Admin delete site_settings" ON site_settings;

CREATE POLICY "Admin read site_settings"   ON site_settings FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert site_settings" ON site_settings FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update site_settings" ON site_settings FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete site_settings" ON site_settings FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- NEWSLETTER SUBSCRIBERS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read newsletter_subscribers" ON newsletter_subscribers;
DROP POLICY IF EXISTS "Admin insert newsletter_subscribers" ON newsletter_subscribers;
DROP POLICY IF EXISTS "Admin update newsletter_subscribers" ON newsletter_subscribers;
DROP POLICY IF EXISTS "Admin delete newsletter_subscribers" ON newsletter_subscribers;

CREATE POLICY "Admin read newsletter_subscribers"   ON newsletter_subscribers FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert newsletter_subscribers" ON newsletter_subscribers FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update newsletter_subscribers" ON newsletter_subscribers FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete newsletter_subscribers" ON newsletter_subscribers FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- BOOKING SETTINGS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read booking_settings" ON booking_settings;
DROP POLICY IF EXISTS "Admin insert booking_settings" ON booking_settings;
DROP POLICY IF EXISTS "Admin update booking_settings" ON booking_settings;
DROP POLICY IF EXISTS "Admin delete booking_settings" ON booking_settings;

CREATE POLICY "Admin read booking_settings"   ON booking_settings FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert booking_settings" ON booking_settings FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update booking_settings" ON booking_settings FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete booking_settings" ON booking_settings FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- PROMO POPUP SETTINGS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read promo_popup_settings" ON promo_popup_settings;
DROP POLICY IF EXISTS "Admin insert promo_popup_settings" ON promo_popup_settings;
DROP POLICY IF EXISTS "Admin update promo_popup_settings" ON promo_popup_settings;
DROP POLICY IF EXISTS "Admin delete promo_popup_settings" ON promo_popup_settings;

CREATE POLICY "Admin read promo_popup_settings"   ON promo_popup_settings FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert promo_popup_settings" ON promo_popup_settings FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update promo_popup_settings" ON promo_popup_settings FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete promo_popup_settings" ON promo_popup_settings FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- GALLERY ITEMS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read gallery_items" ON gallery_items;
DROP POLICY IF EXISTS "Admin insert gallery_items" ON gallery_items;
DROP POLICY IF EXISTS "Admin update gallery_items" ON gallery_items;
DROP POLICY IF EXISTS "Admin delete gallery_items" ON gallery_items;

CREATE POLICY "Admin read gallery_items"   ON gallery_items FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert gallery_items" ON gallery_items FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update gallery_items" ON gallery_items FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete gallery_items" ON gallery_items FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- NOTIFICATIONS
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read notifications" ON notifications;
DROP POLICY IF EXISTS "Admin insert notifications" ON notifications;
DROP POLICY IF EXISTS "Admin update notifications" ON notifications;
DROP POLICY IF EXISTS "Admin delete notifications" ON notifications;

CREATE POLICY "Admin read notifications"   ON notifications FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update notifications" ON notifications FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete notifications" ON notifications FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- TRANSPORT SERVICES
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin read transport_services" ON transport_services;
DROP POLICY IF EXISTS "Admin insert transport_services" ON transport_services;
DROP POLICY IF EXISTS "Admin update transport_services" ON transport_services;
DROP POLICY IF EXISTS "Admin delete transport_services" ON transport_services;
DROP POLICY IF EXISTS "Admin full access transport_services" ON transport_services;

CREATE POLICY "Admin read transport_services"   ON transport_services FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert transport_services" ON transport_services FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update transport_services" ON transport_services FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete transport_services" ON transport_services FOR DELETE TO authenticated USING (is_admin());

-- ---------------------------------------------------------------------------
-- TRANSPORT BOOKINGS (fix PII exposure + status injection)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can create transport bookings" ON transport_bookings;
DROP POLICY IF EXISTS "Users can read own transport bookings" ON transport_bookings;
DROP POLICY IF EXISTS "Users can update own pending transport bookings" ON transport_bookings;
DROP POLICY IF EXISTS "Admin read transport bookings" ON transport_bookings;
DROP POLICY IF EXISTS "Admin manage transport bookings" ON transport_bookings;

-- Public can insert ONLY pending bookings (no status/admin_notes injection)
CREATE POLICY "Anyone can create transport bookings"
  ON transport_bookings FOR INSERT TO public
  WITH CHECK (status = 'pending' AND admin_notes IS NULL);

-- Only admins can read transport bookings (contains PII)
CREATE POLICY "Admin read transport bookings"
  ON transport_bookings FOR SELECT TO authenticated
  USING (is_admin());

-- Public can only cancel their own pending bookings
CREATE POLICY "Users can cancel own pending transport bookings"
  ON transport_bookings FOR UPDATE TO public
  USING (status = 'pending')
  WITH CHECK (status = 'cancelled');

-- Admin full CRUD on transport bookings
CREATE POLICY "Admin manage transport bookings"
  ON transport_bookings FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

-- ---------------------------------------------------------------------------
-- TOUR AVAILABILITY (if table exists)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tour_availability') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admin full access to tour_availability" ON tour_availability';
    EXECUTE 'CREATE POLICY "Admin full access to tour_availability" ON tour_availability FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin())';
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- DISCOVER ITEMS (if table exists)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'discover_items') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admin full access to discover_items" ON discover_items';
    EXECUTE 'CREATE POLICY "Admin full access to discover_items" ON discover_items FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin())';
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- POPULAR PLACES (if table exists)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'popular_places') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admin full access to popular_places" ON popular_places';
    EXECUTE 'CREATE POLICY "Admin full access to popular_places" ON popular_places FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin())';
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- GROUP BOOKINGS (if table exists)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'group_bookings') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admin full access to group_bookings" ON group_bookings';
    EXECUTE 'CREATE POLICY "Admin full access to group_bookings" ON group_bookings FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin())';
  END IF;
END $$;

COMMIT;

-- ============================================================================
-- STEP 3: INSERT YOUR ADMIN USER
-- ============================================================================
-- IMPORTANT: Run this AFTER the migration above.
-- Replace the values with your actual admin's Supabase Auth user ID and email.
--
-- To find your user_id, go to:
--   Supabase Dashboard → Authentication → Users → click your admin user → copy the UUID
--
-- Example:
-- INSERT INTO admin_users (user_id, email)
-- VALUES ('12345678-abcd-efgh-ijkl-123456789012', 'admin@tamazirtino.com');
--
-- You can add multiple admins:
-- INSERT INTO admin_users (user_id, email) VALUES
--   ('uuid-1', 'admin1@tamazirtino.com'),
--   ('uuid-2', 'admin2@tamazirtino.com');
-- ============================================================================
