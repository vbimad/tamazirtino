-- ============================================================
-- Agadir Tours - Complete SQL Import
-- 20 unique tours from Viator data
-- Run in Supabase SQL Editor
-- ============================================================

-- 1. Ensure Agadir city exists
-- If Agadir already exists, this will skip. If not, it inserts.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM cities WHERE slug = 'agadir') THEN
    INSERT INTO cities (name_en, name_ar, slug, image, featured, is_active)
    VALUES ('Agadir', 'أكادير', 'agadir', '/images/destinations/Agadir.webp', true, true);
  END IF;
END $$;

-- 2. Set default image so NOT NULL constraint is satisfied
ALTER TABLE tours ALTER COLUMN image SET DEFAULT '/images/tours/default.webp';

-- 3. Add columns if they don't exist yet
ALTER TABLE tours ADD COLUMN IF NOT EXISTS highlights_en TEXT[] DEFAULT '{}';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS highlights_ar TEXT[] DEFAULT '{}';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS includes_en TEXT[] DEFAULT '{}';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS includes_ar TEXT[] DEFAULT '{}';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS excludes_en TEXT[] DEFAULT '{}';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS excludes_ar TEXT[] DEFAULT '{}';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS reviews JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS itinerary JSONB DEFAULT '[]';
ALTER TABLE tours ADD COLUMN IF NOT EXISTS faq JSONB DEFAULT '[]';

-- ============================================================
-- TOUR 1: Jeep Safari Sahara Desert 4x4 Day Tour with Lunch
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Jeep Safari Sahara Desert 4x4 Day Tour with Lunch',
  'رحلة سفاري الصحراء بسيارة جيب 4×4 مع غداء',
  'agadir-jeep-safari-sahara-desert-4x4-lunch',
  'An immersive full-day adventure exploring Morocco''s diverse landscapes via 4x4 vehicle. Travel through Massa National Park, Atlantic coast beaches, traditional Berber villages, and the small Sahara dunes. Visit a traditional pottery workshop, explore ancient fishermen''s caves, and enjoy a traditional Berber lunch featuring tajine, couscous, seasonal fruits, and mint tea. End with panoramic views from the Atlas Mountains and the Youssef Ibn Tachfin Dam.',
  'مغامرة يوم كامل لاستكشاف المناظر الطبيعية المتنوعة في المغرب بسيارة 4×4. السفر عبر منتزه ماسة الوطني وشواطئ المحيط الأطلسي والقرى الأمازيغية التقليدية وكثبان الصحراء الصغيرة. زيارة ورشة فخار تقليدية واستكشاف كهوف الصيادين القديمة والاستمتاع بغداء أمازيغي تقليدي يضم الطاجين والكسكس والفواكه الموسمية وشاي النعناع.',
  36, 58, '8', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Bestseller', 4.6, 400, true, true, 15,
  ARRAY['Traditional pottery workshop visit', 'Atlantic coast savage beaches and fishermen caves', 'Massa National Park with flamingos and rare birds', 'Traditional Berber lunch in desert setting', 'Camel riding across captivating dunes', 'Ancient city of Tiznit with silver jewelry market', 'Dam Youssef Ibn Tachfine panoramic views'],
  ARRAY['زيارة ورشة فخار تقليدية', 'شواطئ المحيط الأطلسي البرية وكهوف الصيادين', 'منتزه ماسة الوطني مع طيور النحام والطيور النادرة', 'غداء أمازيغي تقليدي في الصحراء', 'ركوب الجمال عبر الكثبان الرملية', 'مدينة تزنيت القديمة مع سوق المجوهرات الفضية', 'إطلالات بانورامية من سد يوسف بن تاشفين'],
  ARRAY['Hotel pickup and drop-off', '4x4 Jeep transportation', 'Traditional Berber lunch (tajine, couscous, fruits, mint tea)', 'Professional tour guide', 'All entrance fees', 'Snacks throughout the tour'],
  ARRAY['الاستقبال والتوصيل من/إلى الفندق', 'النقل بسيارة جيب 4×4', 'غداء أمازيغي تقليدي (طاجين، كسكس، فواكه، شاي نعناع)', 'مرشد سياحي محترف', 'جميع رسوم الدخول', 'وجبات خفيفة طوال الرحلة'],
  ARRAY['Gratuities', 'Personal expenses', 'Drinks beyond mint tea'],
  ARRAY['الإكراميات', 'المصاريف الشخصية', 'المشروبات غير شاي النعناع']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','08:30','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Pickup from your hotel in Agadir in a comfortable 4x4 Jeep.','description_ar','الاستقبال من فندقك في أكادير بسيارة جيب 4×4 مريحة.','icon','Car'),
  jsonb_build_object('time','09:00','title_en','Pottery Workshop','title_ar','ورشة الفخار','description_en','Visit a traditional Moroccan pottery and ceramics workshop.','description_ar','زيارة ورشة فخار وخزف مغربية تقليدية.','icon','Compass'),
  jsonb_build_object('time','10:00','title_en','Atlantic Coast Beaches','title_ar','شواطئ المحيط الأطلسي','description_en','Explore savage beaches and ancient fishermen caves along the Atlantic coast.','description_ar','استكشاف الشواطئ البرية وكهوف الصيادين القديمة على ساحل المحيط الأطلسي.','icon','Sun'),
  jsonb_build_object('time','11:00','title_en','Massa National Park','title_ar','منتزه ماسة الوطني','description_en','Tour Massa National Park for birdwatching - spot flamingos, glossy ibis, and marbled ducks.','description_ar','جولة في منتزه ماسة الوطني لمشاهدة الطيور - طيور النحام وأبو منجل اللامع.','icon','Camera'),
  jsonb_build_object('time','12:30','title_en','Berber Lunch','title_ar','غداء أمازيغي','description_en','Traditional lunch at a Berber house with tajine, couscous, seasonal fruits, and fresh mint tea.','description_ar','غداء تقليدي في بيت أمازيغي مع الطاجين والكسكس والفواكه الموسمية وشاي النعناع.','icon','UtensilsCrossed'),
  jsonb_build_object('time','14:00','title_en','Mini Sahara Dunes','title_ar','كثبان الصحراء الصغيرة','description_en','Experience camel riding across captivating sand dunes in the mini Sahara.','description_ar','تجربة ركوب الجمال عبر الكثبان الرملية الآسرة في الصحراء الصغيرة.','icon','Mountain'),
  jsonb_build_object('time','15:30','title_en','Tiznit Silver City','title_ar','تزنيت مدينة الفضة','description_en','Browse the ancient city of Tiznit famous for its Berber silver jewelry market.','description_ar','تصفح مدينة تزنيت القديمة المشهورة بسوق المجوهرات الفضية الأمازيغية.','icon','Compass'),
  jsonb_build_object('time','16:30','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Comfortable return transfer to your hotel with wonderful memories.','description_ar','العودة براحة إلى فندقك مع ذكريات رائعة.','icon','Car')
) WHERE slug = 'agadir-jeep-safari-sahara-desert-4x4-lunch';

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','What type of vehicle is used?','question_ar','ما نوع السيارة المستخدمة؟','answer_en','We use comfortable 4x4 Jeep vehicles suitable for desert terrain with air conditioning.','answer_ar','نستخدم سيارات جيب 4×4 مريحة مناسبة للتضاريس الصحراوية مع تكييف.'),
  jsonb_build_object('question_en','Is lunch included?','question_ar','هل الغداء مشمول؟','answer_en','Yes, a traditional Berber lunch with tajine, couscous, seasonal fruits, and mint tea is included.','answer_ar','نعم، غداء أمازيغي تقليدي مع الطاجين والكسكس والفواكه الموسمية وشاي النعناع مشمول.'),
  jsonb_build_object('question_en','Is camel riding included?','question_ar','هل ركوب الجمال مشمول؟','answer_en','Yes, a short camel ride in the mini Sahara dunes is included in the tour.','answer_ar','نعم، ركوب جمال قصير في كثبان الصحراء الصغيرة مشمول في الرحلة.'),
  jsonb_build_object('question_en','Is this tour suitable for children?','question_ar','هل الرحلة مناسبة للأطفال؟','answer_en','Yes, this tour is family-friendly and suitable for all ages.','answer_ar','نعم، هذه الرحلة مناسبة للعائلات ولجميع الأعمار.'),
  jsonb_build_object('question_en','What should I bring?','question_ar','ماذا يجب أن أحضر؟','answer_en','Comfortable shoes, sunscreen, sunglasses, hat, camera, and a light jacket.','answer_ar','أحذية مريحة وواقي شمس ونظارات شمسية وقبعة وكاميرا وسترة خفيفة.'),
  jsonb_build_object('question_en','What is the cancellation policy?','question_ar','ما هي سياسة الإلغاء؟','answer_en','Free cancellation up to 24 hours before departure. After that, no refunds are available.','answer_ar','إلغاء مجاني حتى 24 ساعة قبل موعد الانطلاق. بعد ذلك لا يتوفر استرداد.')
) WHERE slug = 'agadir-jeep-safari-sahara-desert-4x4-lunch';

UPDATE tours SET reviews = jsonb_build_array(
  jsonb_build_object('name','Sarah M.','country','United Kingdom','country_flag','🇬🇧','rating',5,'date','2025-12-15','text_en','Fantastic tour! Lunch was the best chicken tagine and couscous we have eaten in Morocco. The guide was amazing.','text_ar','رحلة رائعة! كان الغداء أفضل طاجين دجاج وكسكس أكلناه في المغرب. المرشد كان مذهلاً.'),
  jsonb_build_object('name','Thomas B.','country','Germany','country_flag','🇩🇪','rating',5,'date','2025-11-20','text_en','Excellent value for money. The desert landscapes were breathtaking and the Berber lunch was authentic.','text_ar','قيمة ممتازة مقابل المال. المناظر الصحراوية كانت خلابة والغداء الأمازيغي كان أصيلاً.'),
  jsonb_build_object('name','Marie L.','country','France','country_flag','🇫🇷','rating',4,'date','2025-10-08','text_en','Great day trip with lots of different activities. The camel ride was a highlight for the kids.','text_ar','رحلة يوم رائعة مع أنشطة متنوعة. ركوب الجمال كان أفضل جزء للأطفال.')
) WHERE slug = 'agadir-jeep-safari-sahara-desert-4x4-lunch';

