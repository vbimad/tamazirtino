-- ============================================================================
-- Add Transport Routes from Agadir Airport to all destinations
-- Prices per vehicle (not per person), includes fuel, parking, tolls
-- Sources: admiremorocco.com, agadirairporttransfer.com
-- ============================================================================

-- Update existing Agadir Airport → Hotel price to match market (220 MAD)
UPDATE transport_services
SET price = 220.00, duration_minutes = 30
WHERE slug = 'agadir-airport-to-hotel';

-- Update existing Hotel → Agadir Airport price to match market (220 MAD)
UPDATE transport_services
SET price = 220.00, duration_minutes = 30
WHERE slug = 'hotel-to-agadir-airport';

-- Update existing Agadir → Marrakech Airport price to match market (1200 MAD)
UPDATE transport_services
SET price = 1200.00, duration_minutes = 210
WHERE slug = 'agadir-to-marrakech-airport';

-- ============================================================================
-- New routes
-- ============================================================================

INSERT INTO transport_services (
  id, title_en, title_ar, slug, image, type,
  origin_en, origin_ar, destination_en, destination_ar,
  price, duration_minutes, max_passengers,
  description_en, description_ar,
  vehicle_type_en, vehicle_type_ar,
  is_active, featured, rating, reviews_count
) VALUES

-- 1. Agadir Airport → Aourir (Banana Village)
(
  gen_random_uuid(),
  'Agadir Airport → Aourir',
  'مطار أغادير ← أورير',
  'agadir-airport-to-aourir',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Aourir (Banana Village)',
  'أورير (قرية الموز)',
  250.00, 40, 4,
  'Private transfer from Agadir Al Massira Airport to Aourir (Banana Village). Known for its banana plantations and vibrant Tuesday souk, Aourir is a charming coastal village just 35 km north of Agadir.',
  'نقل خاص من مطار أغادير المسيرة إلى أورير (قرية الموز). تشتهر بمزارع الموز وسوقها النابض يوم الثلاثاء، أورير قرية ساحلية ساحرة تبعد 35 كم شمال أغادير.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.8, 67
),

-- 2. Agadir Airport → Tamraght
(
  gen_random_uuid(),
  'Agadir Airport → Tamraght',
  'مطار أغادير ← تامراغت',
  'agadir-airport-to-tamraght',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Tamraght',
  'تامراغت',
  300.00, 45, 4,
  'Private airport transfer to Tamraght, a popular surf village between Aourir and Taghazout. Enjoy stunning ocean views and a relaxed atmosphere. Our driver meets you at arrivals with a name sign.',
  'نقل خاص من المطار إلى تامراغت، قرية ركوب الأمواج الشهيرة بين أورير وتغازوت. استمتع بإطلالات بحرية خلابة وأجواء هادئة. سائقنا يقابلك في صالة الوصول بلافتة باسمك.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.7, 89
),

-- 3. Agadir Airport → Taghazout
(
  gen_random_uuid(),
  'Agadir Airport → Taghazout',
  'مطار أغادير ← تغازوت',
  'agadir-airport-to-taghazout',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Taghazout',
  'تغازوت',
  300.00, 50, 4,
  'Comfortable private transfer from Agadir Airport to Taghazout, Morocco''s premier surf town. Famous for its world-class waves, colorful village and laid-back vibe. Door-to-door service with luggage assistance.',
  'نقل خاص مريح من مطار أغادير إلى تغازوت، عاصمة ركوب الأمواج في المغرب. تشتهر بأمواجها العالمية وقريتها الملونة وأجوائها الهادئة. خدمة من الباب إلى الباب مع المساعدة في الأمتعة.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, true, 4.9, 203
),

-- 4. Agadir Airport → Imi Ouaddar
(
  gen_random_uuid(),
  'Agadir Airport → Imi Ouaddar',
  'مطار أغادير ← إمي وادار',
  'agadir-airport-to-imi-ouaddar',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Imi Ouaddar',
  'إمي وادار',
  400.00, 70, 4,
  'Private transfer from Agadir Airport to Imi Ouaddar, a peaceful coastal village north of Taghazout. Perfect for travelers seeking a quieter beach experience away from the crowds.',
  'نقل خاص من مطار أغادير إلى إمي وادار، قرية ساحلية هادئة شمال تغازوت. مثالية للمسافرين الباحثين عن تجربة شاطئية أكثر هدوءً بعيداً عن الزحام.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.6, 34
),

-- 5. Agadir Airport → Paradise Valley
(
  gen_random_uuid(),
  'Agadir Airport → Paradise Valley',
  'مطار أغادير ← وادي الجنة',
  'agadir-airport-to-paradise-valley',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Paradise Valley',
  'وادي الجنة',
  750.00, 75, 4,
  'Private transfer from Agadir Airport to Paradise Valley, a stunning natural oasis with turquoise rock pools hidden in the Atlas Mountains. The drive itself offers breathtaking views of the Moroccan countryside.',
  'نقل خاص من مطار أغادير إلى وادي الجنة، واحة طبيعية خلابة مع برك صخرية فيروزية مخبأة في جبال الأطلس. الطريق نفسه يوفر مناظر خلابة للريف المغربي.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, true, 4.9, 127
),

