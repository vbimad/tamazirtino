-- ============================================================================
-- Moroccan Cities Seed Data
-- Based on fallbackServices from HeroSection.tsx
-- Run this against your Supabase project's SQL editor.
-- ============================================================================

-- Add featured column to cities table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cities' AND column_name = 'featured'
  ) THEN
    ALTER TABLE cities ADD COLUMN featured BOOLEAN NOT NULL DEFAULT false;
    CREATE INDEX idx_cities_featured ON cities (featured);
  END IF;
END $$;

-- ============================================================================
-- INSERT Moroccan Cities
-- Using Unsplash images for each city
-- ============================================================================

INSERT INTO cities (
  id,
  name_en,
  name_ar,
  slug,
  image,
  services,
  rating,
  tours_count,
  description_en,
  description_ar,
  featured,
  is_active
) VALUES
-- Marrakech - The Red City
(
  gen_random_uuid(),
  'Marrakech',
  'مراكش',
  'marrakech',
  'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&q=80',
  ARRAY['Jemaa el-Fnaa Tours', 'Majorelle Garden Visit', 'Desert Safari', 'Hot Air Balloon'],
  4.8,
  145,
  'Marrakech, the vibrant Red City, captivates visitors with its historic medina, stunning palaces, and the famous Jemaa el-Fnaa square. Experience the magic of snake charmers, spice markets, and traditional riads.',
  'مراكش، المدينة الحمراء النابضة بالحياة، تأسر الزوار بمدينتها التاريخية وقصورها المذهلة وساحة جامع الفنا الشهيرة. استمتع بسحر حواة الثعابين وأسواق التوابل والرياضات التقليدية.',
  true,
  true
),
-- Casablanca - The Economic Capital
(
  gen_random_uuid(),
  'Casablanca',
  'الدار البيضاء',
  'casablanca',
  'https://images.unsplash.com/photo-1577147443647-81856d5751ba?w=800&q=80',
  ARRAY['Hassan II Mosque Tour', 'Corniche Walk', 'Old Medina Exploration', 'Rick''s Cafe Visit'],
  4.6,
  98,
  'Casablanca, Morocco''s largest city and economic hub, blends modernity with tradition. Home to the magnificent Hassan II Mosque, one of the largest mosques in the world, and a vibrant coastal corniche.',
  'الدار البيضاء، أكبر مدن المغرب ومركزها الاقتصادي، تجمع بين الحداثة والتقاليد. موطن مسجد الحسن الثاني الرائع، أحد أكبر المساجد في العالم، وكورنيش ساحلي نابض بالحياة.',
  true,
  true
),
-- Fez - The Spiritual Capital
(
  gen_random_uuid(),
  'Fez',
  'فاس',
  'fez',
  'https://images.unsplash.com/photo-1549140600-78c9b8275e9d?w=800&q=80',
  ARRAY['Medina Tour', 'Tannery Visit', 'Pottery Workshop', 'Al Quaraouiyine Mosque'],
  4.9,
  127,
  'Fez, Morocco''s spiritual and cultural heart, boasts the world''s oldest university and largest car-free urban area. Lose yourself in the labyrinthine medina, a UNESCO World Heritage site.',
  'فاس، القلب الروحي والثقافي للمغرب، تفتخر بأقدم جامعة في العالم وأكبر منطقة حضرية خالية من السيارات. استكشف المدينة القديمة المتاهية، أحد مواقع التراث العالمي لليونسكو.',
  true,
  true
),
-- Chefchaouen - The Blue Pearl
(
  gen_random_uuid(),
  'Chefchaouen',
  'شفشاون',
  'chefchaouen',
  'https://images.unsplash.com/photo-1553522991-71439aa62779?w=800&q=80',
  ARRAY['Blue City Walking Tour', 'Ras El Maa Waterfall', 'Spanish Mosque Visit', 'Mountain Hiking'],
  4.9,
  86,
  'Chefchaouen, the enchanting Blue Pearl of Morocco, nestles in the Rif Mountains. Its dreamy blue-washed buildings, artisan shops, and relaxed atmosphere make it a photographer''s paradise.',
  'شفشاون، اللؤلؤة الزرقاء الساحرة في المغرب، تقع في جبال الريف. مبانيها الزرقاء الحالمة ومحلات الحرفيين وأجوائها المريحة تجعلها جنة للمصورين.',
  true,
  true
),
-- Essaouira - The Wind City
(
  gen_random_uuid(),
  'Essaouira',
  'الصويرة',
  'essaouira',
  'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800&q=80',
  ARRAY['Beach Activities', 'Medina Tour', 'Fishing Port Visit', 'Kitesurfing Lessons'],
  4.7,
  73,
  'Essaouira, the charming coastal fortress city, is famous for its constant trade winds, making it a world-class destination for kitesurfing and windsurfing. Explore the artistic medina and fresh seafood stalls.',
  'الصويرة، مدينة القلعة الساحلية الساحرة، مشهورة برياحها التجارية المستمرة، مما يجعلها وجهة عالمية لركوب الأمواج بالطائرة الورقية والتزلج على الرياح. استكشف المدينة الفنية وأكشاك المأكولات البحرية الطازجة.',
  true,
  true
),
-- Agadir - The Beach Resort
(
  gen_random_uuid(),
  'Agadir',
  'أكادير',
  'agadir',
  'https://images.unsplash.com/photo-1596627116790-af6f46dddbae?w=800&q=80',
  ARRAY['Beach Relaxation', 'Souk al-Had', 'Agadir Oufella Ruins', 'Surfing Lessons'],
  4.5,
  64,
  'Agadir, Morocco''s premier beach resort, offers golden sandy beaches, modern amenities, and year-round sunshine. Perfect for relaxation, water sports, and exploring the nearby Atlas Mountains.',
  'أكادير، منتجع الشاطئ الأول في المغرب، يقدم شواطئ رملية ذهبية ومرافق حديثة وأشعة شمس على مدار السنة. مثالي للاسترخاء والرياضات المائية واستكشاف جبال الأطلس القريبة.',
  true,
  true
),
-- Tangier - Gateway to Africa
(
  gen_random_uuid(),
  'Tangier',
  'طنجة',
  'tangier',
  'https://images.unsplash.com/photo-1559767180-f8010e278437?w=800&q=80',
  ARRAY['Caves of Hercules', 'Cap Spartel', 'Kasbah Museum', 'Mediterranean Beach'],
  4.6,
  52,
  'Tangier, the legendary gateway between Africa and Europe, has inspired artists and writers for centuries. Discover the mysterious Caves of Hercules, the historic Kasbah, and stunning Mediterranean views.',
  'طنجة، البوابة الأسطورية بين أفريقيا وأوروبا، ألهمت الفنانين والكتاب لعدة قرون. اكتشف مغارة هرقل الغامضة والقصبة التاريخية والإطلالات المتوسطية الخلابة.',
  true,
  true
),
-- Rabat - The Capital
(
  gen_random_uuid(),
  'Rabat',
  'الرباط',
  'rabat',
  'https://images.unsplash.com/photo-1570797197190-8e003a00c846?w=800&q=80',
  ARRAY['Hassan Tower', 'Kasbah of the Udayas', 'Royal Palace', 'Chellah Necropolis'],
  4.7,
  59,
  'Rabat, Morocco''s elegant capital, combines royal heritage with modern sophistication. Visit the iconic Hassan Tower, the picturesque Kasbah of the Udayas, and the ancient Roman ruins of Chellah.',
  'الرباط، العاصمة الأنيقة للمغرب، تجمع بين التراث الملكي والرقي الحديث. قم بزيارة صومعة حسان الشهيرة وقصبة الأوداية الخلابة والآثار الرومانية القديمة في شالة.',
  true,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en,
  name_ar = EXCLUDED.name_ar,
  image = EXCLUDED.image,
  services = EXCLUDED.services,
  rating = EXCLUDED.rating,
  tours_count = EXCLUDED.tours_count,
  description_en = EXCLUDED.description_en,
  description_ar = EXCLUDED.description_ar,
  featured = EXCLUDED.featured,
  is_active = EXCLUDED.is_active;

-- ============================================================================
-- RLS Policies for cities table (if not already exists)
-- Note: These are already defined in schema.sql, but included here for safety
-- ============================================================================

-- Check and create anon read policy
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'cities' AND policyname = 'Anon read cities'
  ) THEN
    CREATE POLICY "Anon read cities"
      ON cities FOR SELECT TO anon USING (true);
  END IF;
END $$;

-- Check and create authenticated policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'cities' AND policyname = 'Admin read cities'
  ) THEN
    CREATE POLICY "Admin read cities" ON cities FOR SELECT TO authenticated USING (is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'cities' AND policyname = 'Admin insert cities'
  ) THEN
    CREATE POLICY "Admin insert cities" ON cities FOR INSERT TO authenticated WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'cities' AND policyname = 'Admin update cities'
  ) THEN
    CREATE POLICY "Admin update cities" ON cities FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'cities' AND policyname = 'Admin delete cities'
  ) THEN
    CREATE POLICY "Admin delete cities" ON cities FOR DELETE TO authenticated USING (is_admin());
  END IF;
END $$;

-- ============================================================================
-- Verify insertion
-- ============================================================================
SELECT
  name_en,
  name_ar,
  slug,
  rating,
  tours_count,
  featured,
  is_active
FROM cities
WHERE slug IN ('marrakech', 'casablanca', 'fez', 'chefchaouen', 'essaouira', 'agadir', 'tangier', 'rabat')
ORDER BY rating DESC;