-- ============================================================
-- TOUR 2: Essaouira Full-Day Trip from Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Essaouira Full-Day Trip from Agadir',
  'رحلة يوم كامل إلى الصويرة من أكادير',
  'agadir-essaouira-full-day-trip',
  'Discover the history, culture, and unique heritage of Essaouira, the charming Portuguese coastal town. Travel through the Atlas foothills stopping to see the famous tree-climbing goats and visit an argan oil women''s cooperative. Explore the UNESCO-listed Medina, the Skala sea bastion with its Portuguese ramparts, the bustling fishing port, and the historic Jewish quarter. Enjoy free time to wander the souks and galleries of this artistic seaside city.',
  'اكتشف تاريخ وثقافة وتراث الصويرة الفريد، المدينة الساحلية البرتغالية الساحرة. السفر عبر سفوح جبال الأطلس مع التوقف لرؤية الماعز الشهيرة التي تتسلق أشجار الأركان وزيارة تعاونية نسائية لزيت الأركان. استكشاف المدينة القديمة المصنفة من اليونسكو وقلعة سقالة البحرية بأسوارها البرتغالية وميناء الصيد النابض بالحياة والحي اليهودي التاريخي.',
  43, 55, '12', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Popular', 4.3, 144, true, true, 20,
  ARRAY['Famous tree-climbing goats photo stop', 'Argan oil cooperative visit', 'UNESCO World Heritage Medina exploration', 'Portuguese ramparts and Skala fortress', 'Bustling fishing port', 'Free time to explore independently'],
  ARRAY['محطة تصوير الماعز المتسلقة للأشجار', 'زيارة تعاونية زيت الأركان', 'استكشاف المدينة القديمة المصنفة من اليونسكو', 'الأسوار البرتغالية وقلعة سقالة', 'ميناء الصيد النابض بالحياة', 'وقت حر للاستكشاف'],
  ARRAY['Hotel pickup and drop-off (Agadir and Taghazout)', 'Air-conditioned transport', 'Licensed local guide', 'Argan oil cooperative visit', 'Guided Medina tour'],
  ARRAY['الاستقبال والتوصيل (أكادير وتاغازوت)', 'نقل بسيارة مكيفة', 'مرشد محلي مرخص', 'زيارة تعاونية زيت الأركان', 'جولة مرشدة في المدينة القديمة'],
  ARRAY['Lunch (guide recommends restaurants)', 'Personal shopping', 'Gratuities'],
  ARRAY['الغداء (المرشد يوصي بمطاعم)', 'التسوق الشخصي', 'الإكراميات']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','07:20','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Early morning pickup from your hotel in Agadir or Taghazout.','description_ar','الاستقبال في الصباح الباكر من فندقك في أكادير أو تاغازوت.','icon','Car'),
  jsonb_build_object('time','08:30','title_en','Goats on Trees','title_ar','الماعز على الأشجار','description_en','Stop to photograph the famous goats climbing argan trees - a unique Moroccan sight.','description_ar','توقف لتصوير الماعز الشهيرة التي تتسلق أشجار الأركان - مشهد مغربي فريد.','icon','Camera'),
  jsonb_build_object('time','09:00','title_en','Argan Oil Cooperative','title_ar','تعاونية زيت الأركان','description_en','Visit a women cooperative to learn about traditional argan oil production.','description_ar','زيارة تعاونية نسائية للتعرف على إنتاج زيت الأركان التقليدي.','icon','Compass'),
  jsonb_build_object('time','10:30','title_en','Essaouira Medina Tour','title_ar','جولة في مدينة الصويرة','description_en','Guided tour of the UNESCO-listed Medina, Skala fortress, and Portuguese ramparts.','description_ar','جولة مرشدة في المدينة القديمة المصنفة من اليونسكو وقلعة سقالة والأسوار البرتغالية.','icon','Map'),
  jsonb_build_object('time','11:30','title_en','Fishing Port','title_ar','ميناء الصيد','description_en','Visit the bustling fishing port and watch fishermen bring in their daily catch.','description_ar','زيارة ميناء الصيد النابض بالحياة ومشاهدة الصيادين يجلبون صيدهم اليومي.','icon','Compass'),
  jsonb_build_object('time','12:30','title_en','Free Time & Lunch','title_ar','وقت حر وغداء','description_en','Free time to explore, shop in the souks, and enjoy lunch at a recommended restaurant.','description_ar','وقت حر للاستكشاف والتسوق في الأسواق والاستمتاع بالغداء في مطعم موصى به.','icon','UtensilsCrossed'),
  jsonb_build_object('time','15:00','title_en','Return Journey','title_ar','رحلة العودة','description_en','Depart Essaouira for the scenic 3-hour drive back to Agadir.','description_ar','المغادرة من الصويرة في رحلة العودة الخلابة إلى أكادير.','icon','Car')
) WHERE slug = 'agadir-essaouira-full-day-trip';

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','How long is the drive to Essaouira?','question_ar','كم تستغرق الرحلة إلى الصويرة؟','answer_en','The drive is approximately 3 hours each way through beautiful Atlas foothill scenery.','answer_ar','الرحلة تستغرق حوالي 3 ساعات في كل اتجاه عبر مناظر سفوح الأطلس الجميلة.'),
  jsonb_build_object('question_en','Is lunch included?','question_ar','هل الغداء مشمول؟','answer_en','Lunch is not included but your guide will recommend excellent local restaurants in Essaouira.','answer_ar','الغداء غير مشمول لكن مرشدك سيوصي بمطاعم محلية ممتازة في الصويرة.'),
  jsonb_build_object('question_en','How much free time do we get in Essaouira?','question_ar','كم من الوقت الحر نحصل عليه في الصويرة؟','answer_en','You will have approximately 2-3 hours of free time to explore, shop, and eat at your leisure.','answer_ar','ستحصل على حوالي 2-3 ساعات من الوقت الحر للاستكشاف والتسوق وتناول الطعام.'),
  jsonb_build_object('question_en','What is the cancellation policy?','question_ar','ما هي سياسة الإلغاء؟','answer_en','Free cancellation up to 24 hours before departure for a full refund.','answer_ar','إلغاء مجاني حتى 24 ساعة قبل موعد الانطلاق لاسترداد كامل.')
) WHERE slug = 'agadir-essaouira-full-day-trip';

UPDATE tours SET reviews = jsonb_build_array(
  jsonb_build_object('name','Jessica W.','country','United States','country_flag','🇺🇸','rating',5,'date','2025-11-10','text_en','Essaouira is absolutely stunning! The guide was knowledgeable and the goats in trees were hilarious.','text_ar','الصويرة مذهلة! المرشد كان على دراية واسعة والماعز على الأشجار كانت مضحكة.'),
  jsonb_build_object('name','Elena R.','country','Spain','country_flag','🇪🇸','rating',4,'date','2025-10-25','text_en','Beautiful city, worth the long drive. The medina is charming and the seafood is incredible.','text_ar','مدينة جميلة تستحق الرحلة الطويلة. المدينة القديمة ساحرة والمأكولات البحرية رائعة.')
) WHERE slug = 'agadir-essaouira-full-day-trip';

