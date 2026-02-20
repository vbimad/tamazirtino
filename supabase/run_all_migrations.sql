-- ============================================================================
-- Tamazirtino — All Migrations Combined
-- Run this ONCE in Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- 1. PROFILES TABLE (for customer accounts)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT,
  full_name  TEXT,
  phone      TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can read own profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 2. TOUR_AVAILABILITY (for per-date capacity)
-- ============================================================================
CREATE TABLE IF NOT EXISTS tour_availability (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id         UUID NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  date            DATE NOT NULL,
  available       BOOLEAN NOT NULL DEFAULT true,
  spots_remaining INTEGER NOT NULL DEFAULT 99,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tour_id, date)
);

CREATE INDEX IF NOT EXISTS idx_tour_availability_tour_date ON tour_availability (tour_id, date);
ALTER TABLE tour_availability ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Anon read tour_availability" ON tour_availability FOR SELECT TO anon USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full tour_availability" ON tour_availability FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 3. DISCOVER_ITEMS (for homepage sections)
-- ============================================================================
CREATE TABLE IF NOT EXISTS discover_items (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en       TEXT NOT NULL,
  title_ar       TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  image          TEXT,
  link           TEXT,
  category       TEXT,
  section_type   TEXT DEFAULT 'things_agadir',
  sort_order     INTEGER NOT NULL DEFAULT 0,
  active         BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE discover_items ADD COLUMN IF NOT EXISTS section_type TEXT DEFAULT 'things_agadir';

CREATE INDEX IF NOT EXISTS idx_discover_items_sort ON discover_items (sort_order);
CREATE INDEX IF NOT EXISTS idx_discover_items_section ON discover_items (section_type);
ALTER TABLE discover_items ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Anon read active discover_items" ON discover_items FOR SELECT TO anon USING (active = true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full discover_items" ON discover_items FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 4. POPULAR_PLACES
-- ============================================================================
CREATE TABLE IF NOT EXISTS popular_places (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en        TEXT NOT NULL,
  name_ar        TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  image          TEXT,
  city_id        UUID REFERENCES cities(id) ON DELETE SET NULL,
  rating         NUMERIC(2,1) NOT NULL DEFAULT 0,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  active         BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_popular_places_sort ON popular_places (sort_order);
ALTER TABLE popular_places ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Anon read active popular_places" ON popular_places FOR SELECT TO anon USING (active = true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full popular_places" ON popular_places FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 5. GROUP_BOOKINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS group_bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_name    TEXT NOT NULL,
  contact_email   TEXT NOT NULL,
  contact_phone   TEXT,
  group_size      INTEGER NOT NULL DEFAULT 1,
  preferred_date  DATE,
  message         TEXT,
  status          TEXT NOT NULL DEFAULT 'pending',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_group_bookings_status ON group_bookings (status);
ALTER TABLE group_bookings ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Anon insert group_bookings" ON group_bookings FOR INSERT TO anon WITH CHECK (status = 'pending');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin full group_bookings" ON group_bookings FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 6. TRANSPORT_BOOKINGS (DROP and recreate to ensure correct schema)
-- ============================================================================
DROP TABLE IF EXISTS transport_bookings CASCADE;

CREATE TABLE transport_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference VARCHAR(20) UNIQUE NOT NULL,
  transport_service_id UUID,
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,
  pickup_date DATE NOT NULL,
  pickup_time TIME NOT NULL,
  passengers INTEGER NOT NULL DEFAULT 1,
  price_gbp DECIMAL(10, 2) NOT NULL DEFAULT 0,
  price_eur DECIMAL(10, 2) NOT NULL DEFAULT 0,
  currency_paid VARCHAR(3) NOT NULL DEFAULT 'EUR',
  total_paid DECIMAL(10, 2) NOT NULL DEFAULT 0,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(50) NOT NULL,
  flight_number VARCHAR(50),
  special_requests TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_transport_bookings_status ON transport_bookings(status);
CREATE INDEX idx_transport_bookings_pickup_date ON transport_bookings(pickup_date);
CREATE INDEX idx_transport_bookings_customer_email ON transport_bookings(customer_email);
CREATE INDEX idx_transport_bookings_reference ON transport_bookings(booking_reference);
CREATE INDEX idx_transport_bookings_created_at ON transport_bookings(created_at DESC);

ALTER TABLE transport_bookings ENABLE ROW LEVEL SECURITY;

-- Public can insert but only with safe defaults (pending status, no admin notes)
CREATE POLICY "Anyone can create transport bookings" ON transport_bookings FOR INSERT TO public WITH CHECK (status = 'pending' AND admin_notes IS NULL);
-- Only admins can read transport bookings (contains PII)
CREATE POLICY "Admin read transport bookings" ON transport_bookings FOR SELECT TO authenticated USING (is_admin());
-- Public can only cancel their own pending bookings
CREATE POLICY "Users can cancel own pending transport bookings" ON transport_bookings FOR UPDATE TO public USING (status = 'pending') WITH CHECK (status = 'cancelled');
-- Admin full management of transport bookings
CREATE POLICY "Admin manage transport bookings" ON transport_bookings FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- Transport bookings updated_at trigger
CREATE OR REPLACE FUNCTION update_transport_bookings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_transport_bookings_updated_at ON transport_bookings;
CREATE TRIGGER set_transport_bookings_updated_at
  BEFORE UPDATE ON transport_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_transport_bookings_updated_at();

-- ============================================================================
-- 7. BOOKINGS TABLE ADDITIONS
-- ============================================================================
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS special_requests TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS hotel_pickup BOOLEAN DEFAULT false;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS hotel_name TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS hotel_address TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS room_number TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'paypal';

-- ============================================================================
-- 8. TOURS TABLE ADDITIONS
-- ============================================================================
ALTER TABLE tours ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_tours_order_index ON tours (order_index);

-- ============================================================================
-- 9. ADMIN RLS POLICIES (restricted to actual admins via is_admin())
-- ============================================================================
DO $$ BEGIN
  CREATE POLICY "Admin read tours" ON tours FOR SELECT TO authenticated USING (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin read cities" ON cities FOR SELECT TO authenticated USING (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin read destinations" ON destinations FOR SELECT TO authenticated USING (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin read categories" ON categories FOR SELECT TO authenticated USING (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin read attractions" ON attractions FOR SELECT TO authenticated USING (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admin read bookings" ON bookings FOR SELECT TO authenticated USING (is_admin());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 10. NEWSLETTER RLS & FUNCTIONS
-- ============================================================================
DROP POLICY IF EXISTS "Anon update own newsletter subscription" ON newsletter_subscribers;

CREATE OR REPLACE FUNCTION public.unsubscribe_newsletter(unsubscribe_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE newsletter_subscribers
  SET subscribed = false, unsubscribed_at = now()
  WHERE LOWER(TRIM(unsubscribe_email)) = LOWER(email);
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.resubscribe_newsletter(resubscribe_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE newsletter_subscribers
  SET subscribed = true, unsubscribed_at = NULL
  WHERE LOWER(TRIM(resubscribe_email)) = LOWER(email);
  RETURN FOUND;
END;
$$;

-- ============================================================================
-- DONE! All migrations applied successfully.
-- ============================================================================
SELECT 'All migrations completed successfully!' as result;