-- 6. Agadir Airport → Taroudant
(
  gen_random_uuid(),
  'Agadir Airport → Taroudant',
  'مطار أغادير ← تارودانت',
  'agadir-airport-to-taroudant',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'intercity',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Taroudant',
  'تارودانت',
  600.00, 70, 4,
  'Private transfer from Agadir Airport to Taroudant, known as "Little Marrakech" for its impressive red-walled medina and vibrant souks. A must-visit for those seeking authentic Moroccan culture without the crowds.',
  'نقل خاص من مطار أغادير إلى تارودانت، المعروفة بـ "مراكش الصغيرة" لأسوارها الحمراء المهيبة وأسواقها النابضة بالحياة. وجهة لا بد من زيارتها لمن يبحث عن الثقافة المغربية الأصيلة.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.7, 58
),

-- 7. Agadir Airport → Imsouane
(
  gen_random_uuid(),
  'Agadir Airport → Imsouane',
  'مطار أغادير ← إمسوان',
  'agadir-airport-to-imsouane',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'airport_transfer',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Imsouane',
  'إمسوان',
  800.00, 105, 4,
  'Private transfer from Agadir Airport to Imsouane, a hidden gem fishing village famous for its incredibly long right-hand wave. Perfect for surfers and anyone seeking an unspoiled coastal escape.',
  'نقل خاص من مطار أغادير إلى إمسوان، جوهرة مخفية وقرية صيد شهيرة بموجتها اليمنى الطويلة بشكل لا يصدق. مثالية لراكبي الأمواج ولكل من يبحث عن ملاذ ساحلي بكر.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, true, 4.8, 94
),

-- 8. Agadir Airport → Tiznit
(
  gen_random_uuid(),
  'Agadir Airport → Tiznit',
  'مطار أغادير ← تزنيت',
  'agadir-airport-to-tiznit',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'intercity',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Tiznit',
  'تزنيت',
  700.00, 105, 4,
  'Private transfer from Agadir Airport to Tiznit, a historic walled city famous for its silver jewelry and traditional Berber craftsmanship. The gateway to the Anti-Atlas mountains and southern Morocco.',
  'نقل خاص من مطار أغادير إلى تزنيت، مدينة تاريخية محاطة بالأسوار تشتهر بمجوهراتها الفضية وحرفها الأمازيغية التقليدية. بوابة جبال الأطلس الصغير وجنوب المغرب.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.6, 42
),

-- 9. Agadir Airport → Mirleft
(
  gen_random_uuid(),
  'Agadir Airport → Mirleft',
  'مطار أغادير ← ميرلفت',
  'agadir-airport-to-mirleft',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'intercity',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Mirleft',
  'ميرلفت',
  1000.00, 135, 4,
  'Private transfer from Agadir Airport to Mirleft, a stunning clifftop village with dramatic beaches and rock formations. One of Morocco''s best-kept secrets for beach lovers and adventure seekers.',
  'نقل خاص من مطار أغادير إلى ميرلفت، قرية خلابة على قمة المنحدرات مع شواطئ مذهلة وتشكيلات صخرية فريدة. واحدة من أفضل الأسرار المحفوظة في المغرب لعشاق الشاطئ والمغامرة.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.8, 76
),

-- 10. Agadir Airport → Sidi Ifni
(
  gen_random_uuid(),
  'Agadir Airport → Sidi Ifni',
  'مطار أغادير ← سيدي إفني',
  'agadir-airport-to-sidi-ifni',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'intercity',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Sidi Ifni',
  'سيدي إفني',
  1300.00, 165, 4,
  'Private transfer from Agadir Airport to Sidi Ifni, a charming Art Deco coastal town with Spanish colonial architecture. Known for its dramatic ocean views, Legzira beach, and unique cultural heritage.',
  'نقل خاص من مطار أغادير إلى سيدي إفني، مدينة ساحلية ساحرة بطراز آرت ديكو وعمارة استعمارية إسبانية. تشتهر بإطلالاتها البحرية المذهلة وشاطئ لكزيرة وتراثها الثقافي الفريد.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.7, 38
),

-- 11. Agadir Airport → Sidi Kaouki
(
  gen_random_uuid(),
  'Agadir Airport → Sidi Kaouki',
  'مطار أغادير ← سيدي كاوكي',
  'agadir-airport-to-sidi-kaouki',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'intercity',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Sidi Kaouki',
  'سيدي كاوكي',
  950.00, 195, 4,
  'Private transfer from Agadir Airport to Sidi Kaouki, a windswept beach village near Essaouira. A paradise for windsurfers and kitesurfers, offering an authentic and tranquil Moroccan beach experience.',
  'نقل خاص من مطار أغادير إلى سيدي كاوكي، قرية شاطئية بالقرب من الصويرة. جنة لراكبي الأمواج والطائرات الورقية، تقدم تجربة شاطئية مغربية أصيلة وهادئة.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, false, 4.6, 29
),

-- 12. Agadir Airport → Essaouira
(
  gen_random_uuid(),
  'Agadir Airport → Essaouira',
  'مطار أغادير ← الصويرة',
  'agadir-airport-to-essaouira',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
  'intercity',
  'Agadir Al Massira Airport',
  'مطار أغادير المسيرة',
  'Essaouira',
  'الصويرة',
  900.00, 180, 4,
  'Private transfer from Agadir Airport to Essaouira, the charming "Wind City of Africa". Explore its UNESCO-listed medina, vibrant port, and world-famous music scene. Comfortable drive along the scenic Atlantic coast.',
  'نقل خاص من مطار أغادير إلى الصويرة، "مدينة الرياح" الساحرة. استكشف مدينتها القديمة المصنفة من اليونسكو وميناءها النابض بالحياة ومشهدها الموسيقي العالمي. رحلة مريحة على طول الساحل الأطلسي الخلاب.',
  'Private Sedan / SUV',
  'سيارة سيدان / SUV خاصة',
  true, true, 4.8, 145
);