-- ============================================================
-- TOUR 3: Marrakech Day Trip from Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Marrakech Day Trip from Agadir',
  'رحلة يوم كامل إلى مراكش من أكادير',
  'agadir-marrakech-day-trip',
  'Visit the vibrant city of Marrakech on a guided day trip from Agadir. Explore the Old City, marvel at the Koutoubia Mosque and its beautiful gardens, visit the stunning Bahia Palace, wander through the legendary Djemaa el-Fna square with its snake charmers and storytellers, and lose yourself in the colorful souks of the Medina. Includes visits to artisan workshops and a traditional mint tea ceremony.',
  'زيارة مدينة مراكش النابضة بالحياة في رحلة يوم مرشدة من أكادير. استكشاف المدينة القديمة والإعجاب بمسجد الكتبية وحدائقه الجميلة وزيارة قصر الباهية المذهل والتجول في ساحة جامع الفنا الأسطورية مع مروضي الأفاعي والحكواتيين والضياع في الأسواق الملونة للمدينة. تشمل زيارات لورش الحرفيين وحفل شاي النعناع التقليدي.',
  45, 60, '14', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Popular', 4.3, 472, true, true, 20,
  ARRAY['Koutoubia Mosque and gardens', 'Bahia Palace visit', 'Djemaa el-Fna square', 'Medina souks exploration', 'Artisan workshops', 'Mint tea ceremony'],
  ARRAY['مسجد الكتبية وحدائقه', 'زيارة قصر الباهية', 'ساحة جامع الفنا', 'استكشاف أسواق المدينة', 'ورش الحرفيين', 'حفل شاي النعناع'],
  ARRAY['Hotel pickup and drop-off', 'Air-conditioned transport', 'Licensed tour guide', 'Bahia Palace entrance fee', 'Mint tea ceremony'],
  ARRAY['الاستقبال والتوصيل من/إلى الفندق', 'نقل بسيارة مكيفة', 'مرشد سياحي مرخص', 'رسم دخول قصر الباهية', 'حفل شاي النعناع'],
  ARRAY['Lunch', 'Some entrance fees', 'Personal shopping', 'Gratuities'],
  ARRAY['الغداء', 'بعض رسوم الدخول', 'التسوق الشخصي', 'الإكراميات']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','07:00','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Early morning departure from Agadir for the 3-hour scenic drive to Marrakech.','description_ar','المغادرة في الصباح الباكر من أكادير في رحلة 3 ساعات إلى مراكش.','icon','Car'),
  jsonb_build_object('time','10:00','title_en','Koutoubia Mosque','title_ar','مسجد الكتبية','description_en','Arrive in Marrakech and visit the iconic Koutoubia Mosque and its gardens.','description_ar','الوصول إلى مراكش وزيارة مسجد الكتبية الشهير وحدائقه.','icon','Compass'),
  jsonb_build_object('time','11:00','title_en','Bahia Palace','title_ar','قصر الباهية','description_en','Tour the stunning 19th-century Bahia Palace with its intricate mosaics and gardens.','description_ar','جولة في قصر الباهية المذهل من القرن 19 بفسيفسائه الدقيقة وحدائقه.','icon','Camera'),
  jsonb_build_object('time','12:30','title_en','Medina Souks','title_ar','أسواق المدينة','description_en','Explore the colorful souks, visit artisan workshops, and enjoy a mint tea ceremony.','description_ar','استكشاف الأسواق الملونة وزيارة ورش الحرفيين والاستمتاع بحفل شاي النعناع.','icon','Map'),
  jsonb_build_object('time','14:00','title_en','Lunch & Free Time','title_ar','غداء ووقت حر','description_en','Free time for lunch and independent exploration of the medina.','description_ar','وقت حر للغداء والاستكشاف المستقل في المدينة.','icon','UtensilsCrossed'),
  jsonb_build_object('time','16:00','title_en','Djemaa el-Fna','title_ar','ساحة جامع الفنا','description_en','Experience the legendary square with its performers, snake charmers, and food stalls.','description_ar','تجربة الساحة الأسطورية مع المؤدين ومروضي الأفاعي وأكشاك الطعام.','icon','Music'),
  jsonb_build_object('time','17:00','title_en','Return to Agadir','title_ar','العودة إلى أكادير','description_en','Depart for the return journey to Agadir, arriving around 9 PM.','description_ar','المغادرة في رحلة العودة إلى أكادير مع الوصول حوالي الساعة 9 مساءً.','icon','Car')
) WHERE slug = 'agadir-marrakech-day-trip';

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','How long is the drive to Marrakech?','question_ar','كم تستغرق الرحلة إلى مراكش؟','answer_en','The drive is approximately 3 hours each way via the highway.','answer_ar','الرحلة تستغرق حوالي 3 ساعات في كل اتجاه عبر الطريق السريع.'),
  jsonb_build_object('question_en','What time do we return?','question_ar','متى نعود؟','answer_en','We typically return to Agadir around 8-9 PM depending on traffic.','answer_ar','نعود عادة إلى أكادير حوالي الساعة 8-9 مساءً حسب حركة المرور.'),
  jsonb_build_object('question_en','Is lunch included?','question_ar','هل الغداء مشمول؟','answer_en','Lunch is not included but you have free time to eat at local restaurants. Your guide can recommend places.','answer_ar','الغداء غير مشمول لكن لديك وقت حر لتناول الطعام. مرشدك يمكنه التوصية بأماكن.'),
  jsonb_build_object('question_en','What is the cancellation policy?','question_ar','ما هي سياسة الإلغاء؟','answer_en','Free cancellation up to 24 hours before departure for a full refund.','answer_ar','إلغاء مجاني حتى 24 ساعة قبل موعد الانطلاق لاسترداد كامل.')
) WHERE slug = 'agadir-marrakech-day-trip';

-- ============================================================
-- TOUR 4: Sandboarding Experience from Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Sandboarding Guided Experience from Agadir',
  'تجربة التزلج على الرمال من أكادير',
  'agadir-sandboarding-experience',
  'Experience the thrill of sandboarding on the beachfront dunes of Tamri, just outside Agadir. Your guide will show you the ropes and help you glide down the stunning Saharan sand dunes with the Atlantic Ocean as your backdrop. The tour includes a scenic drive along the coast passing hidden surf spots, followed by a visit to a local Berber family home for traditional breakfast with mint tea.',
  'عش تجربة إثارة التزلج على الرمال على كثبان شاطئ تامري خارج أكادير. سيعلمك المرشد الأساسيات ويساعدك على الانزلاق فوق كثبان الصحراء المذهلة مع المحيط الأطلسي كخلفية. تشمل الرحلة قيادة ذات مناظر خلابة على طول الساحل مع زيارة عائلة أمازيغية محلية لتناول فطور تقليدي مع شاي النعناع.',
  35, 48, '4', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Adventure', 4.9, 120, true, true, 12,
  ARRAY['Glide down Saharan sand dunes at Tamri', 'Scenic ocean and dune views', 'Traditional Berber breakfast', 'Cultural village visit', 'Suitable for all skill levels'],
  ARRAY['الانزلاق على كثبان تامري الرملية', 'مناظر المحيط والكثبان الخلابة', 'فطور أمازيغي تقليدي', 'زيارة قرية ثقافية', 'مناسب لجميع المستويات'],
  ARRAY['Hotel pickup and drop-off', 'Sandboard equipment and instruction', 'Traditional Berber breakfast', 'Mint tea and snacks', 'Visit to local Berber family home'],
  ARRAY['الاستقبال والتوصيل', 'معدات وتعليم التزلج على الرمال', 'فطور أمازيغي تقليدي', 'شاي نعناع ووجبات خفيفة', 'زيارة بيت عائلة أمازيغية'],
  ARRAY['Gratuities', 'Personal expenses'],
  ARRAY['الإكراميات', 'المصاريف الشخصية']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','09:00','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Pickup from your hotel in Agadir or Taghazout.','description_ar','الاستقبال من فندقك في أكادير أو تاغازوت.','icon','Car'),
  jsonb_build_object('time','09:30','title_en','Coastal Drive','title_ar','القيادة الساحلية','description_en','Scenic drive along the Atlantic coast passing hidden surf spots and Berber villages.','description_ar','قيادة ذات مناظر خلابة على طول ساحل الأطلسي مع قرى أمازيغية.','icon','Mountain'),
  jsonb_build_object('time','10:00','title_en','Sandboarding','title_ar','التزلج على الرمال','description_en','Arrive at Tamri dunes for sandboarding instruction and practice on the stunning dunes.','description_ar','الوصول إلى كثبان تامري للتعلم والتدرب على التزلج على الرمال المذهلة.','icon','Sun'),
  jsonb_build_object('time','11:30','title_en','Berber Village Visit','title_ar','زيارة قرية أمازيغية','description_en','Visit a local Berber family for traditional breakfast with mint tea and snacks.','description_ar','زيارة عائلة أمازيغية لتناول فطور تقليدي مع شاي النعناع.','icon','Coffee'),
  jsonb_build_object('time','12:30','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Comfortable return transfer to your hotel.','description_ar','العودة براحة إلى فندقك.','icon','Car')
) WHERE slug = 'agadir-sandboarding-experience';

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','Do I need experience?','question_ar','هل أحتاج خبرة؟','answer_en','No experience needed! Our guide provides full instruction suitable for beginners.','answer_ar','لا تحتاج خبرة! مرشدنا يقدم تعليمات كاملة مناسبة للمبتدئين.'),
  jsonb_build_object('question_en','What should I wear?','question_ar','ماذا يجب أن أرتدي؟','answer_en','Comfortable clothes, closed shoes, and sunscreen. Avoid sandals as the sand can get hot.','answer_ar','ملابس مريحة وأحذية مغلقة وواقي شمس. تجنب الصنادل لأن الرمل قد يكون ساخناً.'),
  jsonb_build_object('question_en','Is it safe for children?','question_ar','هل هو آمن للأطفال؟','answer_en','Yes, sandboarding is safe for children aged 6 and above with parental supervision.','answer_ar','نعم، التزلج على الرمال آمن للأطفال من سن 6 سنوات فما فوق مع إشراف الوالدين.'),
  jsonb_build_object('question_en','What is the cancellation policy?','question_ar','ما هي سياسة الإلغاء؟','answer_en','Free cancellation up to 24 hours before departure for a full refund.','answer_ar','إلغاء مجاني حتى 24 ساعة قبل موعد الانطلاق لاسترداد كامل.')
) WHERE slug = 'agadir-sandboarding-experience';

