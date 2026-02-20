-- ============================================================================
-- Tamazirtino — Complete PostgreSQL Schema
-- Run this against your Supabase project's SQL editor.
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. cities
-- ============================================================================
CREATE TABLE IF NOT EXISTS cities (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en     TEXT NOT NULL,
  name_ar     TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  image       TEXT NOT NULL,
  services    TEXT[] NOT NULL DEFAULT '{}',
  rating      NUMERIC(2,1) NOT NULL DEFAULT 0,
  tours_count INTEGER NOT NULL DEFAULT 0,
  description_en TEXT,
  description_ar TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cities_slug ON cities (slug);

-- ============================================================================
-- 2. destinations
-- ============================================================================
CREATE TABLE IF NOT EXISTS destinations (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en          TEXT NOT NULL,
  name_ar          TEXT NOT NULL,
  slug             TEXT NOT NULL UNIQUE,
  image            TEXT NOT NULL,
  activities_count INTEGER NOT NULL DEFAULT 0,
  reviews_count    INTEGER NOT NULL DEFAULT 0,
  travelers_count  INTEGER NOT NULL DEFAULT 0,
  rating           NUMERIC(2,1) NOT NULL DEFAULT 0,
  featured         BOOLEAN NOT NULL DEFAULT false,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_destinations_slug     ON destinations (slug);
CREATE INDEX idx_destinations_featured ON destinations (featured);

-- ============================================================================
-- 3. categories
-- ============================================================================
CREATE TABLE IF NOT EXISTS categories (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en        TEXT NOT NULL,
  name_ar        TEXT NOT NULL,
  slug           TEXT NOT NULL UNIQUE,
  image          TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  icon           TEXT,
  tours_count    INTEGER NOT NULL DEFAULT 0,
  order_index    INTEGER NOT NULL DEFAULT 0,
  is_active      BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_categories_slug ON categories (slug);

-- ============================================================================
-- 4. tours
-- ============================================================================
CREATE TABLE IF NOT EXISTS tours (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en       TEXT NOT NULL,
  title_ar       TEXT NOT NULL,
  slug           TEXT NOT NULL UNIQUE,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  price          NUMERIC(10,2) NOT NULL DEFAULT 0,
  duration       NUMERIC(6,2) NOT NULL DEFAULT 1,
  duration_unit  TEXT NOT NULL DEFAULT 'hours' CHECK (duration_unit IN ('hours', 'days')),
  image          TEXT NOT NULL,
  gallery        TEXT[] NOT NULL DEFAULT '{}',
  includes       TEXT[] NOT NULL DEFAULT '{}',
  excludes       TEXT[] NOT NULL DEFAULT '{}',
  city_id        UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  badge          TEXT,
  original_price NUMERIC(10,2),
  rating         NUMERIC(2,1) NOT NULL DEFAULT 0,
  reviews_count  INTEGER NOT NULL DEFAULT 0,
  featured       BOOLEAN NOT NULL DEFAULT false,
  active         BOOLEAN NOT NULL DEFAULT true,
  max_capacity   INTEGER NOT NULL DEFAULT 20,
  order_index    INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tours_slug       ON tours (slug);
CREATE INDEX idx_tours_order_index ON tours (order_index);
CREATE INDEX idx_tours_city_id  ON tours (city_id);
CREATE INDEX idx_tours_active   ON tours (active);
CREATE INDEX idx_tours_featured ON tours (featured);

-- ============================================================================
-- 5. attractions
-- ============================================================================
CREATE TABLE IF NOT EXISTS attractions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en        TEXT NOT NULL,
  name_ar        TEXT NOT NULL,
  slug           TEXT NOT NULL UNIQUE,
  image          TEXT NOT NULL,
  badge          TEXT,
  rating         NUMERIC(2,1) NOT NULL DEFAULT 0,
  reviews_count  INTEGER NOT NULL DEFAULT 0,
  price          NUMERIC(10,2) NOT NULL DEFAULT 0,
  category_id    UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  city_id        UUID REFERENCES cities(id) ON DELETE SET NULL,
  description_en TEXT,
  description_ar TEXT,
  featured       BOOLEAN NOT NULL DEFAULT false,
  is_active      BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_attractions_slug        ON attractions (slug);
CREATE INDEX idx_attractions_category_id ON attractions (category_id);
CREATE INDEX idx_attractions_city_id     ON attractions (city_id);
CREATE INDEX idx_attractions_featured    ON attractions (featured);

-- ============================================================================
-- 6. bookings
-- ============================================================================
CREATE TABLE IF NOT EXISTS bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id         UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  customer_name   TEXT NOT NULL,
  customer_email  TEXT NOT NULL,
  customer_phone  TEXT NOT NULL,
  date            DATE NOT NULL,
  time_slot       TEXT NOT NULL,
  adults          INTEGER NOT NULL DEFAULT 1,
  children        INTEGER NOT NULL DEFAULT 0,
  total_price     NUMERIC(10,2) NOT NULL DEFAULT 0,
  currency        TEXT NOT NULL DEFAULT 'MAD',
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status  TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  payment_method  TEXT NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('paypal', 'cash', 'bank_transfer')),
  payment_id      TEXT,
  coupon_code     TEXT,
  discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  admin_notes     TEXT,
  special_requests TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bookings_tour_id        ON bookings (tour_id);
CREATE INDEX idx_bookings_status         ON bookings (status);
CREATE INDEX idx_bookings_payment_status ON bookings (payment_status);
CREATE INDEX idx_bookings_date           ON bookings (date);
CREATE INDEX idx_bookings_customer_email ON bookings (customer_email);

-- ============================================================================
-- 7. coupons
-- ============================================================================
CREATE TABLE IF NOT EXISTS coupons (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code         TEXT NOT NULL UNIQUE,
  type         TEXT NOT NULL CHECK (type IN ('percentage', 'fixed')),
  value        NUMERIC(10,2) NOT NULL DEFAULT 0,
  min_order    NUMERIC(10,2),
  max_discount NUMERIC(10,2),
  usage_limit  INTEGER NOT NULL DEFAULT 0,
  usage_count  INTEGER NOT NULL DEFAULT 0,
  valid_from   TIMESTAMPTZ NOT NULL,
  valid_until  TIMESTAMPTZ NOT NULL,
  active       BOOLEAN NOT NULL DEFAULT true,
  tour_ids     UUID[] NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_coupons_code   ON coupons (code);
CREATE INDEX idx_coupons_active ON coupons (active);

-- ============================================================================
-- 8. coupon_usages
-- ============================================================================
CREATE TABLE IF NOT EXISTS coupon_usages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id      UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  booking_id     UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  customer_email TEXT NOT NULL,
  used_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_coupon_usages_coupon_id  ON coupon_usages (coupon_id);
CREATE INDEX idx_coupon_usages_booking_id ON coupon_usages (booking_id);

-- ============================================================================
-- 9. blog_posts
-- ============================================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en         TEXT NOT NULL,
  title_ar         TEXT NOT NULL,
  slug             TEXT NOT NULL UNIQUE,
  content_en       TEXT NOT NULL,
  content_ar       TEXT NOT NULL,
  excerpt_en       TEXT NOT NULL,
  excerpt_ar       TEXT NOT NULL,
  cover_image      TEXT NOT NULL,
  author           TEXT NOT NULL,
  tags             TEXT[] NOT NULL DEFAULT '{}',
  meta_title       TEXT,
  meta_description TEXT,
  meta_keywords    TEXT[] NOT NULL DEFAULT '{}',
  status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  views            INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at     TIMESTAMPTZ
);

CREATE INDEX idx_blog_posts_slug   ON blog_posts (slug);
CREATE INDEX idx_blog_posts_status ON blog_posts (status);

-- ============================================================================
-- 10. testimonials
-- ============================================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  location        TEXT NOT NULL,
  rating          NUMERIC(2,1) NOT NULL DEFAULT 5,
  testimonial_en  TEXT NOT NULL,
  testimonial_ar  TEXT NOT NULL,
  avatar          TEXT,
  featured        BOOLEAN NOT NULL DEFAULT false,
  approved        BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_testimonials_featured ON testimonials (featured);
CREATE INDEX idx_testimonials_approved ON testimonials (approved);

-- ============================================================================
-- 11. site_settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS site_settings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key        TEXT NOT NULL UNIQUE,
  value      JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_site_settings_key   ON site_settings (key);
CREATE INDEX idx_site_settings_value ON site_settings USING GIN (value);

-- ============================================================================
-- 12. newsletter_subscribers
-- ============================================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL UNIQUE,
  name            TEXT,
  subscribed      BOOLEAN NOT NULL DEFAULT true,
  subscribed_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMPTZ
);

CREATE INDEX idx_newsletter_subscribers_email ON newsletter_subscribers (email);

-- ============================================================================
-- 13. booking_settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS booking_settings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key        TEXT NOT NULL UNIQUE,
  value      JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_booking_settings_key   ON booking_settings (key);
CREATE INDEX idx_booking_settings_value ON booking_settings USING GIN (value);

-- ============================================================================
-- 14. promo_popup_settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS promo_popup_settings (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en       TEXT NOT NULL,
  title_ar       TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  image          TEXT,
  discount_code  TEXT,
  active         BOOLEAN NOT NULL DEFAULT false,
  show_delay     INTEGER NOT NULL DEFAULT 5000,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 15. gallery_items
-- ============================================================================
CREATE TABLE IF NOT EXISTS gallery_items (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image      TEXT NOT NULL,
  title_en   TEXT,
  title_ar   TEXT,
  category   TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_gallery_items_sort_order ON gallery_items (sort_order);

-- ============================================================================
-- Auto-update updated_at trigger
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tours_updated_at
  BEFORE UPDATE ON tours FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON site_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_booking_settings_updated_at
  BEFORE UPDATE ON booking_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_promo_popup_settings_updated_at
  BEFORE UPDATE ON promo_popup_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- Admin Users & Role Checking
-- ============================================================================
-- SECURITY: Only users listed in admin_users get admin CRUD access.
-- Regular authenticated users (customers who sign up) get NO admin access.
-- ============================================================================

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

-- Only admins can read admin_users table
CREATE POLICY "Only admins can read admin_users" ON admin_users
  FOR SELECT TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admin_users));

-- Helper function: returns TRUE if the current authenticated user is an admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- Row Level Security (Hardened)
-- ============================================================================
-- SECURITY DESIGN:
-- - anon role: can only READ public/active/published data
-- - anon role: can INSERT bookings (with constraints), newsletter subs, coupon usages
-- - anon role: CANNOT update or delete anything
-- - authenticated role: ONLY admin users (listed in admin_users) get CRUD access
-- - Regular authenticated users (customers) get NO special access
-- ============================================================================

-- Enable RLS on every table
ALTER TABLE cities                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations            ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories              ENABLE ROW LEVEL SECURITY;
ALTER TABLE tours                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE attractions             ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings                ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_usages           ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts              ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials            ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings           ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers  ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_settings        ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_popup_settings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items           ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Helper: Atomic coupon usage increment (prevents race conditions)
-- ============================================================================
CREATE OR REPLACE FUNCTION increment_coupon_usage(coupon_id_input UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE coupons
  SET usage_count = usage_count + 1
  WHERE id = coupon_id_input;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ---------------------------------------------------------------------------
-- PUBLIC (anon) READ policies — only active/published data
-- ---------------------------------------------------------------------------

-- Cities, destinations, categories: public content, safe to read all
CREATE POLICY "Anon read cities"
  ON cities FOR SELECT TO anon USING (true);

CREATE POLICY "Anon read destinations"
  ON destinations FOR SELECT TO anon USING (true);

CREATE POLICY "Anon read categories"
  ON categories FOR SELECT TO anon USING (true);

-- Tours: only active tours visible to public
CREATE POLICY "Anon read active tours"
  ON tours FOR SELECT TO anon USING (active = true);

-- Attractions: all visible (no active/draft concept)
CREATE POLICY "Anon read attractions"
  ON attractions FOR SELECT TO anon USING (true);

-- Coupons: anon can only read active coupons (needed for validation)
-- NOTE: The API layer should further restrict which fields are returned
CREATE POLICY "Anon read active coupons"
  ON coupons FOR SELECT TO anon USING (active = true);

-- Blog posts: only published posts visible to public
CREATE POLICY "Anon read published blog posts"
  ON blog_posts FOR SELECT TO anon USING (status = 'published');

-- Testimonials: only approved testimonials visible to public
CREATE POLICY "Anon read approved testimonials"
  ON testimonials FOR SELECT TO anon USING (approved = true);

-- Site settings: public can read (needed for frontend config)
CREATE POLICY "Anon read site_settings"
  ON site_settings FOR SELECT TO anon USING (true);

-- Booking settings: public can read (needed for booking form config)
CREATE POLICY "Anon read booking_settings"
  ON booking_settings FOR SELECT TO anon USING (true);

-- Promo popup: only active popups visible to public
CREATE POLICY "Anon read active promo_popup_settings"
  ON promo_popup_settings FOR SELECT TO anon USING (active = true);

-- Gallery: public can read all
CREATE POLICY "Anon read gallery_items"
  ON gallery_items FOR SELECT TO anon USING (true);

-- Bookings: anon CANNOT read any bookings (PII protection)
-- (No SELECT policy for anon on bookings)

-- Newsletter: anon CANNOT read subscriber list (PII protection)
-- (No SELECT policy for anon on newsletter_subscribers)

-- Coupon usages: anon CANNOT read usage records
-- (No SELECT policy for anon on coupon_usages)

-- ---------------------------------------------------------------------------
-- PUBLIC (anon) INSERT policies — restricted writes
-- ---------------------------------------------------------------------------

-- Bookings: anon can create bookings but ONLY with safe default values
-- Prevents anon from setting status to 'confirmed' or payment_status to 'paid'
CREATE POLICY "Anon insert bookings"
  ON bookings FOR INSERT TO anon
  WITH CHECK (
    status = 'pending'
    AND payment_status = 'pending'
    AND admin_notes IS NULL
  );

-- Newsletter: anon can subscribe (insert only)
CREATE POLICY "Anon insert newsletter"
  ON newsletter_subscribers FOR INSERT TO anon
  WITH CHECK (subscribed = true);

-- Coupon usages: anon can record their own usage
CREATE POLICY "Anon insert coupon_usages"
  ON coupon_usages FOR INSERT TO anon WITH CHECK (true);

-- Newsletter: anon CANNOT update (security). Use signed unsubscribe link or Edge Function.

-- ---------------------------------------------------------------------------
-- AUTHENTICATED (admin) — only admin users get CRUD access
-- ---------------------------------------------------------------------------

-- Admin users can read ALL data (including drafts, inactive, PII)
CREATE POLICY "Admin read cities"                   ON cities                FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read destinations"             ON destinations         FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read categories"               ON categories           FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read tours"                    ON tours                FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read attractions"              ON attractions          FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read bookings"                 ON bookings             FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read coupons"                  ON coupons              FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read coupon_usages"            ON coupon_usages        FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read blog_posts"               ON blog_posts           FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read testimonials"             ON testimonials         FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read site_settings"            ON site_settings        FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read newsletter_subscribers"   ON newsletter_subscribers FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read booking_settings"         ON booking_settings     FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read promo_popup_settings"     ON promo_popup_settings FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin read gallery_items"            ON gallery_items        FOR SELECT TO authenticated USING (is_admin());

-- INSERT
CREATE POLICY "Admin insert cities"                 ON cities                FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert destinations"           ON destinations         FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert categories"             ON categories           FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert tours"                  ON tours                FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert attractions"            ON attractions          FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert bookings"               ON bookings             FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert coupons"                ON coupons              FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert coupon_usages"          ON coupon_usages        FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert blog_posts"             ON blog_posts           FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert testimonials"           ON testimonials         FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert site_settings"          ON site_settings        FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert newsletter_subscribers" ON newsletter_subscribers FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert booking_settings"       ON booking_settings     FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert promo_popup_settings"   ON promo_popup_settings FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin insert gallery_items"          ON gallery_items        FOR INSERT TO authenticated WITH CHECK (is_admin());

-- UPDATE
CREATE POLICY "Admin update cities"                 ON cities                FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update destinations"           ON destinations         FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update categories"             ON categories           FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update tours"                  ON tours                FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update attractions"            ON attractions          FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update bookings"               ON bookings             FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update coupons"                ON coupons              FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update coupon_usages"          ON coupon_usages        FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update blog_posts"             ON blog_posts           FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update testimonials"           ON testimonials         FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update site_settings"          ON site_settings        FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update newsletter_subscribers" ON newsletter_subscribers FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update booking_settings"       ON booking_settings     FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update promo_popup_settings"   ON promo_popup_settings FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin update gallery_items"          ON gallery_items        FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- DELETE
CREATE POLICY "Admin delete cities"                 ON cities                FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete destinations"           ON destinations         FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete categories"             ON categories           FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete tours"                  ON tours                FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete attractions"            ON attractions          FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete bookings"               ON bookings             FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete coupons"                ON coupons              FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete coupon_usages"          ON coupon_usages        FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete blog_posts"             ON blog_posts           FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete testimonials"           ON testimonials         FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete site_settings"          ON site_settings        FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete newsletter_subscribers" ON newsletter_subscribers FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete booking_settings"       ON booking_settings     FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete promo_popup_settings"   ON promo_popup_settings FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Admin delete gallery_items"          ON gallery_items        FOR DELETE TO authenticated USING (is_admin());

-- ============================================================================
-- 16. notifications
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        TEXT NOT NULL CHECK (type IN ('new_booking','booking_status','new_subscriber','new_testimonial','system')),
  title_en    TEXT NOT NULL,
  title_ar    TEXT NOT NULL,
  message_en  TEXT NOT NULL,
  message_ar  TEXT NOT NULL,
  link        TEXT,
  is_read     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_is_read    ON notifications (is_read);
CREATE INDEX idx_notifications_created_at ON notifications (created_at DESC);

-- RLS for notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Anon can INSERT notifications (for booking/subscribe events)
CREATE POLICY "Anon insert notifications"
  ON notifications FOR INSERT TO anon WITH CHECK (true);

-- Admin-only access (must be in admin_users table)
CREATE POLICY "Admin read notifications"   ON notifications FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admin insert notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admin update notifications" ON notifications FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin delete notifications" ON notifications FOR DELETE TO authenticated USING (is_admin());
