-- ============================================================================
-- Taghazout City & Tours - SEO Optimized for Google Rankings
-- Run this in Supabase SQL Editor
-- ============================================================================

-- First, add Taghazout as a destination
INSERT INTO destinations (
  name_en, name_ar, slug, image, description_en, description_ar,
  featured, rating, activities_count, reviews_count, travelers_count
) VALUES (
  'Taghazout',
  'تغازوت',
  'taghazout',
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=800&q=80',
  'Taghazout is a charming surf village on Morocco''s Atlantic coast, known for its world-class waves, laid-back atmosphere, and stunning beaches. This bohemian paradise offers the perfect blend of adventure activities, traditional Berber culture, and breathtaking coastal scenery.',
  'تغازوت قرية ساحلية ساحرة على ساحل المغرب الأطلسي، تشتهر بأمواجها العالمية وأجوائها الهادئة وشواطئها الخلابة. هذه الجنة البوهيمية تقدم مزيجاً مثالياً من أنشطة المغامرة والثقافة الأمازيغية التقليدية والمناظر الساحلية الخلابة.',
  true,
  4.9,
  21,
  1250,
  8500
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en,
  description_en = EXCLUDED.description_en,
  activities_count = EXCLUDED.activities_count;

-- Add Taghazout as a city
INSERT INTO cities (
  name_en, name_ar, slug, image, description_en, description_ar, featured, rating, tours_count
) VALUES (
  'Taghazout',
  'تغازوت',
  'taghazout',
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=800&q=80',
  'Taghazout is Morocco''s premier surf destination and adventure hub, offering unique experiences from quad biking to camel rides along pristine beaches.',
  'تغازوت هي الوجهة الأولى لركوب الأمواج والمغامرات في المغرب، تقدم تجارب فريدة من ركوب الدراجات الرباعية إلى ركوب الجمال على الشواطئ البكر.',
  true,
  4.9,
  21
) ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en,
  tours_count = EXCLUDED.tours_count;

-- Get Taghazout city_id for tours
DO $$
DECLARE
  taghazout_city_id UUID;
BEGIN
  SELECT id INTO taghazout_city_id FROM cities WHERE slug = 'taghazout';

  -- ============================================================================
  -- ADVENTURE TOURS
  -- ============================================================================

  -- 1. Quad Bike Adventure Tour
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Quad Bike Adventure Tour in Taghazout - Atlas Mountains & Berber Villages',
    'جولة الدراجات الرباعية في تغازوت - جبال الأطلس والقرى الأمازيغية',
    'quad-bike-adventure-taghazout-atlas-mountains',
    'Experience the thrill of quad biking through the stunning landscapes of Taghazout! This exciting 2.5-hour adventure takes you through Atlas Mountain trails, ancient Argan forests, and traditional Berber villages. Enjoy panoramic views of the countryside and Atlantic Ocean, and conclude with authentic Moroccan mint tea and snacks with local families. Perfect for adventure seekers and nature lovers. No driving license required - minimum age 16 to drive.',
    'استمتع بإثارة ركوب الدراجات الرباعية عبر المناظر الطبيعية الخلابة في تغازوت! هذه المغامرة المثيرة لمدة ساعتين ونصف تأخذك عبر مسارات جبال الأطلس وغابات الأرغان القديمة والقرى الأمازيغية التقليدية. استمتع بالمناظر البانورامية للريف والمحيط الأطلسي، واختتم بالشاي المغربي الأصيل والوجبات الخفيفة مع العائلات المحلية.',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    25, 2.5, 'hours', taghazout_city_id,
    4.9, 456, 'BESTSELLER', true, true,
    '{"Hotel pickup & drop-off", "Professional guide", "1.5 hours quad biking", "Quad bike rental", "Helmet & goggles", "Moroccan mint tea & snacks"}',
    '{"Personal expenses", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 2. Buggy Tour
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Buggy Tour Taghazout - Explore Berber Villages & Banana Plantations',
    'جولة العربات في تغازوت - استكشف القرى الأمازيغية ومزارع الموز',
    'buggy-tour-taghazout-berber-villages',
    'Drive powerful buggies through the breathtaking landscapes around Taghazout! This 2.5-hour adventure takes you through traditional Berber villages, lush banana plantations, and scenic Atlas Mountain terrain. Experience the thrill of off-road driving with panoramic views of the Atlantic coast. Perfect for families and friends seeking an adrenaline-pumping experience. No driving license required - minimum age 16.',
    'قد عربات قوية عبر المناظر الطبيعية الخلابة حول تغازوت! هذه المغامرة لمدة ساعتين ونصف تأخذك عبر القرى الأمازيغية التقليدية ومزارع الموز الخضراء وتضاريس جبال الأطلس الخلابة.',
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&q=80',
    65, 2.5, 'hours', taghazout_city_id,
    4.8, 324, 'POPULAR', true, true,
    '{"Hotel pickup & drop-off", "Professional guide", "Safety gear", "Per-person buggy", "Mint tea & snacks"}',
    '{"Personal expenses"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 3. Camel Ride Beach Tour
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Camel Ride on Taghazout Beach - Sunset Experience',
    'ركوب الجمال على شاطئ تغازوت - تجربة الغروب',
    'camel-ride-taghazout-beach-sunset',
    'Experience a magical camel ride along the golden sands of Taghazout Beach with stunning Atlantic Ocean views. This 2-hour adventure offers the perfect blend of traditional Moroccan culture and natural beauty. Choose between morning or sunset sessions for the most photogenic light. Feel the gentle rhythm of the camel''s gait as you create unforgettable memories along Morocco''s most beautiful coastline.',
    'استمتع بتجربة ركوب الجمال السحرية على الرمال الذهبية لشاطئ تغازوت مع مناظر خلابة للمحيط الأطلسي. هذه المغامرة لمدة ساعتين تقدم المزيج المثالي من الثقافة المغربية التقليدية والجمال الطبيعي.',
    'https://images.unsplash.com/photo-1548199569-3e1c6aa8f469?w=800&q=80',
    20, 2, 'hours', taghazout_city_id,
    4.9, 567, 'TOP RATED', true, true,
    '{"Hotel pickup & drop-off", "1 hour guided camel ride", "Experienced guide", "Mint tea & snacks"}',
    '{"Tips", "Personal photos"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 4. Horse Riding Beach Tour
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Horse Riding in Taghazout - Beach & Sunset Adventure',
    'ركوب الخيل في تغازوت - مغامرة الشاطئ والغروب',
    'horse-riding-taghazout-beach-sunset',
    'Discover the stunning coastline of Taghazout on horseback! This 2-hour beach riding experience offers breathtaking views of the Atlantic Ocean as you gallop through golden sand dunes. Perfect for both beginners and experienced riders, with well-trained horses and professional guides. Choose the sunset session for an unforgettable romantic experience.',
    'اكتشف الساحل الخلاب لتغازوت على ظهر الخيل! هذه التجربة لمدة ساعتين تقدم مناظر خلابة للمحيط الأطلسي وأنت تعدو عبر الكثبان الرملية الذهبية.',
    'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=800&q=80',
    25, 2, 'hours', taghazout_city_id,
    4.8, 289, 'POPULAR', false, true,
    '{"Hotel pickup & drop-off", "1 hour guided horse ride", "Professional guide"}',
    '{"Food and drinks", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 5. Sandboarding Adventure
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Sandboarding Adventure from Taghazout - Timlalin Dunes Experience',
    'مغامرة التزلج على الرمال من تغازوت - تجربة كثبان تيملالين',
    'sandboarding-taghazout-timlalin-dunes',
    'Experience the thrill of sandboarding at the spectacular Timlalin Dunes, where the Sahara meets the Atlantic Ocean! This 5-hour adventure includes a scenic coastal drive, a stop at the famous Banana Village for mint tea, and unlimited sandboarding on 30-meter dunes. Perfect for all skill levels with equipment and instruction provided. Capture incredible photos of golden dunes against the ocean backdrop.',
    'استمتع بإثارة التزلج على الرمال في كثبان تيملالين المذهلة، حيث تلتقي الصحراء بالمحيط الأطلسي! هذه المغامرة لمدة 5 ساعات تشمل جولة ساحلية خلابة ووقفة في قرية الموز الشهيرة.',
    'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80',
    35, 5, 'hours', taghazout_city_id,
    4.9, 412, 'ADVENTURE', true, true,
    '{"Hotel pickup & drop-off", "Professional guide", "Sandboarding equipment", "Instruction", "Mint tea & water", "Canyon visits"}',
    '{"Lunch", "Personal expenses"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 6. Boat Trip
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Boat Trip from Taghazout - Swimming, Fishing & Fresh Seafood Lunch',
    'رحلة بالقارب من تغازوت - السباحة والصيد وغداء المأكولات البحرية',
    'boat-trip-taghazout-fishing-swimming',
    'Escape to the crystal-clear waters of Agadir Bay on this 4.5-hour boat adventure! Enjoy swimming, sunbathing, and fishing with provided equipment. Watch local fishermen at work and savor a freshly prepared hot lunch served on board. The perfect way to experience Morocco''s stunning Atlantic coastline away from the tourist crowds.',
    'انطلق إلى المياه الصافية لخليج أغادير في هذه المغامرة البحرية لمدة 4.5 ساعات! استمتع بالسباحة والتشمس والصيد مع المعدات المقدمة.',
    'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
    50, 4.5, 'hours', taghazout_city_id,
    4.8, 345, 'POPULAR', true, true,
    '{"Hotel pickup & drop-off", "Lunch on board", "Soft drinks", "Fishing equipment", "Swimming time"}',
    '{"Alcoholic drinks", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 7. Hot Air Balloon
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Hot Air Balloon Ride from Taghazout - Atlas Mountains Sunrise Flight',
    'رحلة المنطاد من تغازوت - رحلة شروق الشمس فوق جبال الأطلس',
    'hot-air-balloon-taghazout-atlas-sunrise',
    'Soar above the majestic Atlas Mountains on an unforgettable hot air balloon experience! This 5-hour adventure begins with early morning pickup for a spectacular sunrise flight. Witness panoramic views of the Atlantic Ocean, Atlas Mountains, and traditional Berber villages from a bird''s-eye perspective. Conclude with a traditional Berber breakfast in an authentic tent.',
    'حلق فوق جبال الأطلس الشامخة في تجربة منطاد لا تُنسى! تبدأ هذه المغامرة لمدة 5 ساعات باستقبال مبكر لرحلة شروق الشمس المذهلة.',
    'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800&q=80',
    225, 5, 'hours', taghazout_city_id,
    5.0, 189, 'PREMIUM', true, true,
    '{"Hotel pickup & drop-off", "1 hour balloon flight", "Traditional Berber breakfast", "Flight certificate"}',
    '{"Personal expenses", "Photos/videos"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- ============================================================================
  -- NATURE & CULTURE TOURS
  -- ============================================================================

  -- 8. Paradise Valley
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Paradise Valley Day Trip from Taghazout - Natural Pools & Atlas Mountains',
    'رحلة وادي الجنة من تغازوت - البرك الطبيعية وجبال الأطلس',
    'paradise-valley-taghazout-natural-pools',
    'Discover the hidden oasis of Paradise Valley, nestled in the foothills of the High Atlas Mountains! This 5-hour excursion takes you through scenic mountain drives to reach natural swimming pools surrounded by lush palm groves and dramatic gorges. Swim in crystal-clear organic pools, explore canyons, and visit an argan cooperative. Small group sizes ensure an intimate experience away from the crowds.',
    'اكتشف واحة وادي الجنة المخفية، الواقعة في سفوح جبال الأطلس الكبير! هذه الرحلة لمدة 5 ساعات تأخذك عبر مسارات جبلية خلابة للوصول إلى البرك الطبيعية.',
    'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80',
    18, 5, 'hours', taghazout_city_id,
    4.9, 678, 'BESTSELLER', true, true,
    '{"Hotel pickup & drop-off", "Professional guide", "Botanic garden visit", "Paradise Valley access", "Swimming time"}',
    '{"Food and beverages", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 9. Cooking Class
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Moroccan Cooking Class in Taghazout - Learn to Make Traditional Tajine',
    'دروس الطبخ المغربي في تغازوت - تعلم صنع الطاجين التقليدي',
    'moroccan-cooking-class-taghazout-tajine',
    'Master the art of Moroccan cuisine in this hands-on cooking experience! Set in an elegant botanical garden, this 4.5-hour class teaches you to prepare the iconic Tajine dish using authentic ingredients and traditional techniques. Learn the secrets of Moroccan spices, prepare mint tea the traditional way, and enjoy the delicious meal you create. A perfect cultural immersion experience.',
    'أتقن فن المطبخ المغربي في هذه التجربة العملية للطبخ! في حديقة نباتية أنيقة، يعلمك هذا الفصل لمدة 4.5 ساعات تحضير طبق الطاجين الشهير.',
    'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=800&q=80',
    50, 4.5, 'hours', taghazout_city_id,
    4.9, 234, 'CULTURAL', true, true,
    '{"Hotel pickup & drop-off", "Chef instructor", "All ingredients", "Cooking equipment", "Lunch (your creation)", "Mint tea & fruits"}',
    '{"Personal expenses"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 10. Crocoparc
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Crocoparc Tour from Taghazout - Morocco''s Largest Crocodile Park',
    'جولة كروكوبارك من تغازوت - أكبر حديقة تماسيح في المغرب',
    'crocoparc-tour-taghazout-crocodile-park',
    'Visit Morocco''s largest crocodile park, home to over 300 Nile crocodiles and rare desert species! This 3.5-hour excursion includes entrance to the stunning botanical gardens featuring anacondas, pythons, tortoises, and iguanas. Explore 5 different areas, witness feeding demonstrations, and learn about these fascinating reptiles. Perfect for families and wildlife enthusiasts.',
    'زر أكبر حديقة تماسيح في المغرب، موطن لأكثر من 300 تمساح نيلي وأنواع صحراوية نادرة! هذه الرحلة لمدة 3.5 ساعات تشمل الدخول إلى الحدائق النباتية المذهلة.',
    'https://images.unsplash.com/photo-1564541539878-ce9e46300253?w=800&q=80',
    30, 3.5, 'hours', taghazout_city_id,
    4.7, 456, 'FAMILY', true, true,
    '{"Hotel pickup & drop-off", "Entrance tickets", "Up to 3 hours free time"}',
    '{"Food and drinks", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- ============================================================================
  -- DAY TRIPS
  -- ============================================================================

  -- 11. Marrakech Day Trip
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Marrakech Day Trip from Taghazout - Explore the Red City',
    'رحلة يومية إلى مراكش من تغازوت - استكشف المدينة الحمراء',
    'marrakech-day-trip-from-taghazout',
    'Discover the magic of Marrakech on this comprehensive full-day excursion from Taghazout! Explore the historic Medina, marvel at the iconic Koutoubia Mosque, and immerse yourself in the vibrant energy of Jemaa el-Fna square. Experience snake charmers, street performers, traditional souks, and local artisans. Includes guided walking tour and free time for shopping and exploration.',
    'اكتشف سحر مراكش في هذه الرحلة اليومية الشاملة من تغازوت! استكشف المدينة القديمة التاريخية، وتأمل مسجد الكتبية الشهير، وانغمس في الطاقة النابضة لساحة جامع الفنا.',
    'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80',
    35, 14, 'hours', taghazout_city_id,
    4.8, 567, 'POPULAR', true, true,
    '{"Hotel pickup & drop-off", "Air-conditioned transport", "Guided walking tour", "Monument visits", "Free exploration time"}',
    '{"Food and drinks", "Shopping", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 12. Essaouira Day Trip
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Essaouira Day Trip from Taghazout - UNESCO Heritage Coastal City',
    'رحلة يومية إلى الصويرة من تغازوت - مدينة التراث العالمي الساحلية',
    'essaouira-day-trip-from-taghazout-unesco',
    'Explore the enchanting coastal city of Essaouira, a UNESCO World Heritage site! This 11-hour excursion combines stunning coastal scenery, rich history, and vibrant culture. Visit the historic medina, fishing port, and Skala de la Ville fortifications. Enjoy free time for shopping and fresh seafood. Stop to see the famous Argan goats climbing trees along the scenic coastal route.',
    'استكشف مدينة الصويرة الساحلية الساحرة، موقع التراث العالمي لليونسكو! هذه الرحلة لمدة 11 ساعة تجمع بين المناظر الساحلية الخلابة والتاريخ الغني والثقافة النابضة.',
    'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800&q=80',
    35, 11, 'hours', taghazout_city_id,
    4.9, 489, 'UNESCO', true, true,
    '{"Hotel pickup & drop-off", "Air-conditioned transport", "Guided walking tour", "Medina visit", "Port visit", "Free time"}',
    '{"Food and drinks", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 13. Legzira Beach Trip
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Legzira Beach & Tiznit Day Trip from Taghazout - Red Cliffs Adventure',
    'رحلة شاطئ لكزيرة وتزنيت من تغازوت - مغامرة المنحدرات الحمراء',
    'legzira-beach-tiznit-trip-taghazout',
    'Discover the spectacular red cliffs and natural arches of Legzira Beach, one of Morocco''s most photogenic locations! This 9-hour adventure combines the stunning beach with a visit to Tiznit, the historic walled city famous for its traditional silver jewelry. Enjoy swimming, relaxation, and an oceanview lunch. Stop at a traditional pottery house to observe local craftsmen.',
    'اكتشف المنحدرات الحمراء المذهلة والأقواس الطبيعية لشاطئ لكزيرة، أحد أكثر المواقع جمالاً في المغرب! هذه المغامرة لمدة 9 ساعات تجمع بين الشاطئ المذهل وزيارة تزنيت.',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    65, 9, 'hours', taghazout_city_id,
    4.8, 345, 'SCENIC', true, true,
    '{"Hotel pickup & drop-off", "Air-conditioned transport", "Guide", "Moroccan lunch", "Tiznit & Legzira visits"}',
    '{"Beverages", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 14. Taroudant & Tiout Trip
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Taroudant & Tiout Oasis Day Trip from Taghazout - Little Marrakech',
    'رحلة تارودانت وواحة تيوت من تغازوت - مراكش الصغيرة',
    'taroudant-tiout-oasis-trip-taghazout',
    'Explore the "Grandmother of Marrakech" on this cultural day trip! Visit Taroudant''s ancient 11th-century walls, vibrant souks, and traditional markets. Continue to Tiout''s palm oasis with its historic kasbah and 3,000 palm trees. Enjoy a traditional lunch and optional donkey ride through the oasis. See the famous Argan goats climbing trees along the way.',
    'استكشف "جدة مراكش" في هذه الرحلة الثقافية اليومية! زر أسوار تارودانت القديمة من القرن الحادي عشر والأسواق النابضة والأسواق التقليدية.',
    'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800&q=80',
    35, 9, 'hours', taghazout_city_id,
    4.7, 278, 'CULTURAL', true, true,
    '{"Hotel pickup & drop-off", "Air-conditioned transport", "Guide", "Lunch (tajine & couscous)", "Mint tea & fruits"}',
    '{"Optional donkey ride", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 15. Agadir City Tour
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Agadir City Tour from Taghazout - Kasbah, Marina & Souk El Had',
    'جولة مدينة أغادير من تغازوت - القصبة والمارينا وسوق الأحد',
    'agadir-city-tour-from-taghazout',
    'Discover the highlights of Agadir on this comprehensive city tour! Visit the historic Kasbah ruins with panoramic city views, explore the modern Marina, and experience the vibrant Souk El Had - Morocco''s largest covered market. Learn about the city''s history and reconstruction after the 1960 earthquake. Perfect introduction to Morocco''s premier beach resort city.',
    'اكتشف معالم أغادير في هذه الجولة الشاملة! زر أطلال القصبة التاريخية مع المناظر البانورامية للمدينة، واستكشف المارينا الحديثة، وتجول في سوق الأحد النابض.',
    'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80',
    25, 5, 'hours', taghazout_city_id,
    4.6, 234, 'CITY TOUR', false, true,
    '{"Hotel pickup & drop-off", "Air-conditioned transport", "Guide", "Kasbah visit", "Marina visit", "Souk El Had visit"}',
    '{"Food and drinks", "Shopping", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 16. Sand Dunes & Paradise Valley Combo
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes, is_combo, combo_original_value
  ) VALUES (
    'Sand Dunes & Paradise Valley Combo from Taghazout - Full Day Adventure',
    'كومبو الكثبان الرملية ووادي الجنة من تغازوت - مغامرة يوم كامل',
    'sand-dunes-paradise-valley-combo-taghazout',
    'Experience the best of both worlds in this epic full-day combo tour! Start with sandboarding at the spectacular Timlalin Dunes where the desert meets the ocean, then continue to Paradise Valley''s natural swimming pools nestled in the Atlas Mountains. This unique combination offers desert thrills and mountain serenity in one unforgettable day.',
    'استمتع بأفضل ما في العالمين في هذه الجولة الكومبو الملحمية ليوم كامل! ابدأ بالتزلج على الرمال في كثبان تيملالين المذهلة ثم تابع إلى البرك الطبيعية في وادي الجنة.',
    'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80',
    55, 8, 'hours', taghazout_city_id,
    4.9, 189, 'COMBO', true, true,
    '{"Hotel pickup & drop-off", "Professional guide", "Sandboarding equipment", "Paradise Valley access", "Mint tea", "Light snacks"}',
    '{"Lunch", "Tips"}',
    true, 70
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 17. Dolphin World Visit
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Dolphin World from Taghazout - Interactive Marine Experience',
    'عالم الدلافين من تغازوت - تجربة بحرية تفاعلية',
    'dolphin-world-taghazout-marine-experience',
    'Get up close with dolphins at Morocco''s premier marine park! This family-friendly excursion offers interactive shows, educational exhibits, and the opportunity to learn about marine conservation. Watch amazing dolphin and sea lion performances, explore aquariums, and create unforgettable memories with these intelligent creatures.',
    'اقترب من الدلافين في أفضل حديقة بحرية في المغرب! هذه الرحلة المناسبة للعائلات تقدم عروضاً تفاعلية ومعارض تعليمية وفرصة للتعرف على الحفاظ على البيئة البحرية.',
    'https://images.unsplash.com/photo-1607153333879-c174d265f1d2?w=800&q=80',
    40, 4, 'hours', taghazout_city_id,
    4.7, 345, 'FAMILY', true, true,
    '{"Hotel pickup & drop-off", "Entrance tickets", "Shows access", "Free time in park"}',
    '{"Food and drinks", "Photos with dolphins", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 18. Souss Massa National Park
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Souss Massa National Park Safari from Taghazout - Wildlife Adventure',
    'سفاري محمية سوس ماسة من تغازوت - مغامرة الحياة البرية',
    'souss-massa-national-park-safari-taghazout',
    'Explore one of Morocco''s most important nature reserves on this wildlife safari! Souss Massa National Park is home to the endangered Northern Bald Ibis, flamingos, and diverse bird species. Drive through varied ecosystems from sand dunes to wetlands, spot wildlife, and learn about conservation efforts. Perfect for nature lovers and birdwatchers.',
    'استكشف إحدى أهم المحميات الطبيعية في المغرب في هذه السفاري! محمية سوس ماسة الوطنية هي موطن لطائر أبو منجل الأصلع المهدد بالانقراض وطيور الفلامنجو.',
    'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80',
    45, 5, 'hours', taghazout_city_id,
    4.6, 156, 'NATURE', false, true,
    '{"Hotel pickup & drop-off", "4x4 vehicle", "Professional guide", "Park entrance", "Binoculars"}',
    '{"Food and drinks", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 19. Souk El Had Shopping Tour
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Souk El Had Shopping Tour from Taghazout - Authentic Moroccan Market',
    'جولة التسوق في سوق الأحد من تغازوت - السوق المغربي الأصيل',
    'souk-el-had-shopping-tour-taghazout',
    'Experience the vibrant chaos of Souk El Had, Morocco''s largest covered market with over 6,000 shops! Navigate through colorful stalls selling spices, argan products, leather goods, traditional clothing, and local produce. Your local guide helps you discover hidden gems, negotiate prices, and understand Moroccan market culture. Perfect for shopaholics and culture enthusiasts.',
    'استمتع بفوضى سوق الأحد النابضة، أكبر سوق مغطى في المغرب مع أكثر من 6000 متجر! تنقل بين الأكشاك الملونة التي تبيع التوابل ومنتجات الأرغان.',
    'https://images.unsplash.com/photo-1531501410720-c8d437636169?w=800&q=80',
    20, 4, 'hours', taghazout_city_id,
    4.5, 234, 'SHOPPING', false, true,
    '{"Hotel pickup & drop-off", "Local guide", "Market navigation", "Bargaining tips"}',
    '{"Purchases", "Food and drinks", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 20. Sunset Quad & Camel Combo
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes, is_combo, combo_original_value
  ) VALUES (
    'Sunset Quad Bike & Camel Ride Combo in Taghazout',
    'كومبو الدراجة الرباعية وركوب الجمال عند الغروب في تغازوت',
    'sunset-quad-camel-combo-taghazout',
    'The ultimate Taghazout sunset experience! Combine the thrill of quad biking through Berber villages with a peaceful camel ride along the beach as the sun sets over the Atlantic. This 4-hour combo tour offers the perfect balance of adventure and relaxation, with stunning photo opportunities and traditional mint tea to end the day.',
    'أفضل تجربة غروب في تغازوت! اجمع بين إثارة الدراجات الرباعية عبر القرى الأمازيغية وركوب الجمال الهادئ على الشاطئ مع غروب الشمس فوق الأطلسي.',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    40, 4, 'hours', taghazout_city_id,
    4.9, 267, 'COMBO', true, true,
    '{"Hotel pickup & drop-off", "Quad bike rental", "Camel ride", "Safety equipment", "Guide", "Mint tea & snacks"}',
    '{"Personal expenses", "Tips"}',
    true, 50
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

  -- 21. Small Desert Trip (Massa)
  INSERT INTO tours (
    title_en, title_ar, slug, description_en, description_ar,
    image, price, duration, duration_unit, city_id,
    rating, reviews_count, badge, featured, active,
    includes, excludes
  ) VALUES (
    'Small Desert Experience from Taghazout - Massa Dunes Adventure',
    'تجربة الصحراء الصغيرة من تغازوت - مغامرة كثبان ماسة',
    'small-desert-massa-dunes-taghazout',
    'Experience a taste of the Sahara without the long journey! The Massa dunes offer an authentic desert experience just hours from Taghazout. Enjoy camel riding, sandboarding, and stunning sunset views over golden dunes. This half-day adventure is perfect for those with limited time who want to experience Morocco''s desert landscapes.',
    'استمتع بتجربة الصحراء دون الرحلة الطويلة! كثبان ماسة تقدم تجربة صحراوية أصيلة على بعد ساعات من تغازوت.',
    'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80',
    45, 5, 'hours', taghazout_city_id,
    4.7, 189, 'DESERT', true, true,
    '{"Hotel pickup & drop-off", "Guide", "Camel ride", "Sandboarding", "Mint tea"}',
    '{"Lunch", "Tips"}'
  ) ON CONFLICT (slug) DO UPDATE SET price = EXCLUDED.price, active = true;

END $$;

-- Update city tour counts
UPDATE cities SET tours_count = (
  SELECT COUNT(*) FROM tours WHERE city_id = cities.id AND active = true
) WHERE slug = 'taghazout';

-- Verify the data
SELECT 'Taghazout Tours Added:' as status, COUNT(*) as count FROM tours
WHERE city_id = (SELECT id FROM cities WHERE slug = 'taghazout');