-- ============================================================
-- TOUR 5: Sunset Camel Ride in Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Sunset Camel Ride in Agadir with Tea and Cakes',
  'ركوب الجمال عند الغروب في أكادير مع شاي وحلويات',
  'agadir-sunset-camel-ride',
  'Ride on the back of a Moroccan camel at sunset from a ranch near the king''s palace in Agadir. Choose your camel and ride through eucalyptus trees toward the Souss River where you may spot flamingos. Enjoy the golden sunset over the dunes before returning to the ranch for traditional Moroccan mint tea and cakes.',
  'اركب جملاً مغربياً عند الغروب من مزرعة قرب قصر الملك في أكادير. اختر جملك واركب عبر أشجار الكينا نحو نهر سوس حيث قد ترى طيور النحام. استمتع بغروب الشمس الذهبي فوق الكثبان قبل العودة إلى المزرعة لتناول شاي النعناع المغربي التقليدي والحلويات.',
  20, 28, '2', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  NULL, 4.7, 171, false, true, 15,
  ARRAY['Sunset camel ride', 'Eucalyptus forest trail', 'Souss River flamingo spotting', 'Traditional mint tea and cakes', 'Ranch near the king palace'],
  ARRAY['ركوب الجمال عند الغروب', 'مسار غابة الكينا', 'مشاهدة طيور النحام في نهر سوس', 'شاي نعناع تقليدي وحلويات', 'مزرعة قرب قصر الملك'],
  ARRAY['Hotel pickup and drop-off', '1-hour guided camel ride', 'Professional tour guide', 'Moroccan mint tea and cakes'],
  ARRAY['الاستقبال والتوصيل', 'ساعة ركوب جمال مع مرشد', 'مرشد سياحي محترف', 'شاي نعناع مغربي وحلويات'],
  ARRAY['Gratuities', 'Personal expenses'],
  ARRAY['الإكراميات', 'المصاريف الشخصية']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','17:00','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Pickup from your hotel for a 10-minute drive to the camel ranch.','description_ar','الاستقبال من فندقك لرحلة 10 دقائق إلى مزرعة الجمال.','icon','Car'),
  jsonb_build_object('time','17:15','title_en','Meet Your Camel','title_ar','لقاء جملك','description_en','Arrive at the ranch near the king palace and select your camel for the ride.','description_ar','الوصول إلى المزرعة قرب قصر الملك واختيار جملك للرحلة.','icon','Compass'),
  jsonb_build_object('time','17:30','title_en','Sunset Ride','title_ar','رحلة الغروب','description_en','Ride through eucalyptus trees to the Souss River, spotting flamingos and enjoying the golden sunset.','description_ar','الركوب عبر أشجار الكينا إلى نهر سوس ومشاهدة طيور النحام والاستمتاع بالغروب الذهبي.','icon','Sun'),
  jsonb_build_object('time','18:15','title_en','Tea & Cakes','title_ar','شاي وحلويات','description_en','Return to the ranch for traditional Moroccan mint tea and cakes.','description_ar','العودة إلى المزرعة لتناول شاي النعناع المغربي التقليدي والحلويات.','icon','Coffee'),
  jsonb_build_object('time','18:45','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Transfer back to your hotel.','description_ar','التوصيل إلى فندقك.','icon','Car')
) WHERE slug = 'agadir-sunset-camel-ride';

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','How long is the actual camel ride?','question_ar','كم تستغرق رحلة ركوب الجمال؟','answer_en','The camel ride is approximately 1 hour through the forest to the river and back.','answer_ar','رحلة ركوب الجمال حوالي ساعة واحدة عبر الغابة إلى النهر والعودة.'),
  jsonb_build_object('question_en','Is it suitable for beginners?','question_ar','هل هي مناسبة للمبتدئين؟','answer_en','Absolutely! No experience is needed. The camels are gentle and well-trained.','answer_ar','بالتأكيد! لا تحتاج خبرة. الجمال لطيفة ومدربة جيداً.'),
  jsonb_build_object('question_en','Can children ride?','question_ar','هل يمكن للأطفال الركوب؟','answer_en','Yes, children can ride with an adult on the same camel.','answer_ar','نعم، يمكن للأطفال الركوب مع شخص بالغ على نفس الجمل.'),
  jsonb_build_object('question_en','What is the cancellation policy?','question_ar','ما هي سياسة الإلغاء؟','answer_en','Free cancellation up to 24 hours before departure.','answer_ar','إلغاء مجاني حتى 24 ساعة قبل موعد الانطلاق.')
) WHERE slug = 'agadir-sunset-camel-ride';

-- ============================================================
-- TOUR 6: Quad Biking Tour in Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Quad Biking Adventure Tour in Agadir',
  'جولة مغامرة الدراجات الرباعية في أكادير',
  'agadir-quad-biking-adventure',
  'No experience necessary for this thrilling quad biking adventure through the dunes and countryside of Agadir. Your guide provides a comprehensive safety briefing, then leads you through rural areas past camel herds, sandy dunes, lush forests, and Berber villages. Includes a break at a local residence for traditional Moroccan mint tea and snacks. Cover 30-50 km of scenic terrain.',
  'لا تحتاج خبرة لهذه المغامرة المثيرة بالدراجات الرباعية عبر الكثبان والريف في أكادير. يقدم مرشدك إحاطة سلامة شاملة ثم يقودك عبر مناطق ريفية مروراً بقطعان الجمال والكثبان الرملية والغابات والقرى الأمازيغية. يشمل استراحة في منزل محلي لشاي النعناع التقليدي والوجبات الخفيفة.',
  30, 40, '3', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Adventure', 4.8, 201, true, true, 10,
  ARRAY['Atlas Mountains and Berber village exploration', 'Countryside panoramic views', 'Atlantic Ocean vistas', 'Traditional Berber tea break', 'No experience required', 'Beginners welcome - minimum age 16'],
  ARRAY['استكشاف جبال الأطلس والقرى الأمازيغية', 'مناظر بانورامية للريف', 'إطلالات على المحيط الأطلسي', 'استراحة شاي أمازيغي تقليدي', 'لا تحتاج خبرة', 'المبتدئون مرحب بهم - الحد الأدنى 16 سنة'],
  ARRAY['Hotel pickup and drop-off', 'ATV quad bike per person', 'Safety gear (helmet, goggles, dust cover)', 'Professional guide', 'Moroccan mint tea with snacks'],
  ARRAY['الاستقبال والتوصيل', 'دراجة رباعية لكل شخص', 'معدات سلامة (خوذة، نظارات، غطاء غبار)', 'مرشد محترف', 'شاي نعناع مغربي مع وجبات خفيفة'],
  ARRAY['Gratuities', 'Meals beyond tea/snacks'],
  ARRAY['الإكراميات', 'الوجبات غير الشاي والوجبات الخفيفة']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','09:00','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Pickup and transfer to the quad biking base.','description_ar','الاستقبال والنقل إلى قاعدة الدراجات الرباعية.','icon','Car'),
  jsonb_build_object('time','09:30','title_en','Safety Briefing','title_ar','إحاطة السلامة','description_en','Comprehensive safety briefing and equipment fitting.','description_ar','إحاطة سلامة شاملة وتجهيز المعدات.','icon','Compass'),
  jsonb_build_object('time','09:45','title_en','Quad Biking','title_ar','ركوب الدراجات الرباعية','description_en','1.5-hour ride through dunes, forests, and Berber countryside covering 30-50 km.','description_ar','رحلة ساعة ونصف عبر الكثبان والغابات والريف الأمازيغي لمسافة 30-50 كم.','icon','Mountain'),
  jsonb_build_object('time','11:00','title_en','Tea Break','title_ar','استراحة شاي','description_en','Stop at a local Berber home for traditional mint tea and snacks.','description_ar','توقف في بيت أمازيغي محلي لتناول شاي النعناع التقليدي والوجبات الخفيفة.','icon','Coffee'),
  jsonb_build_object('time','11:30','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Transfer back to your hotel.','description_ar','التوصيل إلى فندقك.','icon','Car')
) WHERE slug = 'agadir-quad-biking-adventure';

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','Do I need a driving license?','question_ar','هل أحتاج رخصة قيادة؟','answer_en','No driving license is required for quad biking.','answer_ar','لا تحتاج رخصة قيادة لركوب الدراجات الرباعية.'),
  jsonb_build_object('question_en','What is the minimum age?','question_ar','ما هو الحد الأدنى للعمر؟','answer_en','The minimum age to drive a quad bike is 16 years. Younger children can ride as passengers.','answer_ar','الحد الأدنى لقيادة الدراجة الرباعية هو 16 سنة. الأطفال الأصغر يمكنهم الركوب كمرافقين.'),
  jsonb_build_object('question_en','What should I wear?','question_ar','ماذا يجب أن أرتدي؟','answer_en','Closed shoes, long pants, and clothes you do not mind getting dusty. All safety gear is provided.','answer_ar','أحذية مغلقة وسراويل طويلة وملابس لا تمانع أن تتسخ. جميع معدات السلامة مقدمة.')
) WHERE slug = 'agadir-quad-biking-adventure';

-- ============================================================
-- TOUR 7: Crocoparc Tour from Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Crocoparc Tour from Agadir with Transfers',
  'جولة حديقة التماسيح من أكادير مع النقل',
  'agadir-crocoparc-tour',
  'Visit Morocco''s only crocodile park, home to over 300 Nile crocodiles, giant tortoises, green iguanas, giant pythons, anacondas, and marmosets. Explore five stunning botanical gardens: the Blue Garden, Exotic Garden, Tropical Garden, Aquatic Garden, and Cactus Garden. Watch crocodile feeding demonstrations and learn about these ancient creatures from expert guides. A perfect family-friendly outing.',
  'زيارة حديقة التماسيح الوحيدة في المغرب، موطن أكثر من 300 تمساح نيلي وسلاحف عملاقة وإغوانا خضراء وثعابين عملاقة وأناكوندا وقرود. استكشاف خمس حدائق نباتية مذهلة: الحديقة الزرقاء والحديقة الغريبة والحديقة الاستوائية والحديقة المائية وحديقة الصبار. مشاهدة عروض إطعام التماسيح.',
  25, 35, '3', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Family', 4.5, 352, false, true, 20,
  ARRAY['300+ Nile crocodiles and rare desert crocodiles', 'Anacondas, pythons, giant tortoises, iguanas', '5 botanical gardens (Blue, Exotic, Tropical, Aquatic, Cactus)', 'Crocodile feeding demonstrations', 'Family-friendly with flat paved pathways'],
  ARRAY['أكثر من 300 تمساح نيلي وتماسيح صحراوية نادرة', 'أناكوندا وثعابين وسلاحف عملاقة وإغوانا', '5 حدائق نباتية (زرقاء، غريبة، استوائية، مائية، صبار)', 'عروض إطعام التماسيح', 'مناسب للعائلات مع ممرات مسطحة'],
  ARRAY['Round-trip hotel transfers', 'Entrance tickets to the park', 'Up to 3 hours inside the facility'],
  ARRAY['النقل ذهاباً وإياباً', 'تذاكر دخول الحديقة', 'حتى 3 ساعات داخل المنشأة'],
  ARRAY['Food and beverages (restaurant available on site)', 'Gratuities'],
  ARRAY['الطعام والمشروبات (مطعم متاح في الموقع)', 'الإكراميات']
);

