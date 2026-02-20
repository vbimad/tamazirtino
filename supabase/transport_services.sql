-- ============================================================================
-- Transport Services Table, Seed Data, and RLS Policies
-- Run this against your Supabase project's SQL editor.
-- ============================================================================

-- ============================================================================
-- 1. Create transport_services table
-- ============================================================================
CREATE TABLE IF NOT EXISTS transport_services (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en          TEXT NOT NULL,
  title_ar          TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  image             TEXT NOT NULL,
  type              TEXT NOT NULL CHECK (type IN ('airport_transfer', 'intercity', 'private_car', 'shared_shuttle')),
  origin_en         TEXT NOT NULL,
  origin_ar         TEXT NOT NULL,
  destination_en    TEXT NOT NULL,
  destination_ar    TEXT NOT NULL,
  price             NUMERIC(10,2) NOT NULL DEFAULT 0,
  duration_minutes  INTEGER NOT NULL DEFAULT 0,
  max_passengers    INTEGER NOT NULL DEFAULT 4,
  description_en    TEXT NOT NULL DEFAULT '',
  description_ar    TEXT NOT NULL DEFAULT '',
  vehicle_type_en   TEXT NOT NULL DEFAULT 'Private Sedan / SUV',
  vehicle_type_ar   TEXT NOT NULL DEFAULT 'سيارة سيدان / SUV خاصة',
  is_active         BOOLEAN NOT NULL DEFAULT true,
  featured          BOOLEAN NOT NULL DEFAULT false,
  rating            NUMERIC(2,1) NOT NULL DEFAULT 0,
  reviews_count     INTEGER NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_transport_services_slug     ON transport_services (slug);
CREATE INDEX idx_transport_services_type     ON transport_services (type);
CREATE INDEX idx_transport_services_active   ON transport_services (is_active);
CREATE INDEX idx_transport_services_featured ON transport_services (featured);

-- ============================================================================
-- 2. Insert transport services data
-- ============================================================================
INSERT INTO transport_services (
  id,
  title_en,
  title_ar,
  slug,
  image,
  type,
  origin_en,
  origin_ar,
  destination_en,
  destination_ar,
  price,
  duration_minutes,
  max_passengers,
  description_en,
  description_ar,
  vehicle_type_en,
  vehicle_type_ar,
  is_active,
  featured,
  rating,
  reviews_count
) VALUES
-- Service 1: Agadir Airport to Hotel
(
  gen_random_uuid(),
  'Agadir Airport → Hotel',
  'مطار أغادير ← الفندق',
  'agadir-airport-to-hotel',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Your Hotel in Agadir',
  'فندقك في أغادير',
  250.00,
  30,
  4,
  'Comfortable and reliable airport transfer service from Agadir Al Massira Airport directly to your hotel in Agadir. Our professional drivers will meet you at the arrivals hall and assist with your luggage.',
  'خدمة نقل مريحة وموثوقة من مطار أغادير المسيرة مباشرة إلى فندقك في أغادير. سيقابلك سائقونا المحترفون في صالة الوصول ويساعدونك في حمل أمتعتك.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true,
  true,
  4.8,
  156
),

-- Service 2: Hotel to Agadir Airport
(
  gen_random_uuid(),
  'Hotel → Agadir Airport',
  'الفندق ← مطار أغادير',
  'hotel-to-agadir-airport',
  'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?w=800&q=80',
  'airport_transfer',
  'Your Hotel in Agadir',
  'فندقك في أغادير',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  250.00,
  30,
  4,
  'Hassle-free transfer from your hotel in Agadir to Agadir Al Massira Airport. We monitor flight schedules and ensure you arrive at the airport with plenty of time for your departure.',
  'نقل خالي من المتاعب من فندقك في أغادير إلى مطار أغادير المسيرة. نراقب جداول الرحلات ونضمن وصولك إلى المطار مع وقت كافٍ لمغادرتك.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true,
  true,
  4.9,
  142
),

-- Service 3: Agadir to Marrakech Airport
(
  gen_random_uuid(),
  'Agadir → Marrakech Airport',
  'أغادير ← مطار مراكش',
  'agadir-to-marrakech-airport',
  'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&q=80',
  'intercity',
  'Agadir City',
  'مدينة أغادير',
  'Marrakech Menara Airport',
  'مطار مراكش المنارة',
  800.00,
  180,
  4,
  'Long-distance transfer from Agadir to Marrakech Menara Airport. Travel in comfort through scenic Moroccan landscapes with our experienced drivers. Includes complimentary water and Wi-Fi.',
  'نقل لمسافات طويلة من أغادير إلى مطار مراكش المنارة. سافر براحة عبر المناظر الطبيعية المغربية الخلابة مع سائقينا ذوي الخبرة. يشمل مياه مجانية وواي فاي.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true,
  true,
  4.7,
  89
);

-- ============================================================================
-- 3. Enable Row Level Security
-- ============================================================================
ALTER TABLE transport_services ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 4. RLS Policies for transport_services
-- ============================================================================

-- ---------------------------------------------------------------------------
-- PUBLIC (anon) READ policy — only active services visible to public
-- ---------------------------------------------------------------------------
CREATE POLICY "Anon read active transport_services"
  ON transport_services FOR SELECT TO anon
  USING (is_active = true);

-- ---------------------------------------------------------------------------
-- AUTHENTICATED (admin only) — restricted CRUD access via is_admin()
-- ---------------------------------------------------------------------------

-- SELECT: Only admin users can read ALL transport services (including inactive)
CREATE POLICY "Admin read transport_services"
  ON transport_services FOR SELECT TO authenticated
  USING (is_admin());

-- INSERT: Only admin users can create new transport services
CREATE POLICY "Admin insert transport_services"
  ON transport_services FOR INSERT TO authenticated
  WITH CHECK (is_admin());

-- UPDATE: Only admin users can update any transport service
CREATE POLICY "Admin update transport_services"
  ON transport_services FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- DELETE: Only admin users can delete any transport service
CREATE POLICY "Admin delete transport_services"
  ON transport_services FOR DELETE TO authenticated
  USING (is_admin());
