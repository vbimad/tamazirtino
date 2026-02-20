-- ============================================================================
-- Missing tables used by the app (profiles, tour_availability, discover_items, popular_places, group_bookings)
-- Run after schema.sql. transport_services: use supabase/transport_services.sql separately.
-- ============================================================================

-- 1. profiles (for AuthContext - customer accounts)
CREATE TABLE IF NOT EXISTS profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT,
  full_name  TEXT,
  phone      TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Anon read profiles"
  ON profiles FOR SELECT TO anon USING (false);

-- 2. tour_availability (optional - for per-date capacity)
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

CREATE POLICY "Anon read tour_availability"
  ON tour_availability FOR SELECT TO anon USING (true);
CREATE POLICY "Admin full tour_availability"
  ON tour_availability FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 3. discover_items
CREATE TABLE IF NOT EXISTS discover_items (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en       TEXT NOT NULL,
  title_ar       TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  image          TEXT,
  link           TEXT,
  category       TEXT,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  active         BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_discover_items_sort ON discover_items (sort_order);
ALTER TABLE discover_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon read active discover_items"
  ON discover_items FOR SELECT TO anon USING (active = true);
CREATE POLICY "Admin full discover_items"
  ON discover_items FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 4. popular_places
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

CREATE POLICY "Anon read active popular_places"
  ON popular_places FOR SELECT TO anon USING (active = true);
CREATE POLICY "Admin full popular_places"
  ON popular_places FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 5. group_bookings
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

CREATE POLICY "Anon insert group_bookings"
  ON group_bookings FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Anon read group_bookings"
  ON group_bookings FOR SELECT TO anon USING (false);
CREATE POLICY "Admin full group_bookings"
  ON group_bookings FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