UPDATE tours SET faq = jsonb_build_array(
  jsonb_build_object('question_en','Is it suitable for young children?','question_ar','هل هي مناسبة للأطفال الصغار؟','answer_en','Yes! Crocoparc is very family-friendly with flat paved pathways and safety barriers around all enclosures.','answer_ar','نعم! حديقة التماسيح مناسبة جداً للعائلات مع ممرات مسطحة وحواجز أمان حول جميع الحظائر.'),
  jsonb_build_object('question_en','Are there feeding times?','question_ar','هل هناك أوقات إطعام؟','answer_en','Yes, crocodile feeding demonstrations happen at scheduled times. Ask at the entrance for the daily schedule.','answer_ar','نعم، عروض إطعام التماسيح تتم في أوقات محددة. اسأل عند المدخل عن الجدول اليومي.'),
  jsonb_build_object('question_en','Is there a restaurant?','question_ar','هل يوجد مطعم؟','answer_en','Yes, La Table du Croco restaurant is available on site for lunch and refreshments.','answer_ar','نعم، مطعم La Table du Croco متاح في الموقع للغداء والمرطبات.'),
  jsonb_build_object('question_en','What is the cancellation policy?','question_ar','ما هي سياسة الإلغاء؟','answer_en','Free cancellation up to 24 hours before the visit.','answer_ar','إلغاء مجاني حتى 24 ساعة قبل الزيارة.')
) WHERE slug = 'agadir-crocoparc-tour';

-- ============================================================
-- TOUR 8: Legzira Beach & Tiznit Day Trip
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Legzira Beach & Tiznit Day Trip from Agadir',
  'رحلة شاطئ لكزيرة وتزنيت من أكادير',
  'agadir-legzira-beach-tiznit-day-trip',
  'Trace Morocco''s stunning Atlantic coastline south to Legzira Beach, a magnificent 8-kilometer sweep of sands famous for its soaring red-sandstone natural arches and dramatic cliffs. Walk through the spectacular stone arches while the afternoon light turns them a deep glowing red. Visit the walled Berber city of Tiznit known for its silver jewelry craftsmanship and enjoy a traditional lunch with ocean views.',
  'تتبع ساحل المحيط الأطلسي المذهل جنوباً إلى شاطئ لكزيرة، امتداد رائع من الرمال بطول 8 كيلومترات مشهور بأقواسه الحجرية الطبيعية من الحجر الرملي الأحمر ومنحدراته الدراماتيكية. تمشى عبر الأقواس الحجرية المذهلة بينما يحولها ضوء بعد الظهر إلى لون أحمر متوهج عميق. زيارة مدينة تزنيت الأمازيغية المسورة المعروفة بحرفة المجوهرات الفضية.',
  59, 76, '9', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  NULL, 3.5, 40, false, true, 20,
  ARRAY['Legzira Beach red sandstone natural arches', 'Stunning cliff formations', 'Walled city of Tiznit exploration', 'Traditional lunch with ocean views', 'Swimming and sunbathing'],
  ARRAY['أقواس شاطئ لكزيرة الحجرية الحمراء', 'تشكيلات المنحدرات المذهلة', 'استكشاف مدينة تزنيت المسورة', 'غداء تقليدي مع إطلالة على المحيط', 'السباحة والاستمتاع بالشمس'],
  ARRAY['Hotel pickup and drop-off', 'Air-conditioned transportation', 'Professional tour guide', 'Lunch with ocean views', 'Tiznit city visit'],
  ARRAY['الاستقبال والتوصيل', 'نقل بسيارة مكيفة', 'مرشد سياحي محترف', 'غداء مع إطلالة على المحيط', 'زيارة مدينة تزنيت'],
  ARRAY['Drinks', 'Personal expenses', 'Gratuities'],
  ARRAY['المشروبات', 'المصاريف الشخصية', 'الإكراميات']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','08:15','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Pickup from your hotel in Agadir, Taghazout, or Tamraght.','description_ar','الاستقبال من فندقك في أكادير أو تاغازوت أو تمراغت.','icon','Car'),
  jsonb_build_object('time','09:30','title_en','Pottery House','title_ar','بيت الفخار','description_en','Stop at a traditional pottery house to see clay crafts being made.','description_ar','التوقف عند بيت فخار تقليدي لمشاهدة صناعة الحرف الطينية.','icon','Compass'),
  jsonb_build_object('time','10:30','title_en','Tiznit City','title_ar','مدينة تزنيت','description_en','Explore the walled Berber city of Tiznit famous for silver jewelry.','description_ar','استكشاف مدينة تزنيت الأمازيغية المسورة المشهورة بالمجوهرات الفضية.','icon','Map'),
  jsonb_build_object('time','12:00','title_en','Legzira Beach','title_ar','شاطئ لكزيرة','description_en','Arrive at the magnificent Legzira Beach with its iconic red stone arches.','description_ar','الوصول إلى شاطئ لكزيرة المذهل بأقواسه الحجرية الحمراء الشهيرة.','icon','Sun'),
  jsonb_build_object('time','13:00','title_en','Lunch','title_ar','الغداء','description_en','Traditional lunch at an ocean-view restaurant.','description_ar','غداء تقليدي في مطعم مطل على المحيط.','icon','UtensilsCrossed'),
  jsonb_build_object('time','14:00','title_en','Free Time','title_ar','وقت حر','description_en','Free time for swimming, sunbathing, and exploring the beach.','description_ar','وقت حر للسباحة والاستمتاع بالشمس واستكشاف الشاطئ.','icon','Sun'),
  jsonb_build_object('time','16:00','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Depart for the return drive to Agadir.','description_ar','المغادرة في رحلة العودة إلى أكادير.','icon','Car')
) WHERE slug = 'agadir-legzira-beach-tiznit-day-trip';

-- ============================================================
-- TOUR 9: Taroudant & Tiout Day Trip
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Taroudant & Tiout Small-Group Day Trip with Lunch',
  'رحلة تارودانت وتيوت ليوم كامل مع غداء',
  'agadir-taroudant-tiout-day-trip',
  'Explore Taroudant, nicknamed Mini Marrakech for its impressive walls and intimate souks known for Berber carpets and silverworks. Then visit Tiout, a palm-clad oasis with a crumbling hilltop kasbah where you enjoy a traditional lunch. Optional donkey ride through the lush oasis groves. Travel in a comfortable vehicle with onboard Wi-Fi.',
  'استكشاف تارودانت الملقبة بمراكش الصغيرة بأسوارها المثيرة للإعجاب وأسواقها الحميمة المعروفة بالسجاد الأمازيغي والأعمال الفضية. ثم زيارة تيوت، واحة مكسوة بالنخيل مع قصبة متداعية على قمة تل حيث تستمتع بغداء تقليدي. ركوب حمار اختياري عبر بساتين الواحة.',
  42, 55, '8', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  NULL, 4.5, 235, false, true, 15,
  ARRAY['Taroudant - Mini Marrakech walled city', 'Berber carpets and silverworks shopping', 'Tiout Oasis with hilltop kasbah', 'Traditional lunch at kasbah', 'Optional donkey ride', 'Wi-Fi onboard transport'],
  ARRAY['تارودانت - مدينة مراكش الصغيرة المسورة', 'تسوق السجاد الأمازيغي والمجوهرات الفضية', 'واحة تيوت مع القصبة', 'غداء تقليدي في القصبة', 'ركوب حمار اختياري', 'واي فاي في السيارة'],
  ARRAY['Hotel pickup and drop-off', 'Air-conditioned vehicle with Wi-Fi', 'Professional tour guide', 'Lunch at Tiout kasbah'],
  ARRAY['الاستقبال والتوصيل', 'سيارة مكيفة مع واي فاي', 'مرشد سياحي محترف', 'غداء في قصبة تيوت'],
  ARRAY['Optional donkey ride at Tiout', 'Personal purchases', 'Gratuities'],
  ARRAY['ركوب الحمار الاختياري في تيوت', 'المشتريات الشخصية', 'الإكراميات']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','08:30','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Pickup from your hotel in a comfortable air-conditioned vehicle with Wi-Fi.','description_ar','الاستقبال من فندقك في سيارة مكيفة مريحة مع واي فاي.','icon','Car'),
  jsonb_build_object('time','09:30','title_en','Goats on Trees','title_ar','الماعز على الأشجار','description_en','Stop at an argan grove to see goats climbing trees - a unique photo opportunity.','description_ar','التوقف عند بستان أركان لرؤية الماعز تتسلق الأشجار - فرصة تصوير فريدة.','icon','Camera'),
  jsonb_build_object('time','11:00','title_en','Taroudant City','title_ar','مدينة تارودانت','description_en','Explore the walled city and local market with Berber carpets and silverworks.','description_ar','استكشاف المدينة المسورة والسوق المحلي بالسجاد الأمازيغي والأعمال الفضية.','icon','Map'),
  jsonb_build_object('time','12:30','title_en','Tiout Oasis','title_ar','واحة تيوت','description_en','Drive to Tiout oasis and enjoy lunch at the hilltop kasbah restaurant.','description_ar','القيادة إلى واحة تيوت والاستمتاع بالغداء في مطعم القصبة.','icon','UtensilsCrossed'),
  jsonb_build_object('time','14:00','title_en','Oasis Walk','title_ar','جولة في الواحة','description_en','Guided walk through the lush palm oasis with optional donkey hire.','description_ar','جولة مرشدة عبر واحة النخيل مع إمكانية ركوب الحمار.','icon','Compass'),
  jsonb_build_object('time','15:00','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Return drive to your hotel in Agadir.','description_ar','رحلة العودة إلى فندقك في أكادير.','icon','Car')
) WHERE slug = 'agadir-taroudant-tiout-day-trip';

-- ============================================================
-- TOUR 10: Hammam & Massage Spa Experience
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Hammam & Massage Spa Experience with Transfers',
  'تجربة الحمام والتدليك مع النقل',
  'agadir-hammam-massage-spa',
  'Indulge in Morocco''s most cherished wellness tradition. Begin with a traditional hammam steam bath with black soap exfoliation and glove scrub, followed by a scalp cleanse and rejuvenating clay mask. Complete your experience with a 1-hour full-body massage using Morocco''s prized argan oil. Finish with a glass of mint tea in a zen relaxation room. All hotel transfers included.',
  'استمتع بأعرق تقاليد العافية المغربية. ابدأ بحمام بخار تقليدي مع تقشير بالصابون الأسود والليفة، يليه تنظيف فروة الرأس وقناع طين منعش. أكمل تجربتك بتدليك كامل للجسم لمدة ساعة باستخدام زيت الأركان المغربي الثمين. اختم بكأس شاي نعناع في غرفة استرخاء هادئة. جميع التوصيلات مشمولة.',
  25, 35, '2', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Wellness', 4.4, 77, false, true, 8,
  ARRAY['Traditional Moroccan hammam ritual', 'Black soap and glove exfoliation', 'Rejuvenating clay mask', 'Argan oil full-body massage', 'Zen relaxation room with mint tea'],
  ARRAY['طقس الحمام المغربي التقليدي', 'تقشير بالصابون الأسود والليفة', 'قناع طين منعش', 'تدليك كامل بزيت الأركان', 'غرفة استرخاء مع شاي نعناع'],
  ARRAY['Round-trip hotel transfers', 'Hammam session with black soap', 'Glove exfoliation scrub', 'Scalp cleanse', 'Clay mask', '1-hour argan oil massage', 'Mint tea'],
  ARRAY['النقل ذهاباً وإياباً', 'جلسة حمام بالصابون الأسود', 'تقشير بالليفة', 'تنظيف فروة الرأس', 'قناع طين', 'تدليك ساعة بزيت الأركان', 'شاي نعناع'],
  ARRAY['Gratuities', 'Additional treatments'],
  ARRAY['الإكراميات', 'العلاجات الإضافية']
);

-- ============================================================
-- TOUR 11: Surf Lesson in Agadir
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  '2-Hour Surf Lesson in Agadir',
  'درس ركوب الأمواج لمدة ساعتين في أكادير',
  'agadir-surf-lesson-2-hours',
  'Learn to surf with professional instructors on Agadir''s beautiful beach. Small-group classes limited to 6 people ensure personalized attention. Begin with an informative briefing and warmup on the beach, then head into the water for one-on-one coaching. All equipment is provided including surfboard and wetsuit. Suitable for all skill levels from complete beginners to intermediate surfers.',
  'تعلم ركوب الأمواج مع مدربين محترفين على شاطئ أكادير الجميل. فصول مجموعات صغيرة محدودة بـ 6 أشخاص لضمان الاهتمام الشخصي. ابدأ بإحاطة تعليمية وإحماء على الشاطئ ثم انطلق إلى الماء للتدريب الفردي. جميع المعدات مقدمة بما في ذلك لوح الركوب وبدلة الغوص.',
  19, 25, '2', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  NULL, 4.8, 103, false, true, 6,
  ARRAY['Professional surf instruction', 'Small group (max 6 people)', 'All equipment provided', 'One-to-one water coaching', 'Beach warmup session', 'All skill levels welcome'],
  ARRAY['تعليم احترافي لركوب الأمواج', 'مجموعة صغيرة (حد أقصى 6 أشخاص)', 'جميع المعدات مقدمة', 'تدريب فردي في الماء', 'جلسة إحماء على الشاطئ', 'جميع المستويات مرحب بها'],
  ARRAY['Surfboard', 'Wetsuit', 'Professional instructor', 'Hotel transfers'],
  ARRAY['لوح ركوب الأمواج', 'بدلة الغوص', 'مدرب محترف', 'النقل من/إلى الفندق'],
  ARRAY['Gratuities', 'Food and drinks'],
  ARRAY['الإكراميات', 'الطعام والمشروبات']
);

-- ============================================================
-- TOUR 12: Moroccan Cooking Class
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Moroccan Cooking Class from Agadir',
  'دورة الطبخ المغربي من أكادير',
  'agadir-moroccan-cooking-class',
  'Discover the culinary secrets of Morocco in this hands-on cooking class. Shop like a local at the market selecting fresh ingredients, then learn to prepare the famous Moroccan tagine dish and traditional mint tea under the guidance of a chef master. Enjoy your homemade lunch with seasonal fruits. Perfect for food lovers who want to take home authentic Moroccan recipes.',
  'اكتشف أسرار المطبخ المغربي في هذه الدورة العملية. تسوق كالمحليين في السوق لاختيار المكونات الطازجة ثم تعلم تحضير طبق الطاجين المغربي الشهير وشاي النعناع التقليدي تحت إشراف شيف محترف. استمتع بغدائك المحضر منزلياً مع الفواكه الموسمية.',
  45, 57, '4', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Cultural', 4.9, 98, false, true, 10,
  ARRAY['Market shopping for fresh ingredients', 'Hands-on tagine cooking', 'Traditional mint tea preparation', 'Chef-guided instruction', 'Enjoy your homemade lunch', 'Take home authentic recipes'],
  ARRAY['التسوق من السوق للمكونات الطازجة', 'طبخ الطاجين عملياً', 'تحضير شاي النعناع التقليدي', 'تعليم بإشراف شيف', 'الاستمتاع بغدائك المحضر', 'أخذ وصفات أصيلة للمنزل'],
  ARRAY['Hotel pickup and drop-off', 'All cooking ingredients and equipment', 'Market visit with chef', 'Tagine cooking class', 'Mint tea preparation', 'Lunch featuring your dishes', 'Seasonal fresh fruits'],
  ARRAY['الاستقبال والتوصيل', 'جميع مكونات ومعدات الطبخ', 'زيارة السوق مع الشيف', 'دورة طبخ الطاجين', 'تحضير شاي النعناع', 'غداء من أطباقك', 'فواكه موسمية طازجة'],
  ARRAY['Gratuities', 'Personal expenses'],
  ARRAY['الإكراميات', 'المصاريف الشخصية']
);

-- ============================================================
-- TOUR 13: Agadir City Tour
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Agadir City Tour - Half Day Guided',
  'جولة مدينة أكادير - نصف يوم مع مرشد',
  'agadir-city-tour-half-day',
  'Explore the highlights of Agadir on this comprehensive half-day city tour. Visit the Kasbah of Agadir Oufella for panoramic views of the bay, admire the Mohammed V Mosque, learn about argan oil production at a local cooperative, and browse the massive Souk El Had - the largest market in the region with over 6,000 stalls. Scenic drive past the beach and marina.',
  'استكشف أبرز معالم أكادير في هذه الجولة الشاملة لنصف يوم. زيارة قصبة أكادير أوفلا للإطلالات البانورامية على الخليج والإعجاب بمسجد محمد الخامس والتعرف على إنتاج زيت الأركان في تعاونية محلية وتصفح سوق الأحد الضخم - أكبر سوق في المنطقة بأكثر من 6000 متجر.',
  15, 22, '3', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Budget', 4.9, 234, false, true, 20,
  ARRAY['Kasbah Oufella panoramic bay views', 'Mohammed V Mosque', 'Argan oil cooperative visit', 'Souk El Had (6000+ stalls)', 'Marina and beach drive'],
  ARRAY['إطلالات بانورامية من قصبة أوفلا', 'مسجد محمد الخامس', 'زيارة تعاونية زيت الأركان', 'سوق الأحد (6000+ متجر)', 'قيادة عبر المارينا والشاطئ'],
  ARRAY['Hotel pickup and drop-off', 'Air-conditioned transport', 'Professional guide (multilingual)'],
  ARRAY['الاستقبال والتوصيل', 'نقل بسيارة مكيفة', 'مرشد محترف (متعدد اللغات)'],
  ARRAY['Food and drinks', 'Entrance fees', 'Personal shopping', 'Gratuities'],
  ARRAY['الطعام والمشروبات', 'رسوم الدخول', 'التسوق الشخصي', 'الإكراميات']
);

-- ============================================================
-- TOUR 14: Souk El Had Market Guided Tour
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Souk El Had Market Guided Tour',
  'جولة مرشدة في سوق الأحد',
  'agadir-souk-el-had-guided-tour',
  'Immerse yourself in Souk El Had, one of the largest traditional markets in Morocco with over 6,000 stalls and 12 gates. Your licensed guide shares the souk''s history, local anecdotes, and bargaining secrets. Browse stalls overflowing with local spices, Moroccan crafts, textiles, ceramics, leather goods, and traditional jewelry. A sensory feast and cultural experience.',
  'انغمس في سوق الأحد، أحد أكبر الأسواق التقليدية في المغرب بأكثر من 6000 متجر و12 بوابة. مرشدك المرخص يشاركك تاريخ السوق والحكايات المحلية وأسرار المساومة. تصفح المتاجر المليئة بالتوابل المحلية والحرف المغربية والمنسوجات والخزف والجلود والمجوهرات التقليدية.',
  10, 18, '2', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Budget', 4.8, 516, false, true, 15,
  ARRAY['6000+ stalls to explore', 'Licensed multilingual guide', 'Bargaining tips and secrets', 'Spices, crafts, textiles, jewelry', 'Cultural immersion experience'],
  ARRAY['أكثر من 6000 متجر للاستكشاف', 'مرشد مرخص متعدد اللغات', 'نصائح وأسرار المساومة', 'توابل وحرف ومنسوجات ومجوهرات', 'تجربة ثقافية غامرة'],
  ARRAY['Licensed tour guide', 'Hotel or port pickup', 'Souk exploration and history'],
  ARRAY['مرشد سياحي مرخص', 'الاستقبال من الفندق أو الميناء', 'استكشاف السوق وتاريخه'],
  ARRAY['Purchases at the souk', 'Food and drinks', 'Gratuities'],
  ARRAY['المشتريات في السوق', 'الطعام والمشروبات', 'الإكراميات']
);

-- ============================================================
-- TOUR 15: Atlantic Boat Cruise with Fishing & BBQ
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Atlantic Boat Cruise with Swimming, Fishing & BBQ',
  'رحلة بحرية في الأطلسي مع سباحة وصيد وشواء',
  'agadir-atlantic-boat-cruise-fishing-bbq',
  'Set sail along the beautiful Agadir coastline for a full-day boat experience. Drop anchor to fish with all equipment provided, take refreshing swimming stops in the Atlantic Ocean, sunbathe on deck, and feast on a Moroccan BBQ lunch of freshly grilled fish, flavorful salads, and dessert. A perfect day on the water combining relaxation and adventure.',
  'أبحر على طول ساحل أكادير الجميل في تجربة بحرية ليوم كامل. ألقِ المرساة للصيد مع جميع المعدات المقدمة واستمتع بالسباحة المنعشة في المحيط الأطلسي والاستمتاع بالشمس على سطح القارب وتناول غداء شواء مغربي من السمك المشوي الطازج والسلطات والحلوى.',
  50, 65, '6', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  NULL, 4.3, 86, false, true, 15,
  ARRAY['Full-day Atlantic coast cruise', 'Fresh seafood BBQ on board', 'Swimming stops in the ocean', 'Fishing with all equipment', 'Sunbathing on deck', 'Dessert included'],
  ARRAY['رحلة بحرية ليوم كامل في الأطلسي', 'شواء مأكولات بحرية طازجة على القارب', 'محطات سباحة في المحيط', 'صيد مع جميع المعدات', 'الاستمتاع بالشمس على السطح', 'حلوى مشمولة'],
  ARRAY['Hotel pickup and drop-off', 'Boat cruise', 'All fishing equipment', 'BBQ lunch (grilled fish, salads, dessert)', 'Life jackets and safety equipment'],
  ARRAY['الاستقبال والتوصيل', 'رحلة بحرية', 'جميع معدات الصيد', 'غداء شواء (سمك مشوي، سلطات، حلوى)', 'سترات نجاة ومعدات سلامة'],
  ARRAY['Drinks', 'Gratuities', 'Personal expenses'],
  ARRAY['المشروبات', 'الإكراميات', 'المصاريف الشخصية']
);

-- ============================================================
-- TOUR 16: Horse Riding along Souss River
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Horse Riding along Souss Massa River',
  'ركوب الخيل على طول نهر سوس ماسة',
  'agadir-horse-riding-souss-river',
  'Explore uncrowded beaches by the Souss Massa River near Agadir on horseback. Ride through sandy beaches and sand dunes near the river, spotting wildlife such as antelopes, gazelles, and rare birds. Under the soft light of sunset, enjoy panoramic views of eucalyptus and argan forests. No experience needed - gentle, well-trained horses for all levels.',
  'استكشف الشواطئ الهادئة بالقرب من نهر سوس ماسة على ظهر الخيل. اركب عبر الشواطئ الرملية والكثبان بالقرب من النهر ومشاهدة الحياة البرية كالظباء والغزلان والطيور النادرة. تحت ضوء الغروب الناعم استمتع بمناظر بانورامية لغابات الكينا والأركان.',
  16, 25, '2', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  NULL, 4.7, 156, false, true, 10,
  ARRAY['Souss Massa River riding', 'Wildlife spotting (antelopes, gazelles, rare birds)', 'Sunset experience', 'Eucalyptus and argan forests', 'Sandy beaches and dunes', 'No experience required'],
  ARRAY['ركوب على نهر سوس ماسة', 'مشاهدة الحياة البرية (ظباء، غزلان، طيور نادرة)', 'تجربة الغروب', 'غابات الكينا والأركان', 'شواطئ رملية وكثبان', 'لا تحتاج خبرة'],
  ARRAY['Hotel pickup and drop-off', 'Horse rental', 'Professional guide', 'Moroccan mint tea'],
  ARRAY['الاستقبال والتوصيل', 'تأجير الحصان', 'مرشد محترف', 'شاي نعناع مغربي'],
  ARRAY['Gratuities', 'Food beyond tea'],
  ARRAY['الإكراميات', 'الطعام غير الشاي']
);

-- ============================================================
-- TOUR 17: Buggy Safari Off-Road
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Buggy Safari Off-Road Adventure in Agadir',
  'مغامرة سفاري الباقي على الطرق الوعرة في أكادير',
  'agadir-buggy-safari-off-road',
  'Race across rugged sands and through coastal forest on a robust dune buggy built for sandy terrain. Drive your own buggy or share with a friend through shaded fig and argan forests, towering sand dunes, and authentic Berber villages. Stop at a village for traditional Berber tea and snacks. An adrenaline-fueled adventure through Morocco''s diverse landscapes.',
  'انطلق عبر الرمال الوعرة والغابات الساحلية على باقي كثبان متين مصمم للتضاريس الرملية. قد باقيك أو شاركه مع صديق عبر غابات التين والأركان والكثبان الرملية العالية والقرى الأمازيغية الأصيلة. توقف في قرية لتناول شاي وحلويات أمازيغية تقليدية.',
  53, 70, '2', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Adventure', 4.6, 138, false, true, 8,
  ARRAY['Dune buggy through sandy terrain', 'Fig and argan forests', 'Berber village visit', 'Traditional tea and snacks', 'Desert and coastal terrain', 'No experience needed'],
  ARRAY['باقي كثبان عبر التضاريس الرملية', 'غابات التين والأركان', 'زيارة قرية أمازيغية', 'شاي وحلويات تقليدية', 'تضاريس صحراوية وساحلية', 'لا تحتاج خبرة'],
  ARRAY['Hotel pickup and drop-off', 'Buggy rental', 'Safety gear', 'Professional guide', 'Berber tea and snacks'],
  ARRAY['الاستقبال والتوصيل', 'تأجير الباقي', 'معدات السلامة', 'مرشد محترف', 'شاي وحلويات أمازيغية'],
  ARRAY['Gratuities', 'Meals beyond snacks'],
  ARRAY['الإكراميات', 'الوجبات غير الحلويات']
);

-- ============================================================
-- TOUR 18: Camel Ride Sunset + BBQ Dinner
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Camel Ride at Sunset with Moroccan BBQ Dinner',
  'ركوب الجمال عند الغروب مع عشاء شواء مغربي',
  'agadir-camel-ride-sunset-bbq-dinner',
  'Ride a camel over dunes and along the Oued Souss River as the sun sets, spotting flamingos and egrets in their natural habitat. After the magical sunset ride, stop for a traditional Moroccan barbecue dinner served in a tent with authentic ambiance. A truly unforgettable evening combining natural beauty with Moroccan hospitality.',
  'اركب جملاً فوق الكثبان وعلى طول نهر سوس عند غروب الشمس ومشاهدة طيور النحام والبلشون في موطنها الطبيعي. بعد رحلة الغروب الساحرة توقف لتناول عشاء شواء مغربي تقليدي يُقدم في خيمة بأجواء أصيلة. أمسية لا تُنسى تجمع بين الجمال الطبيعي والضيافة المغربية.',
  44, 58, '4', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Top Rated', 5.0, 15, false, true, 12,
  ARRAY['Sunset camel ride over dunes', 'Flamingo and egret spotting', 'Oued Souss River views', 'Moroccan BBQ dinner in tent', 'Perfect 5.0 star rating'],
  ARRAY['ركوب الجمال فوق الكثبان عند الغروب', 'مشاهدة طيور النحام والبلشون', 'إطلالات على نهر سوس', 'عشاء شواء مغربي في خيمة', 'تقييم مثالي 5.0 نجوم'],
  ARRAY['Hotel pickup and drop-off', 'Sunset camel ride', 'Moroccan BBQ dinner in tent', 'Professional guide'],
  ARRAY['الاستقبال والتوصيل', 'ركوب الجمال عند الغروب', 'عشاء شواء مغربي في خيمة', 'مرشد محترف'],
  ARRAY['Drinks beyond mint tea', 'Gratuities'],
  ARRAY['المشروبات غير شاي النعناع', 'الإكراميات']
);

UPDATE tours SET reviews = jsonb_build_array(
  jsonb_build_object('name','David K.','country','Australia','country_flag','🇦🇺','rating',5,'date','2025-12-01','text_en','Absolutely magical evening! The sunset ride was breathtaking and the BBQ dinner was delicious. Highly recommend!','text_ar','أمسية سحرية بالكامل! رحلة الغروب كانت خلابة وعشاء الشواء كان لذيذاً. أوصي بشدة!'),
  jsonb_build_object('name','Anna S.','country','Sweden','country_flag','🇸🇪','rating',5,'date','2025-11-15','text_en','Perfect experience from start to finish. Seeing the flamingos while riding camels at sunset was incredible.','text_ar','تجربة مثالية من البداية إلى النهاية. رؤية طيور النحام أثناء ركوب الجمال عند الغروب كان مذهلاً.')
) WHERE slug = 'agadir-camel-ride-sunset-bbq-dinner';

-- ============================================================
-- TOUR 19: Imouzzer Waterfall & High Atlas Tour
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Imouzzer Waterfall & High Atlas Mountain Tour',
  'شلال إموزار وجولة جبال الأطلس الكبير',
  'agadir-imouzzer-waterfall-high-atlas',
  'Journey to the High Atlas mountain village of Imouzzer at 1,200m altitude. Discover the magnificent Bridal Veil waterfall, whitened by limestone deposits, surrounded by beautiful Berber villages, palm groves, banana fields, gorges, and almond trees (blooming in winter). Enjoy a refreshment break with traditional bread and thyme honey. A stunning escape from the coastal heat.',
  'رحلة إلى قرية إموزار الجبلية في الأطلس الكبير على ارتفاع 1200 متر. اكتشاف شلال حجاب العروس المبيض بترسبات الحجر الجيري محاطاً بقرى أمازيغية جميلة وبساتين النخيل وحقول الموز والأخاديد وأشجار اللوز (المزهرة في الشتاء). استمتع باستراحة مع الخبز التقليدي وعسل الزعتر.',
  30, 40, '5', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Nature', 4.5, 56, false, true, 15,
  ARRAY['Bridal Veil waterfall at 1200m altitude', 'High Atlas mountain scenery', 'Traditional Berber villages', 'Palm groves and banana fields', 'Thyme honey tasting', 'Almond trees (seasonal blooms)'],
  ARRAY['شلال حجاب العروس على ارتفاع 1200 متر', 'مناظر جبال الأطلس الكبير', 'قرى أمازيغية تقليدية', 'بساتين نخيل وحقول موز', 'تذوق عسل الزعتر', 'أشجار اللوز (أزهار موسمية)'],
  ARRAY['Hotel pickup and drop-off', 'Air-conditioned transport', 'Professional guide', 'Tea with traditional bread and thyme honey'],
  ARRAY['الاستقبال والتوصيل', 'نقل بسيارة مكيفة', 'مرشد محترف', 'شاي مع خبز تقليدي وعسل الزعتر'],
  ARRAY['Lunch', 'Gratuities'],
  ARRAY['الغداء', 'الإكراميات']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','08:00','title_en','Hotel Pickup','title_ar','الاستقبال من الفندق','description_en','Morning pickup from your hotel in Agadir.','description_ar','الاستقبال صباحاً من فندقك في أكادير.','icon','Car'),
  jsonb_build_object('time','09:00','title_en','Scenic Mountain Drive','title_ar','القيادة الجبلية الخلابة','description_en','Drive through the Atlas Mountains with stops at scenic viewpoints.','description_ar','القيادة عبر جبال الأطلس مع توقفات عند نقاط المشاهدة الخلابة.','icon','Mountain'),
  jsonb_build_object('time','10:00','title_en','Berber Villages','title_ar','القرى الأمازيغية','description_en','Pass through beautiful Berber villages with palm groves and banana fields.','description_ar','المرور عبر قرى أمازيغية جميلة مع بساتين النخيل وحقول الموز.','icon','Compass'),
  jsonb_build_object('time','10:30','title_en','Imouzzer Waterfall','title_ar','شلال إموزار','description_en','Arrive at the magnificent Bridal Veil waterfall in the mountain village.','description_ar','الوصول إلى شلال حجاب العروس المذهل في القرية الجبلية.','icon','Map'),
  jsonb_build_object('time','11:30','title_en','Honey Tasting','title_ar','تذوق العسل','description_en','Tea break with traditional bread and thyme honey at a local house.','description_ar','استراحة شاي مع الخبز التقليدي وعسل الزعتر في بيت محلي.','icon','Coffee'),
  jsonb_build_object('time','12:30','title_en','Return to Hotel','title_ar','العودة إلى الفندق','description_en','Return drive through scenic mountain roads back to Agadir.','description_ar','رحلة العودة عبر طرق جبلية خلابة إلى أكادير.','icon','Car')
) WHERE slug = 'agadir-imouzzer-waterfall-high-atlas';

-- ============================================================
-- TOUR 20: Authentic Food Tour - Eat Like A Local
-- ============================================================
INSERT INTO tours (title_en, title_ar, slug, description_en, description_ar, price, original_price, duration, duration_unit, city_id, badge, rating, reviews_count, featured, active, max_capacity, highlights_en, highlights_ar, includes_en, includes_ar, excludes_en, excludes_ar)
VALUES (
  'Authentic Food Tour in Agadir - Eat Like A Local',
  'جولة الطعام الأصيلة في أكادير - كُل كالمحليين',
  'agadir-authentic-food-tour-eat-like-local',
  'Sample 10+ delicious traditional recipes on this small-group food tour (max 8 people). Discover hidden gastro-gems as you taste home-cooked-style eats, street food, and iconic dishes like Refissa, Bastilla, Harira, and Briouat. Your guide combines cuisine with storytelling, history, and cultural insights. From sweet to savory, this is the ultimate Moroccan food experience. Dietary accommodations available including gluten-free.',
  'تذوق أكثر من 10 وصفات تقليدية لذيذة في هذه الجولة الغذائية لمجموعة صغيرة (حد أقصى 8 أشخاص). اكتشف الجواهر المخفية في عالم الطعام المغربي مع تذوق أطباق منزلية وطعام شارع وأطباق شهيرة مثل الرفيسة والبسطيلة والحريرة والبريوات. مرشدك يجمع بين المطبخ والقصص والتاريخ والثقافة.',
  48, 60, '5', 'hours',
  (SELECT id FROM cities WHERE slug = 'agadir'),
  'Top Rated', 4.9, 401, true, true, 8,
  ARRAY['10+ traditional Moroccan dishes', 'Small group (max 8 people)', 'Hidden gastro-gems and local favorites', 'Cultural storytelling and history', 'Gluten-free options available', 'Fresh juices and Moroccan tea included'],
  ARRAY['أكثر من 10 أطباق مغربية تقليدية', 'مجموعة صغيرة (حد أقصى 8)', 'جواهر مخفية ومفضلات محلية', 'قصص ثقافية وتاريخ', 'خيارات خالية من الغلوتين', 'عصائر طازجة وشاي مغربي'],
  ARRAY['All food items (10+ tastings)', 'Fresh juices', 'Moroccan tea', 'Taxi pickup and drop-off within Agadir', 'Expert local food guide'],
  ARRAY['جميع الأطعمة (10+ تذوقات)', 'عصائر طازجة', 'شاي مغربي', 'نقل بالتاكسي داخل أكادير', 'مرشد طعام محلي خبير'],
  ARRAY['Hotel transfers outside Agadir center', 'Gratuities'],
  ARRAY['النقل من الفنادق خارج وسط أكادير', 'الإكراميات']
);

UPDATE tours SET itinerary = jsonb_build_array(
  jsonb_build_object('time','10:00','title_en','Meeting Point','title_ar','نقطة اللقاء','description_en','Meet your food guide in central Agadir for the culinary adventure.','description_ar','لقاء مرشد الطعام في وسط أكادير للمغامرة الطهوية.','icon','Map'),
  jsonb_build_object('time','10:15','title_en','Traditional Breakfast','title_ar','فطور تقليدي','description_en','Start with authentic Moroccan breakfast dishes at a hidden local gem.','description_ar','البدء بأطباق فطور مغربية أصيلة في مكان محلي مخفي.','icon','Coffee'),
  jsonb_build_object('time','11:00','title_en','Street Food Tour','title_ar','جولة طعام الشارع','description_en','Walk through the streets tasting Harira, Briouat, and other savory street food.','description_ar','المشي في الشوارع وتذوق الحريرة والبريوات وأطعمة الشارع اللذيذة.','icon','UtensilsCrossed'),
  jsonb_build_object('time','12:00','title_en','Main Dishes','title_ar','الأطباق الرئيسية','description_en','Taste iconic dishes like Refissa, Bastilla, and traditional tagine.','description_ar','تذوق أطباق شهيرة مثل الرفيسة والبسطيلة والطاجين التقليدي.','icon','UtensilsCrossed'),
  jsonb_build_object('time','13:30','title_en','Desserts & Tea','title_ar','حلويات وشاي','description_en','Finish with Moroccan pastries, fresh juices, and traditional mint tea.','description_ar','الختام بالحلويات المغربية والعصائر الطازجة وشاي النعناع التقليدي.','icon','Coffee'),
  jsonb_build_object('time','14:30','title_en','Tour Ends','title_ar','نهاية الجولة','description_en','Return taxi to your hotel with a full stomach and wonderful memories.','description_ar','العودة بالتاكسي إلى فندقك بمعدة ممتلئة وذكريات رائعة.','icon','Car')
) WHERE slug = 'agadir-authentic-food-tour-eat-like-local';

UPDATE tours SET reviews = jsonb_build_array(
  jsonb_build_object('name','Rachel T.','country','United States','country_flag','🇺🇸','rating',5,'date','2025-12-20','text_en','Absolutely 5 star! A must-do for anyone visiting Agadir. The food was incredible and Abdel was the best guide.','text_ar','خمس نجوم بالكامل! يجب على كل زائر لأكادير تجربتها. الطعام كان مذهلاً والمرشد كان الأفضل.'),
  jsonb_build_object('name','Marco P.','country','Italy','country_flag','🇮🇹','rating',5,'date','2025-11-28','text_en','We tried dishes we never would have found on our own. The stories and cultural context made it so much more than just eating.','text_ar','جربنا أطباقاً لم نكن لنجدها بأنفسنا. القصص والسياق الثقافي جعلتها أكثر من مجرد أكل.'),
  jsonb_build_object('name','Yuki H.','country','Japan','country_flag','🇯🇵','rating',5,'date','2025-10-15','text_en','Amazing food experience! They accommodated my dietary restrictions perfectly. Highly recommend this tour.','text_ar','تجربة طعام مذهلة! تعاملوا مع قيودي الغذائية بشكل مثالي. أوصي بشدة بهذه الجولة.')
) WHERE slug = 'agadir-authentic-food-tour-eat-like-local';

-- ============================================================
-- Done! 20 Agadir tours inserted successfully.
-- Note: The Paradise Valley tour was already in the database.
-- Total tours for Agadir: 21 (including Paradise Valley)
-- ============================================================
