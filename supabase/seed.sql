-- ============================================================================
-- Tamazirtino — Seed Data
-- Real Moroccan tourism data for all tables
-- ============================================================================

-- Clean existing data (order matters due to FK constraints)
TRUNCATE TABLE coupon_usages, bookings, coupons, attractions, tours,
  categories, destinations, cities, blog_posts, testimonials,
  site_settings, newsletter_subscribers, booking_settings,
  promo_popup_settings, gallery_items CASCADE;

-- ============================================================================
-- CITIES (8)
-- ============================================================================
INSERT INTO cities (id, name_en, name_ar, slug, image, services, rating, tours_count, description_en, description_ar) VALUES
(
  '11111111-1111-1111-1111-111111111101',
  'Marrakech', 'مراكش', 'marrakech',
  'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800',
  ARRAY['Guided Tours', 'Airport Transfer', 'Hotel Booking', 'Desert Excursions'],
  4.8, 5,
  'Marrakech is the vibrant heart of Morocco, known for its bustling souks, stunning palaces, and the iconic Jemaa el-Fnaa square. The Red City offers an unforgettable blend of ancient tradition and modern luxury.',
  'مراكش هي القلب النابض للمغرب، تشتهر بأسواقها الصاخبة وقصورها المذهلة وساحة جامع الفنا الشهيرة. تقدم المدينة الحمراء مزيجا لا ينسى من التقاليد العريقة والرفاهية الحديثة.'
),
(
  '11111111-1111-1111-1111-111111111102',
  'Casablanca', 'الدار البيضاء', 'casablanca',
  'https://images.unsplash.com/photo-1570368786498-7a6c70b0b5b3?w=800',
  ARRAY['City Tours', 'Business Travel', 'Cultural Visits', 'Shopping Tours'],
  4.5, 2,
  'Casablanca is Morocco''s largest city and economic capital, home to the breathtaking Hassan II Mosque. This cosmopolitan metropolis blends Art Deco architecture with modern skyscrapers along the Atlantic coast.',
  'الدار البيضاء هي أكبر مدينة في المغرب وعاصمتها الاقتصادية، وموطن مسجد الحسن الثاني المذهل. تمزج هذه المدينة العالمية بين الهندسة المعمارية على طراز آرت ديكو وناطحات السحاب الحديثة على ساحل المحيط الأطلسي.'
),
(
  '11111111-1111-1111-1111-111111111103',
  'Fez', 'فاس', 'fez',
  'https://images.unsplash.com/photo-1579017331263-ef82f0bbc748?w=800',
  ARRAY['Medina Tours', 'Artisan Workshops', 'Food Tours', 'Cultural Experiences'],
  4.7, 3,
  'Fez is Morocco''s spiritual and cultural capital, home to the world''s oldest university and the largest car-free urban area. The ancient medina is a UNESCO World Heritage Site filled with artisan workshops and hidden riads.',
  'فاس هي العاصمة الروحية والثقافية للمغرب، موطن أقدم جامعة في العالم وأكبر منطقة حضرية خالية من السيارات. المدينة القديمة مصنفة ضمن التراث العالمي لليونسكو وتزخر بورش الحرفيين والرياضات المخفية.'
),
(
  '11111111-1111-1111-1111-111111111104',
  'Chefchaouen', 'شفشاون', 'chefchaouen',
  'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800',
  ARRAY['Photography Tours', 'Hiking Trails', 'Cultural Walks', 'Local Crafts'],
  4.9, 1,
  'Chefchaouen, the Blue Pearl of Morocco, is a picturesque mountain town painted in every shade of blue. Nestled in the Rif Mountains, it offers stunning scenery, relaxed vibes, and excellent hiking.',
  'شفشاون، اللؤلؤة الزرقاء للمغرب، مدينة جبلية خلابة مطلية بكل درجات اللون الأزرق. تقع في أحضان جبال الريف وتوفر مناظر طبيعية خلابة وأجواء هادئة ومسارات مشي ممتازة.'
),
(
  '11111111-1111-1111-1111-111111111105',
  'Essaouira', 'الصويرة', 'essaouira',
  'https://images.unsplash.com/photo-1568454537842-d933259bb258?w=800',
  ARRAY['Surf Lessons', 'Beach Activities', 'Wind Sports', 'Medina Tours'],
  4.7, 1,
  'Essaouira is a charming coastal town known for its strong trade winds, making it a world-class destination for surfing and kitesurfing. The fortified medina and vibrant art scene add cultural depth to the Atlantic breeze.',
  'الصويرة مدينة ساحلية ساحرة تشتهر برياحها التجارية القوية مما يجعلها وجهة عالمية لركوب الأمواج. تضيف المدينة المحصنة والمشهد الفني النابض بالحياة عمقا ثقافيا لنسيم المحيط الأطلسي.'
),
(
  '11111111-1111-1111-1111-111111111106',
  'Agadir', 'أكادير', 'agadir',
  'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800',
  ARRAY['Beach Resorts', 'Quad Biking', 'Boat Trips', 'Spa & Wellness'],
  4.6, 1,
  'Agadir is Morocco''s premier beach resort city, offering golden sandy beaches and year-round sunshine on the Atlantic coast. Rebuilt after the 1960 earthquake, it boasts a modern marina, lively promenade, and gateway to the Souss Valley.',
  'أكادير هي مدينة الشاطئ الأولى في المغرب، توفر شواطئ رملية ذهبية وأشعة شمس على مدار العام على ساحل المحيط الأطلسي. أعيد بناؤها بعد زلزال 1960 وتتميز بمرسى حديث وممشى حيوي وبوابة لوادي سوس.'
),
(
  '11111111-1111-1111-1111-111111111107',
  'Tangier', 'طنجة', 'tangier',
  'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800',
  ARRAY['Cave Tours', 'Ferry Services', 'City Walking', 'Cultural Heritage'],
  4.6, 1,
  'Tangier sits at the crossroads of Africa and Europe where the Atlantic meets the Mediterranean. This storied city has inspired artists and writers for centuries with its cosmopolitan energy and dramatic coastal scenery.',
  'تقع طنجة عند مفترق طرق أفريقيا وأوروبا حيث يلتقي المحيط الأطلسي بالبحر الأبيض المتوسط. ألهمت هذه المدينة العريقة الفنانين والكتاب لقرون بطاقتها العالمية ومناظرها الساحلية الدرامية.'
),
(
  '11111111-1111-1111-1111-111111111108',
  'Rabat', 'الرباط', 'rabat',
  'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800',
  ARRAY['Royal Monuments', 'Museum Visits', 'Garden Tours', 'Historical Walks'],
  4.7, 1,
  'Rabat is the elegant capital of Morocco, combining royal heritage with a relaxed coastal atmosphere. The Hassan Tower, Kasbah of the Udayas, and the modern Mohammed VI Museum of Modern Art make it a cultural treasure.',
  'الرباط هي العاصمة الأنيقة للمغرب، تجمع بين التراث الملكي وأجواء ساحلية هادئة. يجعل منها صومعة حسان وقصبة الأوداية ومتحف محمد السادس للفن المعاصر كنزا ثقافيا.'
);

-- ============================================================================
-- DESTINATIONS (6)
-- ============================================================================
INSERT INTO destinations (id, name_en, name_ar, slug, image, activities_count, reviews_count, travelers_count, rating, featured) VALUES
(
  '22222222-2222-2222-2222-222222222201',
  'Atlas Mountains', 'جبال الأطلس', 'atlas-mountains',
  'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800',
  18, 342, 5200, 4.8, true
),
(
  '22222222-2222-2222-2222-222222222202',
  'Sahara Desert', 'الصحراء الكبرى', 'sahara-desert',
  'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800',
  12, 528, 8400, 4.9, true
),
(
  '22222222-2222-2222-2222-222222222203',
  'Mediterranean Coast', 'ساحل البحر الأبيض المتوسط', 'mediterranean-coast',
  'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800',
  14, 186, 3100, 4.6, false
),
(
  '22222222-2222-2222-2222-222222222204',
  'Atlantic Coast', 'ساحل المحيط الأطلسي', 'atlantic-coast',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
  16, 274, 4600, 4.7, true
),
(
  '22222222-2222-2222-2222-222222222205',
  'Imperial Cities', 'المدن الإمبراطورية', 'imperial-cities',
  'https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800',
  22, 412, 7800, 4.8, true
),
(
  '22222222-2222-2222-2222-222222222206',
  'Rif Mountains', 'جبال الريف', 'rif-mountains',
  'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
  10, 156, 2400, 4.7, false
);

-- ============================================================================
-- CATEGORIES (6)
-- ============================================================================
INSERT INTO categories (id, name_en, name_ar, slug, image, description_en, description_ar, icon, tours_count, order_index, is_active) VALUES
(
  '33333333-3333-3333-3333-333333333301',
  'Desert Adventures', 'مغامرات صحراوية', 'desert-adventures',
  'https://images.unsplash.com/photo-1511185307162-264e1c5b1832?w=800',
  'Experience the magic of the Sahara with camel treks, desert camps, and stunning dune landscapes under starlit skies.',
  'عش سحر الصحراء الكبرى مع رحلات الجمال والمخيمات الصحراوية والمناظر الطبيعية الخلابة للكثبان الرملية تحت سماء مرصعة بالنجوم.',
  'sun', 2, 1, true
),
(
  '33333333-3333-3333-3333-333333333302',
  'Cultural Tours', 'جولات ثقافية', 'cultural-tours',
  'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
  'Discover Morocco''s rich heritage through guided visits to medinas, mosques, palaces, and centuries-old artisan quarters.',
  'اكتشف التراث المغربي الغني من خلال زيارات موجهة للمدن القديمة والمساجد والقصور وأحياء الحرفيين العريقة.',
  'landmark', 4, 2, true
),
(
  '33333333-3333-3333-3333-333333333303',
  'Beach Activities', 'أنشطة شاطئية', 'beach-activities',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
  'Enjoy Morocco''s stunning coastline with surfing, kitesurfing, beach relaxation, and coastal town exploration.',
  'استمتع بالساحل المغربي الخلاب مع ركوب الأمواج والاسترخاء على الشاطئ واستكشاف المدن الساحلية.',
  'waves', 2, 3, true
),
(
  '33333333-3333-3333-3333-333333333304',
  'Mountain Trekking', 'رحلات جبلية', 'mountain-trekking',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
  'Trek through the High Atlas and Rif Mountains with Berber guides, visiting remote villages and breathtaking summits.',
  'تسلق جبال الأطلس الكبير والريف مع مرشدين أمازيغ وزر القرى النائية والقمم الخلابة.',
  'mountain', 1, 4, true
),
(
  '33333333-3333-3333-3333-333333333305',
  'Food & Cooking', 'الطبخ والمأكولات', 'food-cooking',
  'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800',
  'Savor Moroccan cuisine through cooking classes, food tours, and market visits learning to prepare tagine, couscous, and pastilla.',
  'تذوق المطبخ المغربي من خلال دروس الطبخ وجولات الطعام وزيارات الأسواق لتعلم تحضير الطاجين والكسكس والبسطيلة.',
  'utensils', 1, 5, true
),
(
  '33333333-3333-3333-3333-333333333306',
  'City Walking Tours', 'جولات مشي في المدينة', 'city-walking-tours',
  'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800',
  'Explore Morocco''s most fascinating cities on foot with expert local guides who reveal hidden gems and local secrets.',
  'استكشف أروع المدن المغربية سيرا على الأقدام مع مرشدين محليين خبراء يكشفون لك الجواهر المخفية والأسرار المحلية.',
  'footprints', 2, 6, true
);

-- ============================================================================
-- TOURS (12)
-- ============================================================================
INSERT INTO tours (id, title_en, title_ar, slug, description_en, description_ar, price, duration, duration_unit, image, gallery, includes, excludes, city_id, badge, original_price, rating, reviews_count, featured, active, max_capacity) VALUES
(
  '44444444-4444-4444-4444-444444444401',
  'Sahara Desert Camel Trek', 'رحلة الجمال في الصحراء الكبرى', 'sahara-desert-camel-trek',
  'Embark on an unforgettable journey into the Sahara Desert with a traditional camel trek across the golden dunes of Erg Chebbi. Spend a magical night under the stars at a luxury desert camp, enjoy traditional Berber music around the campfire, and witness a spectacular sunrise over the sand dunes.',
  'انطلق في رحلة لا تنسى إلى الصحراء الكبرى مع رحلة جمال تقليدية عبر الكثبان الذهبية لعرق الشبي. اقض ليلة ساحرة تحت النجوم في مخيم صحراوي فاخر واستمتع بالموسيقى الأمازيغية حول نار المخيم وشاهد شروق الشمس المذهل فوق الكثبان الرملية.',
  120.00, 2, 'days',
  'https://images.unsplash.com/photo-1511185307162-264e1c5b1832?w=800',
  ARRAY['https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800', 'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800', 'https://images.unsplash.com/photo-1507142984-6a79d7d36c47?w=800'],
  ARRAY['Camel ride', 'Desert camp overnight', 'Dinner and breakfast', 'Berber music entertainment', 'Hotel pickup and drop-off'],
  ARRAY['Travel insurance', 'Personal expenses', 'Tips for guides'],
  '11111111-1111-1111-1111-111111111101',
  'BESTSELLER', 150.00, 4.9, 567, true, true, 16
),
(
  '44444444-4444-4444-4444-444444444402',
  'Marrakech Medina Walking Tour', 'جولة مشي في مدينة مراكش القديمة', 'marrakech-medina-walking-tour',
  'Discover the enchanting medina of Marrakech with an expert local guide who will lead you through centuries-old souks, hidden palaces, and vibrant squares. Visit the iconic Jemaa el-Fnaa, explore the spice market, and learn about the rich history behind every alleyway and riad.',
  'اكتشف المدينة القديمة الساحرة في مراكش مع مرشد محلي خبير يقودك عبر الأسواق العريقة والقصور المخفية والساحات النابضة بالحياة. زر ساحة جامع الفنا الشهيرة واستكشف سوق التوابل وتعرف على التاريخ الغني وراء كل زقاق ورياض.',
  35.00, 4, 'hours',
  'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800',
  ARRAY['https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800', 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800', 'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800'],
  ARRAY['Professional English-speaking guide', 'Mint tea at a traditional riad', 'Souk navigation assistance'],
  ARRAY['Food and drinks', 'Shopping expenses', 'Entry fees to palaces'],
  '11111111-1111-1111-1111-111111111101',
  'POPULAR', NULL, 4.8, 456, true, true, 20
),
(
  '44444444-4444-4444-4444-444444444403',
  'Fez Artisan Workshop Tour', 'جولة ورش الحرفيين في فاس', 'fez-artisan-workshop-tour',
  'Step into the living workshops of Fez and witness master artisans practicing centuries-old crafts. Visit the famous Chouara tannery, watch zellige tile makers, and try your hand at traditional pottery. This immersive experience reveals the soul of Moroccan craftsmanship.',
  'ادخل إلى ورش فاس الحية وشاهد الحرفيين المهرة يمارسون حرفا عمرها قرون. زر مدبغة الشوارة الشهيرة وشاهد صانعي بلاط الزليج وجرب صناعة الفخار التقليدي. هذه التجربة الغامرة تكشف روح الحرف اليدوية المغربية.',
  45.00, 5, 'hours',
  'https://images.unsplash.com/photo-1579017331263-ef82f0bbc748?w=800',
  ARRAY['https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800', 'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800', 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800'],
  ARRAY['Expert artisan guide', 'Tannery visit with explanation', 'Pottery workshop session', 'Traditional lunch'],
  ARRAY['Shopping purchases', 'Tips', 'Hotel transfer'],
  '11111111-1111-1111-1111-111111111103',
  'POPULAR', NULL, 4.7, 345, true, true, 12
),
(
  '44444444-4444-4444-4444-444444444404',
  'Atlas Mountains Day Hike', 'رحلة يومية في جبال الأطلس', 'atlas-mountains-day-hike',
  'Escape the city and trek through the stunning High Atlas Mountains with an experienced Berber guide. Hike through walnut groves and terraced villages to reach panoramic viewpoints. Enjoy a home-cooked Berber lunch in the village of Imlil with views of Mount Toubkal.',
  'اهرب من المدينة وتسلق جبال الأطلس الكبير الخلابة مع مرشد أمازيغي ذي خبرة. سر عبر بساتين الجوز والقرى المتدرجة للوصول إلى نقاط بانورامية. استمتع بغداء أمازيغي منزلي في قرية إمليل مع إطلالة على جبل توبقال.',
  55.00, 8, 'hours',
  'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800',
  ARRAY['https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800'],
  ARRAY['Berber mountain guide', 'Traditional Berber lunch', 'Transport from Marrakech', 'Hiking poles'],
  ARRAY['Hiking boots', 'Travel insurance', 'Personal snacks'],
  '11111111-1111-1111-1111-111111111101',
  NULL, NULL, 4.6, 234, true, true, 15
),
(
  '44444444-4444-4444-4444-444444444405',
  'Essaouira Beach & Surf Experience', 'تجربة الشاطئ وركوب الأمواج في الصويرة', 'essaouira-beach-surf',
  'Ride the Atlantic waves in the windy city of Essaouira with professional surf instructors. Whether you are a beginner or experienced surfer, the consistent swells and sandy beach breaks offer perfect conditions. After surfing, explore the charming fortified medina and its fresh seafood stalls.',
  'اركب أمواج المحيط الأطلسي في مدينة الرياح الصويرة مع مدربين محترفين لركوب الأمواج. سواء كنت مبتدئا أو متمرسا فإن الأمواج المتسقة والشواطئ الرملية توفر ظروفا مثالية. بعد ركوب الأمواج استكشف المدينة المحصنة الساحرة وأكشاك المأكولات البحرية الطازجة.',
  40.00, 6, 'hours',
  'https://images.unsplash.com/photo-1568454537842-d933259bb258?w=800',
  ARRAY['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', 'https://images.unsplash.com/photo-1568454537842-d933259bb258?w=800'],
  ARRAY['Surf board and wetsuit rental', 'Professional surf instructor', 'Transport from Marrakech'],
  ARRAY['Meals', 'Travel insurance', 'Personal belongings insurance'],
  '11111111-1111-1111-1111-111111111105',
  'NEW', 55.00, 4.5, 128, false, true, 10
),
(
  '44444444-4444-4444-4444-444444444406',
  'Agadir Quad Biking Adventure', 'مغامرة الدراجات الرباعية في أكادير', 'agadir-quad-biking',
  'Rev up for an adrenaline-fueled quad biking adventure through the rugged terrain surrounding Agadir. Race across sandy trails, through argan tree forests, and along dry riverbeds with stunning views of the Anti-Atlas foothills. Suitable for beginners with full safety briefing provided.',
  'استعد لمغامرة مثيرة بالدراجات الرباعية عبر التضاريس الوعرة المحيطة بأكادير. اسرع عبر المسارات الرملية وغابات شجر الأركان وعلى طول مجاري الأنهار الجافة مع مناظر خلابة لسفوح جبال الأطلس الصغير. مناسبة للمبتدئين مع توفير إرشادات السلامة الكاملة.',
  50.00, 3, 'hours',
  'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800',
  ARRAY['https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800', 'https://images.unsplash.com/photo-1560703650-ef3e0f254ae0?w=800'],
  ARRAY['Quad bike rental', 'Safety gear and helmet', 'Professional guide', 'Mint tea break'],
  ARRAY['Travel insurance', 'Gratuities', 'Photos and videos'],
  '11111111-1111-1111-1111-111111111106',
  NULL, NULL, 4.4, 87, false, true, 8
),
(
  '44444444-4444-4444-4444-444444444407',
  'Chefchaouen Blue City Tour', 'جولة المدينة الزرقاء شفشاون', 'chefchaouen-blue-city-tour',
  'Wander through the dreamy blue-washed streets of Chefchaouen with a knowledgeable local guide. Discover the history behind the blue paint, visit the 15th-century kasbah museum, and hike to the Spanish Mosque for a breathtaking panoramic view of the town against the Rif Mountains backdrop.',
  'تجول في شوارع شفشاون الزرقاء الحالمة مع مرشد محلي واسع المعرفة. اكتشف التاريخ وراء الطلاء الأزرق وزر متحف القصبة من القرن الخامس عشر وتسلق إلى المسجد الإسباني للحصول على إطلالة بانورامية خلابة على المدينة مع خلفية جبال الريف.',
  30.00, 4, 'hours',
  'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800',
  ARRAY['https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800', 'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800', 'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800'],
  ARRAY['Licensed local guide', 'Kasbah museum entry', 'Traditional mint tea'],
  ARRAY['Lunch', 'Transport to Chefchaouen', 'Personal expenses'],
  '11111111-1111-1111-1111-111111111104',
  'POPULAR', 45.00, 4.9, 312, true, true, 18
),
(
  '44444444-4444-4444-4444-444444444408',
  'Casablanca Hassan II Mosque Tour', 'جولة مسجد الحسن الثاني في الدار البيضاء', 'casablanca-hassan-ii-mosque-tour',
  'Visit the awe-inspiring Hassan II Mosque, the largest mosque in Africa and one of the few open to non-Muslims. Marvel at the intricate zellige tilework, carved cedar ceilings, and the retractable roof that opens to the sky. The mosque stands dramatically on the Atlantic shoreline.',
  'زر مسجد الحسن الثاني المذهل أكبر مسجد في أفريقيا ومن المساجد القليلة المفتوحة لغير المسلمين. تأمل الزليج المعقد والأسقف المنحوتة من خشب الأرز والسقف القابل للانزلاق الذي يفتح نحو السماء. يقف المسجد بشكل مثير على شاطئ المحيط الأطلسي.',
  15.00, 2, 'hours',
  'https://images.unsplash.com/photo-1570368786498-7a6c70b0b5b3?w=800',
  ARRAY['https://images.unsplash.com/photo-1570368786498-7a6c70b0b5b3?w=800', 'https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800', 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800'],
  ARRAY['Official mosque guide', 'Entry ticket', 'Audio guide available'],
  ARRAY['Transport', 'Food and drinks', 'Tips'],
  '11111111-1111-1111-1111-111111111102',
  NULL, NULL, 4.8, 198, true, true, 25
),
(
  '44444444-4444-4444-4444-444444444409',
  'Tangier Caves of Hercules Excursion', 'رحلة مغارات هرقل في طنجة', 'tangier-caves-of-hercules',
  'Explore the legendary Caves of Hercules on the outskirts of Tangier where the Atlantic Ocean crashes into ancient rock formations. According to myth, Hercules rested here after separating Africa from Europe. Continue to Cape Spartel, the northwestern tip of Africa, where two seas meet.',
  'استكشف مغارات هرقل الأسطورية في ضواحي طنجة حيث يتكسر المحيط الأطلسي على التكوينات الصخرية القديمة. وفقا للأسطورة استراح هرقل هنا بعد فصل أفريقيا عن أوروبا. تابع إلى رأس سبارطيل أقصى نقطة في شمال غرب أفريقيا حيث يلتقي بحران.',
  35.00, 3, 'hours',
  'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800',
  ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800', 'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800'],
  ARRAY['Transport from Tangier center', 'Cave entry fee', 'English-speaking driver-guide'],
  ARRAY['Meals', 'Personal expenses', 'Travel insurance'],
  '11111111-1111-1111-1111-111111111107',
  NULL, NULL, 4.5, 156, false, true, 15
),
(
  '44444444-4444-4444-4444-444444444410',
  'Rabat Royal Heritage Tour', 'جولة التراث الملكي في الرباط', 'rabat-royal-heritage-tour',
  'Explore Morocco''s elegant capital with visits to the iconic Hassan Tower and its unfinished mosque, the serene Kasbah of the Udayas overlooking the Bou Regreg river, and the ornate Mausoleum of Mohammed V. End with a stroll through the charming Andalusian Gardens.',
  'استكشف العاصمة المغربية الأنيقة بزيارات إلى صومعة حسان الشهيرة ومسجدها غير المكتمل وقصبة الأوداية الهادئة المطلة على نهر أبي رقراق وضريح محمد الخامس المزخرف. اختتم بنزهة في حدائق الأندلس الساحرة.',
  40.00, 5, 'hours',
  'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800',
  ARRAY['https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800', 'https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800', 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800'],
  ARRAY['Professional guide', 'All monument entries', 'Traditional Moroccan tea'],
  ARRAY['Lunch', 'Hotel pickup', 'Gratuities'],
  '11111111-1111-1111-1111-111111111108',
  NULL, NULL, 4.6, 142, false, true, 20
),
(
  '44444444-4444-4444-4444-444444444411',
  'Marrakech Hot Air Balloon Ride', 'رحلة منطاد الهواء الساخن في مراكش', 'marrakech-hot-air-balloon',
  'Soar above the palm groves and ancient villages surrounding Marrakech in a magical hot air balloon ride at sunrise. Enjoy panoramic views of the Atlas Mountains as the first light paints the landscape in golden hues. Land to a traditional Berber breakfast in the countryside.',
  'حلق فوق بساتين النخيل والقرى القديمة المحيطة بمراكش في رحلة منطاد ساحرة عند شروق الشمس. استمتع بمناظر بانورامية لجبال الأطلس مع أول ضوء يلون المنظر الطبيعي بالألوان الذهبية. انزل لتناول فطور أمازيغي تقليدي في الريف.',
  150.00, 4, 'hours',
  'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800',
  ARRAY['https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800', 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800', 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800'],
  ARRAY['Hot air balloon flight', 'Berber breakfast', 'Hotel pickup and drop-off', 'Flight certificate'],
  ARRAY['Travel insurance', 'Personal expenses', 'Gratuities'],
  '11111111-1111-1111-1111-111111111101',
  'BESTSELLER', 200.00, 5.0, 423, true, true, 8
),
(
  '44444444-4444-4444-4444-444444444412',
  'Fez Food Tasting Tour', 'جولة تذوق الطعام في فاس', 'fez-food-tasting-tour',
  'Embark on a culinary journey through the ancient streets of Fez, tasting the city''s most beloved dishes. Sample freshly baked msemen, savory briouat, slow-cooked tangia, and the legendary Fassi pastilla. Visit local bakeries, street vendors, and a traditional fondouk restaurant.',
  'انطلق في رحلة طهي عبر شوارع فاس العريقة لتذوق أشهر أطباق المدينة. تذوق المسمن الطازج والبريوات اللذيذة والطانجية المطهوة ببطء والبسطيلة الفاسية الأسطورية. زر المخابز المحلية والباعة المتجولين ومطعم فندق تقليدي.',
  38.00, 3, 'hours',
  'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800',
  ARRAY['https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800', 'https://images.unsplash.com/photo-1579017331263-ef82f0bbc748?w=800', 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800'],
  ARRAY['Local food guide', 'All food tastings (8+ stops)', 'Bottled water', 'Vegetarian options available'],
  ARRAY['Additional meals', 'Alcoholic beverages', 'Hotel transfer'],
  '11111111-1111-1111-1111-111111111103',
  'NEW', 50.00, 4.8, 267, true, true, 12
);

-- ============================================================================
-- ATTRACTIONS (8)
-- ============================================================================
INSERT INTO attractions (id, name_en, name_ar, slug, image, badge, rating, reviews_count, price, category_id, city_id, description_en, description_ar, featured, is_active) VALUES
(
  '55555555-5555-5555-5555-555555555501',
  'Jemaa el-Fnaa', 'ساحة جامع الفنا', 'jemaa-el-fnaa',
  'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800',
  'MUST VISIT', 4.8, 1245, 0.00,
  '33333333-3333-3333-3333-333333333302',
  '11111111-1111-1111-1111-111111111101',
  'The beating heart of Marrakech, Jemaa el-Fnaa is a UNESCO-recognized open-air spectacle of storytellers, musicians, snake charmers, and food stalls that transforms from a daytime market into an electrifying night bazaar.',
  'القلب النابض لمراكش، ساحة جامع الفنا معترف بها من اليونسكو كمشهد في الهواء الطلق يضم رواة القصص والموسيقيين ومروضي الأفاعي وأكشاك الطعام التي تتحول من سوق نهاري إلى بازار ليلي مثير.',
  true, true
),
(
  '55555555-5555-5555-5555-555555555502',
  'Hassan II Mosque', 'مسجد الحسن الثاني', 'hassan-ii-mosque',
  'https://images.unsplash.com/photo-1570368786498-7a6c70b0b5b3?w=800',
  'ICONIC', 4.9, 2180, 14.00,
  '33333333-3333-3333-3333-333333333302',
  '11111111-1111-1111-1111-111111111102',
  'The Hassan II Mosque in Casablanca is the largest mosque in Africa and the 5th largest in the world, with a 210-meter minaret visible from miles away. Built partially over the Atlantic Ocean, it features a retractable roof and stunning Moroccan craftsmanship.',
  'مسجد الحسن الثاني في الدار البيضاء هو أكبر مسجد في أفريقيا وخامس أكبر مسجد في العالم بمنارة يبلغ ارتفاعها 210 أمتار. بني جزئيا فوق المحيط الأطلسي ويتميز بسقف قابل للانزلاق وحرفية مغربية مذهلة.',
  true, true
),
(
  '55555555-5555-5555-5555-555555555503',
  'Majorelle Garden', 'حديقة ماجوريل', 'majorelle-garden',
  'https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800',
  'POPULAR', 4.7, 986, 8.00,
  '33333333-3333-3333-3333-333333333302',
  '11111111-1111-1111-1111-111111111101',
  'Created by French painter Jacques Majorelle and later owned by Yves Saint Laurent, this botanical garden is famous for its vivid cobalt blue buildings and exotic plant collection from five continents.',
  'أنشأها الرسام الفرنسي جاك ماجوريل ثم امتلكها إيف سان لوران، تشتهر هذه الحديقة النباتية بمبانيها ذات اللون الأزرق الكوبالتي الزاهي ومجموعة نباتاتها الغريبة من خمس قارات.',
  true, true
),
(
  '55555555-5555-5555-5555-555555555504',
  'Bahia Palace', 'قصر الباهية', 'bahia-palace',
  'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
  NULL, 4.6, 724, 8.00,
  '33333333-3333-3333-3333-333333333302',
  '11111111-1111-1111-1111-111111111101',
  'The 19th-century Bahia Palace showcases the finest of Moroccan Islamic architecture with intricate zellige tilework, carved stucco, and painted cedar wood ceilings set around tranquil courtyards and lush gardens.',
  'يعرض قصر الباهية من القرن التاسع عشر أرقى العمارة الإسلامية المغربية بزليجها المعقد والجص المنحوت وأسقف خشب الأرز المطلية المحيطة بأفنية هادئة وحدائق خضراء.',
  false, true
),
(
  '55555555-5555-5555-5555-555555555505',
  'Ait Benhaddou', 'آيت بن حدو', 'ait-benhaddou',
  'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800',
  'UNESCO', 4.8, 567, 10.00,
  '33333333-3333-3333-3333-333333333301',
  '11111111-1111-1111-1111-111111111101',
  'This UNESCO World Heritage fortified village, or ksar, along the former caravan route between the Sahara and Marrakech has served as a backdrop for films including Gladiator and Game of Thrones.',
  'هذه القرية المحصنة المصنفة ضمن التراث العالمي لليونسكو، أو القصر، على طول طريق القوافل القديم بين الصحراء ومراكش كانت خلفية لأفلام مثل المصارع وصراع العروش.',
  true, true
),
(
  '55555555-5555-5555-5555-555555555506',
  'Volubilis Ruins', 'آثار وليلي', 'volubilis-ruins',
  'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800',
  'HISTORICAL', 4.5, 342, 7.00,
  '33333333-3333-3333-3333-333333333302',
  '11111111-1111-1111-1111-111111111103',
  'Volubilis is the best-preserved Roman archaeological site in North Africa, featuring remarkably intact mosaics, triumphal arches, and basilicas dating back to the 3rd century BC in the fertile plains near Meknes.',
  'وليلي هو أفضل موقع أثري روماني محفوظ في شمال أفريقيا، يضم فسيفساء سليمة بشكل ملحوظ وأقواس النصر وكنائس تعود إلى القرن الثالث قبل الميلاد في السهول الخصبة قرب مكناس.',
  false, true
),
(
  '55555555-5555-5555-5555-555555555507',
  'Todgha Gorges', 'مضيق تودغا', 'todgha-gorges',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
  NULL, 4.7, 298, 5.00,
  '33333333-3333-3333-3333-333333333304',
  NULL,
  'The Todgha Gorges are a series of limestone river canyons in the eastern High Atlas with sheer 300-meter walls that narrow to just 10 meters apart, creating one of Morocco''s most dramatic natural landscapes and a world-class rock climbing destination.',
  'مضيق تودغا هو سلسلة من الأخاديد النهرية الكلسية في الأطلس الكبير الشرقي بجدران شاهقة ارتفاعها 300 متر تضيق حتى 10 أمتار فقط مما يخلق واحدة من أكثر المناظر الطبيعية المغربية إثارة ووجهة عالمية لتسلق الصخور.',
  false, true
),
(
  '55555555-5555-5555-5555-555555555508',
  'Kasbah of the Udayas', 'قصبة الأوداية', 'kasbah-udayas',
  'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800',
  'HERITAGE', 4.6, 412, 0.00,
  '33333333-3333-3333-3333-333333333302',
  '11111111-1111-1111-1111-111111111108',
  'Perched above the mouth of the Bou Regreg river in Rabat, the Kasbah of the Udayas is a 12th-century fortified citadel with whitewashed streets, Andalusian gardens, and sweeping views over the Atlantic Ocean.',
  'تقع قصبة الأوداية فوق مصب نهر أبي رقراق في الرباط، وهي قلعة محصنة من القرن الثاني عشر بشوارعها البيضاء وحدائقها الأندلسية وإطلالاتها الواسعة على المحيط الأطلسي.',
  false, true
);

-- ============================================================================
-- TESTIMONIALS (6)
-- ============================================================================
INSERT INTO testimonials (name, location, rating, testimonial_en, testimonial_ar, avatar, featured, approved) VALUES
(
  'Fatima Zahra El Amrani', 'Casablanca, Morocco',
  5.0,
  'Tamazirtino made our Sahara trip absolutely magical. The guides were incredibly knowledgeable and the desert camp under the stars was a once-in-a-lifetime experience. I have never felt more connected to my country''s heritage.',
  'جعلت تمازيرت رحلتنا إلى الصحراء سحرية تماما. كان المرشدون على دراية واسعة وكان المخيم الصحراوي تحت النجوم تجربة لا تتكرر. لم أشعر يوما بارتباط أعمق بتراث بلدي.',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
  true, true
),
(
  'James & Sarah Thompson', 'London, United Kingdom',
  5.0,
  'We booked the Marrakech Medina Walking Tour and it exceeded every expectation. Our guide Youssef was passionate, funny, and showed us hidden gems we would never have found on our own. Highly recommended!',
  'حجزنا جولة المشي في مدينة مراكش القديمة وتجاوزت كل توقعاتنا. كان مرشدنا يوسف شغوفا وظريفا وأرانا جواهر مخفية لم نكن لنجدها بمفردنا. ننصح بها بشدة!',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
  true, true
),
(
  'Youssef Benchekroun', 'Rabat, Morocco',
  4.5,
  'As a Moroccan, I thought I knew my country well but the Fez artisan tour opened my eyes to a whole new world of craftsmanship. Watching the tannery workers and zellige masters was truly humbling.',
  'كمغربي ظننت أنني أعرف بلدي جيدا لكن جولة الحرفيين في فاس فتحت عيني على عالم جديد من الحرف اليدوية. مشاهدة عمال المدبغة وأساتذة الزليج كانت تجربة متواضعة حقا.',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
  false, true
),
(
  'Maria Garcia', 'Barcelona, Spain',
  5.0,
  'The hot air balloon ride over Marrakech at sunrise was the highlight of our entire trip to Morocco. The views of the Atlas Mountains were breathtaking and the Berber breakfast afterwards was delicious.',
  'كانت رحلة المنطاد فوق مراكش عند شروق الشمس أبرز لحظة في رحلتنا إلى المغرب. كانت مناظر جبال الأطلس خلابة وكان الفطور الأمازيغي بعدها لذيذا.',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
  false, true
),
(
  'Amina Kettani', 'Fez, Morocco',
  4.0,
  'I took the food tasting tour in my own city and discovered restaurants and flavors I never knew existed. The tangia and pastilla stops were incredible. Perfect for foodies who want to go beyond the tourist spots.',
  'أخذت جولة تذوق الطعام في مدينتي واكتشفت مطاعم ونكهات لم أكن أعرف بوجودها. محطات الطانجية والبسطيلة كانت رائعة. مثالية لعشاق الطعام الذين يريدون تجاوز الأماكن السياحية.',
  'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=200',
  false, true
),
(
  'David Chen', 'San Francisco, USA',
  5.0,
  'Chefchaouen exceeded all my expectations as a photographer. The blue streets, the mountain backdrop, the warm local people. Our guide knew the best spots for every shot. I will be back with my family soon.',
  'تجاوزت شفشاون كل توقعاتي كمصور. الشوارع الزرقاء وخلفية الجبال والسكان المحليون الودودون. كان مرشدنا يعرف أفضل الأماكن لكل صورة. سأعود قريبا مع عائلتي.',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
  false, true
);

-- ============================================================================
-- BLOG POSTS (6)
-- ============================================================================

-- Blog Post 1: Top 10 Things to Do in Marrakech
INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, excerpt_en, excerpt_ar, cover_image, author, tags, meta_title, meta_description, meta_keywords, status, views, published_at) VALUES
(
  'Top 10 Things to Do in Marrakech',
  'أفضل 10 أنشطة في مراكش',
  'top-10-things-to-do-in-marrakech',
  '<h2>Discover the Magic of the Red City</h2>
<p>Marrakech is one of the most captivating cities in the world, where ancient traditions blend seamlessly with modern energy. Whether you are visiting for the first time or returning for another adventure, here are the ten essential experiences that make Marrakech unforgettable.</p>

<h3>1. Lose Yourself in Jemaa el-Fnaa</h3>
<p>The main square of Marrakech transforms throughout the day. By morning it hosts orange juice vendors and henna artists. By night it becomes a spectacular open-air festival of storytellers, acrobats, Gnawa musicians, and dozens of food stalls serving everything from grilled lamb to steaming snail soup. UNESCO has recognized this square as a Masterpiece of Oral and Intangible Heritage of Humanity.</p>

<h3>2. Explore the Souks</h3>
<p>The labyrinthine souks of Marrakech stretch for miles from Jemaa el-Fnaa, each section dedicated to a specific craft. Navigate through alleys of leather goods, handwoven carpets, intricate metalwork, aromatic spices, and colorful ceramics. Bargaining is expected and part of the fun. A good rule of thumb is to start at about one-third of the asking price.</p>

<h3>3. Visit Majorelle Garden</h3>
<p>Created by French painter Jacques Majorelle in 1923 and later restored by fashion designer Yves Saint Laurent, this botanical garden is a serene oasis of exotic plants set against vivid cobalt blue structures. The adjacent Berber Museum and YSL Museum are well worth the visit.</p>

<h3>4. Marvel at Bahia Palace</h3>
<p>Built in the late 19th century for Si Moussa, grand vizier of the sultan, Bahia Palace is a masterpiece of Moroccan architecture. Wander through 150 rooms featuring painted cedar ceilings, zellige tilework, sculpted stucco, and peaceful courtyards with fountains and fruit trees.</p>

<h3>5. Take a Cooking Class</h3>
<p>Moroccan cuisine is among the world''s most flavorful. Join a cooking class to learn how to prepare authentic tagine, couscous, harira soup, and Moroccan salads. Most classes include a visit to a local market to select fresh ingredients with your chef instructor.</p>

<h3>6. Day Trip to the Atlas Mountains</h3>
<p>Just an hour from Marrakech, the High Atlas Mountains offer dramatic scenery, Berber villages, and excellent hiking. The Imlil Valley is the most popular base, and from there you can trek toward Toubkal, North Africa''s highest peak at 4,167 meters.</p>

<h3>7. Relax in a Traditional Hammam</h3>
<p>The Moroccan hammam is a centuries-old bathing ritual that is an essential cultural experience. Choose from authentic neighborhood hammams or luxurious spa versions. The process involves steam, black soap scrubbing, and a ghassoul clay mask that leaves your skin incredibly soft.</p>

<h3>8. Photograph the Saadian Tombs</h3>
<p>Rediscovered in 1917, the Saadian Tombs date back to the dynasty of Sultan Ahmad al-Mansur in the 16th century. The mausoleum of the twelve columns is exquisitely decorated with Italian Carrara marble and intricate carved cedar.</p>

<h3>9. Watch the Sunset from a Rooftop</h3>
<p>Marrakech has dozens of rooftop terraces offering panoramic views of the medina, the Koutoubia Mosque minaret, and the Atlas Mountains in the distance. Order a glass of fresh orange juice or mint tea and watch the city turn golden as the sun sets.</p>

<h3>10. Experience a Riad Stay</h3>
<p>A riad is a traditional Moroccan house with an interior garden or courtyard. Many have been converted into boutique guesthouses offering an intimate alternative to hotels. Staying in the medina gives you the authentic experience of waking up to the call to prayer and stepping directly into the ancient streets.</p>

<h2>Planning Your Visit</h2>
<p>The best time to visit Marrakech is during spring (March to May) or autumn (September to November) when temperatures are pleasant. Summer can be extremely hot with temperatures exceeding 40 degrees Celsius. Winter is mild but evenings can be cool. Most attractions are within walking distance in the medina, making Marrakech a wonderfully walkable city.</p>',

  '<h2>اكتشف سحر المدينة الحمراء</h2>
<p>مراكش واحدة من أكثر المدن جاذبية في العالم، حيث تمتزج التقاليد القديمة بسلاسة مع الطاقة الحديثة. سواء كنت تزورها للمرة الأولى أو تعود لمغامرة أخرى، إليك عشر تجارب أساسية تجعل مراكش لا تنسى.</p>

<h3>1. ضع نفسك في ساحة جامع الفنا</h3>
<p>تتحول الساحة الرئيسية لمراكش على مدار اليوم. في الصباح تستضيف باعة عصير البرتقال وفنانات الحناء. في الليل تصبح مهرجانا مذهلا في الهواء الطلق من رواة القصص والبهلوانيين وموسيقيي الكناوة وعشرات أكشاك الطعام. اعترفت اليونسكو بهذه الساحة كتحفة من التراث الشفهي وغير المادي للإنسانية.</p>

<h3>2. استكشف الأسواق</h3>
<p>تمتد أسواق مراكش المتاهية لأميال من ساحة جامع الفنا، كل قسم مخصص لحرفة معينة. تنقل عبر أزقة المنتجات الجلدية والسجاد المنسوج يدويا والأعمال المعدنية المعقدة والتوابل العطرية والسيراميك الملون. المساومة متوقعة وجزء من المتعة.</p>

<h3>3. زر حديقة ماجوريل</h3>
<p>أنشأها الرسام الفرنسي جاك ماجوريل عام 1923 ورممها لاحقا مصمم الأزياء إيف سان لوران، هذه الحديقة النباتية واحة هادئة من النباتات الغريبة على خلفية هياكل زرقاء زاهية. متحف البربر ومتحف إيف سان لوران المجاوران يستحقان الزيارة.</p>

<h3>4. تأمل قصر الباهية</h3>
<p>بني في أواخر القرن التاسع عشر للوزير الأعظم سي موسى، قصر الباهية تحفة من العمارة المغربية. تجول في 150 غرفة تتميز بأسقف أرز مطلية وزليج وجص منحوت وأفنية هادئة بنوافير وأشجار فاكهة.</p>

<h3>5. شارك في دروس الطبخ</h3>
<p>المطبخ المغربي من أكثر المطابخ نكهة في العالم. انضم إلى دروس الطبخ لتعلم تحضير الطاجين والكسكس وحساء الحريرة والسلطات المغربية الأصيلة. تشمل معظم الدروس زيارة للسوق المحلي لاختيار المكونات الطازجة.</p>

<h3>6. رحلة يومية إلى جبال الأطلس</h3>
<p>على بعد ساعة فقط من مراكش، تقدم جبال الأطلس الكبير مناظر درامية وقرى أمازيغية ومسارات مشي ممتازة. وادي إمليل هو القاعدة الأكثر شعبية ومنه يمكنك التسلق نحو توبقال أعلى قمة في شمال أفريقيا بارتفاع 4167 مترا.</p>

<h3>7. استرخ في حمام تقليدي</h3>
<p>الحمام المغربي طقس استحمام عمره قرون وهو تجربة ثقافية أساسية. اختر بين حمامات الأحياء الأصيلة أو النسخ الفاخرة من المنتجعات الصحية. تشمل العملية البخار والتقشير بالصابون الأسود وقناع الغاسول الذي يترك بشرتك ناعمة بشكل لا يصدق.</p>

<h3>8. صور مقابر السعديين</h3>
<p>أعيد اكتشافها عام 1917، تعود مقابر السعديين إلى سلالة السلطان أحمد المنصور في القرن السادس عشر. ضريح الاثني عشر عمودا مزين بشكل رائع برخام كرارا الإيطالي والأرز المنحوت المعقد.</p>

<h3>9. شاهد غروب الشمس من سطح</h3>
<p>تضم مراكش عشرات التراسات على الأسطح التي توفر مناظر بانورامية للمدينة القديمة ومئذنة مسجد الكتبية وجبال الأطلس في الأفق. اطلب كأس عصير برتقال طازج أو شاي بالنعناع وشاهد المدينة تتحول إلى اللون الذهبي.</p>

<h3>10. عش تجربة الرياض</h3>
<p>الرياض هو منزل مغربي تقليدي بحديقة داخلية أو فناء. تحول كثير منها إلى بيوت ضيافة بوتيك توفر بديلا حميما للفنادق. الإقامة في المدينة القديمة تمنحك تجربة أصيلة من الاستيقاظ على صوت الأذان والخروج مباشرة إلى الشوارع العريقة.</p>

<h2>التخطيط لزيارتك</h2>
<p>أفضل وقت لزيارة مراكش هو خلال الربيع (مارس إلى مايو) أو الخريف (سبتمبر إلى نوفمبر) عندما تكون درجات الحرارة لطيفة. يمكن أن يكون الصيف حارا للغاية مع تجاوز درجات الحرارة 40 درجة مئوية. الشتاء معتدل لكن الأمسيات قد تكون باردة.</p>',

  'Discover the top ten must-do experiences in Marrakech, from the legendary Jemaa el-Fnaa square to hidden gardens and rooftop sunsets in the Red City.',
  'اكتشف أفضل عشر تجارب لا بد منها في مراكش، من ساحة جامع الفنا الأسطورية إلى الحدائق المخفية وغروب الشمس من الأسطح في المدينة الحمراء.',
  'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800',
  'Tamazirtino Team',
  ARRAY['marrakech', 'travel-guide', 'things-to-do', 'morocco'],
  'Top 10 Things to Do in Marrakech | Tamazirtino Travel Guide',
  'Plan your perfect Marrakech trip with our guide to the top 10 must-do experiences, from Jemaa el-Fnaa to Atlas Mountain day trips.',
  ARRAY['marrakech', 'morocco travel', 'things to do marrakech', 'jemaa el fnaa', 'moroccan souks'],
  'published', 4230,
  '2026-01-05T10:00:00Z'
);

-- Blog Post 2: Sahara Desert Guide
INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, excerpt_en, excerpt_ar, cover_image, author, tags, meta_title, meta_description, meta_keywords, status, views, published_at) VALUES
(
  'A Complete Guide to the Sahara Desert',
  'دليلك الشامل للصحراء الكبرى',
  'complete-guide-sahara-desert',
  '<h2>The World''s Largest Hot Desert Awaits</h2>
<p>The Sahara Desert is the most iconic landscape in Morocco and one of the most extraordinary natural wonders on Earth. Stretching across 9.2 million square kilometers of North Africa, Morocco''s portion of the Sahara offers some of the most accessible and spectacular desert experiences available anywhere. From towering sand dunes to ancient caravan routes, here is everything you need to know to plan your Sahara adventure.</p>

<h3>Where to Go: Erg Chebbi vs Erg Chigaga</h3>
<p>Morocco has two main sand dune regions worth visiting. Erg Chebbi near Merzouga is the most popular, featuring golden-orange dunes reaching up to 150 meters in height. It is more accessible, roughly 9 hours by road from Marrakech, and offers a wide range of accommodation from budget to luxury. Erg Chigaga near M''Hamid is more remote and less touristic, with dunes stretching 40 kilometers long. Reaching it requires a 4x4 vehicle and adds to the feeling of true desert isolation.</p>

<h3>The Classic Desert Experience</h3>
<p>Most visitors opt for a two or three day tour from Marrakech. The journey itself is part of the experience, crossing the High Atlas Mountains via the Tizi n''Tichka pass, passing through the Valley of Roses, and stopping at the stunning Ait Benhaddou kasbah. Upon reaching the edge of the desert, you mount camels for a one to two hour ride into the dunes to reach your desert camp.</p>

<h3>Desert Camps: What to Expect</h3>
<p>Desert camps range from basic bivouac-style tents to luxurious glamping experiences with private bathrooms, electricity, and even swimming pools. A standard camp typically includes Berber tents with comfortable mattresses, a communal dining tent, and shared bathroom facilities. Evenings feature a traditional dinner of tagine or couscous followed by drumming and singing around the campfire. The highlight for most visitors is sleeping under one of the clearest, most star-filled skies they have ever seen.</p>

<h3>Best Time to Visit</h3>
<p>The ideal months for a Sahara trip are October through April when daytime temperatures are pleasant, ranging from 20 to 30 degrees Celsius. Summer temperatures can exceed 50 degrees Celsius and are not recommended. Winter nights in the desert can drop to near freezing, so bring warm layers. Spring occasionally brings sandstorms, so check weather forecasts before booking.</p>

<h3>What to Pack</h3>
<ul>
<li>Lightweight, breathable clothing that covers arms and legs for sun protection</li>
<li>A warm jacket or fleece for cold desert nights</li>
<li>A scarf or turban to protect from sand and wind</li>
<li>Sturdy sandals or shoes suitable for walking on sand</li>
<li>Sunscreen with high SPF, sunglasses, and a hat</li>
<li>Camera with extra batteries as charging may be limited</li>
<li>A headlamp or torch for navigating camp at night</li>
<li>Reusable water bottle as hydration is critical</li>
</ul>

<h3>Cultural Etiquette</h3>
<p>The desert is home to nomadic Berber and Tuareg communities who have traversed these sands for centuries. When visiting, respect local customs by dressing modestly, asking permission before photographing people, and learning a few words of Amazigh or Arabic. Your guides are often from these communities and sharing their stories and traditions is part of what makes the experience so meaningful.</p>

<h3>Activities in the Desert</h3>
<p>Beyond camel trekking, the Sahara offers sandboarding down the dunes, quad biking across the flats, 4x4 excursions to remote oases, and stargazing sessions. Some camps offer astronomical telescopes and guided constellation tours. For the adventurous, multi-day camel treks deeper into the desert provide an even more immersive experience.</p>

<h2>Booking Your Trip</h2>
<p>We recommend booking your Sahara experience at least two weeks in advance, especially during peak season from October to December and March to April. Our Sahara Desert Camel Trek tour handles all logistics including comfortable transport, experienced guides, and carefully selected desert camps to ensure an unforgettable experience.</p>',

  '<h2>أكبر صحراء حارة في العالم تنتظرك</h2>
<p>الصحراء الكبرى هي المنظر الطبيعي الأكثر شهرة في المغرب وواحدة من أكثر العجائب الطبيعية إثارة على وجه الأرض. تمتد على مساحة 9.2 مليون كيلومتر مربع من شمال أفريقيا، ويقدم الجزء المغربي من الصحراء بعض أكثر تجارب الصحراء إمكانية وروعة. من الكثبان الرملية الشاهقة إلى طرق القوافل القديمة، إليك كل ما تحتاج معرفته لتخطيط مغامرتك الصحراوية.</p>

<h3>أين تذهب: عرق الشبي أم عرق الشقاقة</h3>
<p>لدى المغرب منطقتان رئيسيتان للكثبان الرملية تستحقان الزيارة. عرق الشبي قرب مرزوقة هو الأكثر شعبية، ويتميز بكثبان ذهبية برتقالية يصل ارتفاعها إلى 150 مترا. وهو أكثر سهولة في الوصول على بعد نحو 9 ساعات بالطريق من مراكش. عرق الشقاقة قرب محاميد أكثر بعدا وأقل سياحة مع كثبان تمتد 40 كيلومترا.</p>

<h3>تجربة الصحراء الكلاسيكية</h3>
<p>يختار معظم الزوار جولة مدتها يومان أو ثلاثة أيام من مراكش. الرحلة نفسها جزء من التجربة، حيث تعبر جبال الأطلس الكبير عبر ممر تيزي نتيشكا وتمر بوادي الورود وتتوقف عند قصبة آيت بن حدو المذهلة. عند الوصول إلى حافة الصحراء تركب الجمال لمدة ساعة أو ساعتين عبر الكثبان للوصول إلى المخيم.</p>

<h3>المخيمات الصحراوية: ماذا تتوقع</h3>
<p>تتراوح المخيمات الصحراوية من خيام بسيطة إلى تجارب تخييم فاخرة مع حمامات خاصة وكهرباء. يشمل المخيم القياسي عادة خياما أمازيغية بمراتب مريحة وخيمة طعام مشتركة ومرافق حمام مشتركة. تتميز الأمسيات بعشاء تقليدي من الطاجين أو الكسكس يتبعه العزف على الطبول والغناء حول نار المخيم.</p>

<h3>أفضل وقت للزيارة</h3>
<p>الأشهر المثالية لرحلة الصحراء هي من أكتوبر إلى أبريل عندما تكون درجات الحرارة النهارية لطيفة بين 20 و30 درجة مئوية. يمكن أن تتجاوز درجات حرارة الصيف 50 درجة مئوية ولا ينصح بها. ليالي الشتاء في الصحراء يمكن أن تنخفض إلى ما يقارب التجمد فأحضر طبقات دافئة.</p>

<h3>ماذا تحزم</h3>
<ul>
<li>ملابس خفيفة تغطي الذراعين والساقين للحماية من الشمس</li>
<li>سترة دافئة لليالي الصحراء الباردة</li>
<li>وشاح أو عمامة للحماية من الرمل والرياح</li>
<li>صنادل أو أحذية متينة مناسبة للمشي على الرمال</li>
<li>واقي شمس عالي الحماية ونظارات شمسية وقبعة</li>
<li>كاميرا مع بطاريات إضافية</li>
<li>مصباح رأس للتنقل في المخيم ليلا</li>
<li>زجاجة ماء قابلة لإعادة الاستخدام</li>
</ul>

<h3>آداب ثقافية</h3>
<p>الصحراء موطن المجتمعات الأمازيغية والطوارق البدوية التي جابت هذه الرمال لقرون. عند الزيارة احترم العادات المحلية بارتداء ملابس محتشمة واستئذن قبل تصوير الناس وتعلم بضع كلمات من الأمازيغية أو العربية.</p>

<h3>أنشطة في الصحراء</h3>
<p>بالإضافة إلى رحلات الجمال تقدم الصحراء التزلج على الرمال وركوب الدراجات الرباعية ورحلات الدفع الرباعي إلى الواحات النائية وجلسات مراقبة النجوم. تقدم بعض المخيمات تلسكوبات فلكية وجولات موجهة للأبراج النجمية.</p>

<h2>احجز رحلتك</h2>
<p>ننصح بحجز تجربتك الصحراوية قبل أسبوعين على الأقل خاصة خلال موسم الذروة من أكتوبر إلى ديسمبر ومن مارس إلى أبريل. تتولى جولتنا لرحلة الجمال في الصحراء الكبرى جميع الترتيبات اللوجستية لضمان تجربة لا تنسى.</p>',

  'Everything you need to know about visiting Morocco''s Sahara Desert, from choosing between Erg Chebbi and Erg Chigaga to packing tips and the best time to go.',
  'كل ما تحتاج معرفته عن زيارة الصحراء الكبرى المغربية، من الاختيار بين عرق الشبي وعرق الشقاقة إلى نصائح التحضير وأفضل وقت للزيارة.',
  'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800',
  'Tamazirtino Team',
  ARRAY['sahara', 'desert', 'travel-guide', 'morocco', 'camping'],
  'Complete Guide to the Sahara Desert | Tamazirtino',
  'Plan your Sahara Desert adventure with our complete guide covering Erg Chebbi, desert camps, camel treks, and essential packing tips.',
  ARRAY['sahara desert', 'morocco desert', 'erg chebbi', 'camel trek', 'desert camping morocco'],
  'published', 3870,
  '2026-01-08T10:00:00Z'
);

-- Blog Post 3: Moroccan Food
INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, excerpt_en, excerpt_ar, cover_image, author, tags, meta_title, meta_description, meta_keywords, status, views, published_at) VALUES
(
  'Moroccan Food: A Culinary Journey',
  'المطبخ المغربي: رحلة في عالم النكهات',
  'moroccan-food-culinary-journey',
  '<h2>A Feast for the Senses</h2>
<p>Moroccan cuisine is a rich tapestry woven from Berber, Arab, Andalusian, and Mediterranean influences over centuries. Recognized by UNESCO as an intangible cultural heritage, Moroccan cooking is defined by its complex spice blends, slow-cooking techniques, and the communal tradition of sharing meals. From fragrant tagines to crispy pastilla, here is your guide to the essential dishes and flavors of Morocco.</p>

<h3>The Essential Dishes</h3>

<h3>Tagine</h3>
<p>Named after the conical clay pot it is cooked in, tagine is Morocco''s signature dish. The slow-cooking process allows meat, vegetables, and spices to meld into intensely flavorful stews. Popular varieties include chicken with preserved lemons and olives, lamb with prunes and almonds, and kefta tagine with eggs. Each region has its own specialty, and no two family recipes are exactly alike.</p>

<h3>Couscous</h3>
<p>Couscous is the national dish of Morocco, traditionally served on Fridays after the midday prayer. Hand-rolled semolina granules are steamed multiple times in a couscoussier and topped with a rich stew of seven vegetables, chickpeas, and tender meat. The art of hand-rolling couscous is passed down through generations and is a source of pride for Moroccan families.</p>

<h3>Pastilla (B''stilla)</h3>
<p>This remarkable dish exemplifies the Moroccan mastery of balancing sweet and savory. Originally from Fez, pastilla layers flaky warqa pastry with slow-cooked pigeon or chicken, spiced almonds, eggs, and a dusting of cinnamon and powdered sugar. The contrast of textures and flavors makes it one of the most sophisticated dishes in North African cuisine.</p>

<h3>Harira</h3>
<p>This hearty tomato-based soup is the traditional dish for breaking the Ramadan fast. Made with lentils, chickpeas, tomatoes, fresh herbs, and sometimes lamb, harira is seasoned with ginger, cinnamon, and saffron. It is typically served with dates and chebakia, a sesame cookie soaked in honey.</p>

<h3>Moroccan Salads</h3>
<p>No Moroccan meal begins without an array of salads. Unlike Western salads, these are cooked preparations served at room temperature. Zaalouk is a smoky eggplant and tomato dip. Taktouka combines roasted peppers with tomatoes and garlic. Carrot salad is spiced with cumin and dressed with orange blossom water. These small plates are meant for sharing with bread.</p>

<h3>The Spice Palette</h3>
<p>Moroccan cooking relies on a carefully balanced blend of spices rather than heat. The essential spices include cumin, paprika, turmeric, ginger, cinnamon, saffron, and the famous ras el hanout, a complex blend that can contain up to thirty different spices. Preserved lemons and olives add brightness, while honey and dried fruits provide sweetness.</p>

<h3>Street Food</h3>
<p>Morocco''s street food culture is vibrant and delicious. In Marrakech, Jemaa el-Fnaa comes alive each evening with stalls serving grilled meats, fresh snail soup, sheep head, and fried fish. Throughout the country you will find msemen flatbread, sfenj doughnuts, and freshly squeezed orange juice for just a few dirhams.</p>

<h3>Mint Tea: The National Drink</h3>
<p>Moroccan mint tea, called atay, is far more than a beverage. It is a symbol of hospitality, friendship, and tradition. Made with Chinese gunpowder green tea, fresh spearmint, and generous amounts of sugar, it is poured from a height to create a frothy top. Refusing tea is considered impolite, and the ritual of preparation and serving is an art form in itself.</p>

<h3>Where to Eat</h3>
<p>For the most authentic experience, seek out family-run restaurants in the medinas rather than tourist-oriented establishments. In Fez, try the legendary tangia cooked in the embers of a hammam furnace. In Marrakech, the hole-in-the-wall restaurants on Rue Bani Marine serve some of the best tagines in the city. For a special occasion, book a traditional diffa feast at a riad.</p>

<h2>Take the Flavors Home</h2>
<p>Visit the spice souks to purchase ras el hanout, preserved lemons, and argan oil to recreate Moroccan flavors in your own kitchen. Many riads and cooking schools offer classes where you can learn recipes directly from Moroccan home cooks and bring the culinary traditions home with you.</p>',

  '<h2>وليمة للحواس</h2>
<p>المطبخ المغربي نسيج غني منسوج من التأثيرات الأمازيغية والعربية والأندلسية والمتوسطية عبر قرون. معترف به من اليونسكو كتراث ثقافي غير مادي، يتميز الطبخ المغربي بمزيج التوابل المعقد وتقنيات الطهي البطيء وتقليد مشاركة الوجبات الجماعية. من الطواجن العطرة إلى البسطيلة المقرمشة، إليك دليلك إلى الأطباق والنكهات الأساسية في المغرب.</p>

<h3>الأطباق الأساسية</h3>

<h3>الطاجين</h3>
<p>سمي على اسم وعاء الطين المخروطي الذي يطهى فيه، الطاجين هو الطبق المميز للمغرب. تسمح عملية الطهي البطيء للحم والخضروات والتوابل بالاندماج في أطباق غنية بالنكهة. تشمل الأصناف الشائعة الدجاج بالليمون المصبر والزيتون، ولحم الغنم بالبرقوق واللوز، وطاجين الكفتة بالبيض.</p>

<h3>الكسكس</h3>
<p>الكسكس هو الطبق الوطني للمغرب، يقدم تقليديا يوم الجمعة بعد صلاة الظهر. تطهى حبيبات السميد المدحرجة يدويا على البخار عدة مرات في الكسكاس وتغطى بمرق غني من سبع خضروات والحمص واللحم الطري. فن دحرجة الكسكس يدويا ينتقل عبر الأجيال ومصدر فخر للعائلات المغربية.</p>

<h3>البسطيلة</h3>
<p>يجسد هذا الطبق الرائع إتقان المغاربة للتوازن بين الحلو والمالح. أصلها من فاس، تتكون البسطيلة من طبقات من عجينة الورقة الهشة مع الدجاج أو الحمام المطهو ببطء واللوز المتبل والبيض ورشة من القرفة والسكر الناعم.</p>

<h3>الحريرة</h3>
<p>هذا الحساء الشهي القائم على الطماطم هو الطبق التقليدي لإفطار رمضان. يصنع من العدس والحمص والطماطم والأعشاب الطازجة وأحيانا اللحم، ويتبل بالزنجبيل والقرفة والزعفران. يقدم عادة مع التمر والشباكية.</p>

<h3>السلطات المغربية</h3>
<p>لا تبدأ وجبة مغربية بدون مجموعة من السلطات. الزعلوك سلطة باذنجان وطماطم مدخنة. التكتوكة تجمع الفلفل المشوي مع الطماطم والثوم. سلطة الجزر متبلة بالكمون ومعطرة بماء الزهر. هذه الأطباق الصغيرة مخصصة للمشاركة مع الخبز.</p>

<h3>لوحة التوابل</h3>
<p>يعتمد الطبخ المغربي على مزيج متوازن بعناية من التوابل. التوابل الأساسية تشمل الكمون والبابريكا والكركم والزنجبيل والقرفة والزعفران ورأس الحانوت الشهير الذي يمكن أن يحتوي على ما يصل إلى ثلاثين نوعا مختلفا من التوابل.</p>

<h3>طعام الشارع</h3>
<p>ثقافة طعام الشارع في المغرب نابضة ولذيذة. في مراكش تنبض ساحة جامع الفنا بالحياة كل مساء بأكشاك تقدم اللحوم المشوية وحساء الحلزون والرؤوس المشوية والسمك المقلي. في جميع أنحاء البلاد ستجد المسمن والسفنج وعصير البرتقال الطازج بدراهم قليلة.</p>

<h3>الشاي بالنعناع: المشروب الوطني</h3>
<p>الشاي المغربي بالنعناع المسمى أتاي هو أكثر من مجرد مشروب. إنه رمز للضيافة والصداقة والتقاليد. يصنع من الشاي الأخضر الصيني ونعناع طازج وكميات سخية من السكر ويصب من ارتفاع لتكوين رغوة. رفض الشاي يعتبر غير مهذب وطقوس التحضير والتقديم هي فن بحد ذاته.</p>

<h3>أين تأكل</h3>
<p>للحصول على أكثر تجربة أصالة ابحث عن المطاعم العائلية في المدن القديمة بدلا من المطاعم السياحية. في فاس جرب الطانجية الأسطورية المطبوخة في جمر فرن الحمام. في مراكش تقدم المطاعم الصغيرة في شارع بني مرين بعض أفضل الطواجن في المدينة.</p>

<h2>خذ النكهات معك إلى المنزل</h2>
<p>زر أسواق التوابل لشراء رأس الحانوت والليمون المصبر وزيت الأركان لإعادة خلق النكهات المغربية في مطبخك. تقدم العديد من الرياضات ومدارس الطبخ دروسا حيث يمكنك تعلم الوصفات مباشرة من الطباخين المغاربة المنزليين.</p>',

  'Explore the rich flavors of Moroccan cuisine, from iconic tagines and couscous to street food and the ritual of mint tea in this comprehensive culinary guide.',
  'استكشف النكهات الغنية للمطبخ المغربي، من الطواجن والكسكس الشهيرة إلى طعام الشارع وطقوس الشاي بالنعناع في هذا الدليل الشامل.',
  'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800',
  'Tamazirtino Team',
  ARRAY['food', 'cuisine', 'moroccan-food', 'tagine', 'couscous'],
  'Moroccan Food: A Culinary Journey | Tamazirtino',
  'Discover the essential dishes, spices, and food traditions of Morocco from tagine to pastilla in our comprehensive Moroccan food guide.',
  ARRAY['moroccan food', 'tagine', 'couscous', 'moroccan cuisine', 'mint tea morocco'],
  'published', 2940,
  '2026-01-12T10:00:00Z'
);

-- Blog Post 4: Chefchaouen
INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, excerpt_en, excerpt_ar, cover_image, author, tags, meta_title, meta_description, meta_keywords, status, views, published_at) VALUES
(
  'Chefchaouen: The Blue Pearl of Morocco',
  'شفشاون: اللؤلؤة الزرقاء',
  'chefchaouen-blue-pearl-morocco',
  '<h2>Why Is Chefchaouen Blue?</h2>
<p>Tucked into the rugged Rif Mountains of northern Morocco, Chefchaouen is one of the most photogenic towns on the planet. Its medina is painted in every imaginable shade of blue, from powder blue doorways to deep indigo walls and turquoise staircases. The origin of the blue paint is debated. Some say Jewish refugees fleeing the Spanish Inquisition in the 1930s introduced the tradition, as blue symbolizes the sky and heaven in their faith. Others claim the paint simply repels mosquitoes. Whatever the reason, the result is a town of extraordinary beauty.</p>

<h3>Getting There</h3>
<p>Chefchaouen is located roughly 110 kilometers south of Tangier and 200 kilometers from Fez. The journey from either city takes approximately 3 to 4 hours by car or shared taxi, winding through dramatic mountain scenery. CTM and Supratours buses run daily services from major cities. There is no airport in Chefchaouen, with the nearest being Tangier Ibn Battouta Airport.</p>

<h3>Exploring the Medina</h3>
<p>The medina of Chefchaouen is compact and relatively easy to navigate compared to Fez or Marrakech. The main square, Place Outa el Hammam, is dominated by the 15th-century kasbah with its lovely gardens and ethnographic museum. From here, narrow lanes wind past blue-washed houses adorned with pots of geraniums, wrought-iron window grilles, and cats napping on painted steps. Every corner presents a new photographic opportunity.</p>

<h3>Top Things to Do</h3>
<ul>
<li>Photograph the blue streets, especially Rue El Haouta and the area around Ras El Ma waterfall</li>
<li>Visit the Kasbah Museum and its peaceful Andalusian garden</li>
<li>Hike to the Spanish Mosque on the hill for a panoramic sunset view of the entire town</li>
<li>Walk to the Ras El Ma waterfall where local women wash wool and clothes</li>
<li>Shop for locally made goat cheese, woven blankets, and leather goods</li>
<li>Day hike in the Talassemtane National Park through cedar and fir forests</li>
<li>Visit the God''s Bridge natural rock formation in nearby Akchour</li>
</ul>

<h3>The Food Scene</h3>
<p>Chefchaouen has a distinct culinary identity shaped by its mountain setting. Try the local goat cheese, called jben, sold fresh in the markets. The town is known for its hearty soups and stews perfect for cool mountain evenings. Restaurants around Place Outa el Hammam serve excellent tagines and fresh trout from mountain streams. The local bread, baked in communal wood-fired ovens, is some of the best in Morocco.</p>

<h3>Where to Stay</h3>
<p>The medina has dozens of charming riads and guesthouses, many with rooftop terraces offering views of the blue town and mountains. For the most atmospheric experience, choose accommodation within the medina walls. Budget travelers will find excellent hostels, while luxury seekers can book riads with hammams and pools. Book ahead during spring and autumn when the town is busiest.</p>

<h3>Best Time to Visit</h3>
<p>Spring from March to May and autumn from September to November offer the most pleasant weather with temperatures around 15 to 25 degrees Celsius. Summer can be warm but the mountain elevation keeps it cooler than other Moroccan cities. Winter brings occasional rain and cold nights but also fewer tourists and a moody atmospheric beauty. The annual festival of Alegria in June celebrates the town''s culture with music and art.</p>

<h3>Day Trips from Chefchaouen</h3>
<p>The surrounding Rif Mountains offer excellent hiking and nature experiences. The Akchour waterfalls, a two-hour hike from the trailhead, cascade through lush forest into emerald pools perfect for swimming. Talassemtane National Park protects rare Moroccan fir trees and offers multi-day trekking routes. The nearby town of Ouazzane is a quieter pilgrimage city worth a half-day visit.</p>

<h2>Practical Tips</h2>
<p>Chefchaouen is one of Morocco''s safest and most relaxed towns for travelers. Bring comfortable walking shoes as the medina streets are steep and uneven. Respect locals when photographing and always ask permission for portrait shots. The town has good WiFi in most cafes and riads. ATMs are available on Avenue Hassan II near the medina entrance.</p>',

  '<h2>لماذا شفشاون زرقاء؟</h2>
<p>تقع شفشاون في أحضان جبال الريف الوعرة في شمال المغرب، وهي واحدة من أكثر المدن جمالا على وجه الكوكب. مدينتها القديمة مطلية بكل درجة يمكن تخيلها من اللون الأزرق، من أبواب زرقاء فاتحة إلى جدران نيلية عميقة ودرجات فيروزية. يقول البعض إن اللاجئين اليهود الفارين من محاكم التفتيش الإسبانية في الثلاثينيات قدموا هذا التقليد حيث يرمز الأزرق إلى السماء والجنة في عقيدتهم. ويدعي آخرون أن الطلاء يطرد البعوض ببساطة. مهما كان السبب فالنتيجة مدينة ذات جمال استثنائي.</p>

<h3>الوصول إلى هناك</h3>
<p>تقع شفشاون على بعد نحو 110 كيلومترات جنوب طنجة و200 كيلومتر من فاس. تستغرق الرحلة من أي من المدينتين حوالي 3 إلى 4 ساعات بالسيارة عبر مناظر جبلية درامية. تسير حافلات CTM وسوبراتور يوميا من المدن الكبرى.</p>

<h3>استكشاف المدينة القديمة</h3>
<p>مدينة شفشاون القديمة مدمجة وسهلة التنقل نسبيا مقارنة بفاس أو مراكش. الساحة الرئيسية وطاء الحمام تهيمن عليها قصبة من القرن الخامس عشر بحدائقها الجميلة ومتحفها الإثنوغرافي. من هنا تتعرج أزقة ضيقة بين المنازل الزرقاء المزينة بأواني إبرة الراعي والقطط النائمة على الدرجات الملونة.</p>

<h3>أفضل الأنشطة</h3>
<ul>
<li>تصوير الشوارع الزرقاء خاصة شارع الحوتة ومنطقة حول شلال رأس الماء</li>
<li>زيارة متحف القصبة وحديقته الأندلسية الهادئة</li>
<li>التسلق إلى المسجد الإسباني على التل لمشاهدة غروب شمس بانورامي</li>
<li>المشي إلى شلال رأس الماء حيث تغسل النساء المحليات الصوف</li>
<li>التسوق لشراء جبن الماعز المحلي والبطانيات المنسوجة والمنتجات الجلدية</li>
<li>رحلة مشي يومية في منتزه تلاسمطان الوطني عبر غابات الأرز والتنوب</li>
<li>زيارة جسر الله وهو تشكيل صخري طبيعي في أكشور القريبة</li>
</ul>

<h3>المشهد الغذائي</h3>
<p>لشفشاون هوية طهوية مميزة تشكلت من موقعها الجبلي. جرب جبن الماعز المحلي المسمى الجبن الذي يباع طازجا في الأسواق. تشتهر المدينة بالحساء واليخنات الشهية المثالية لأمسيات الجبل الباردة. تقدم المطاعم حول ساحة وطاء الحمام طواجن ممتازة وسمك السلمون المرقط من الجداول الجبلية.</p>

<h3>أين تقيم</h3>
<p>تضم المدينة القديمة عشرات الرياضات وبيوت الضيافة الساحرة مع تراسات سطحية تطل على المدينة الزرقاء والجبال. للحصول على أكثر تجربة أجواء اختر إقامة داخل أسوار المدينة القديمة. احجز مسبقا خلال الربيع والخريف عندما تكون المدينة أكثر ازدحاما.</p>

<h3>أفضل وقت للزيارة</h3>
<p>الربيع من مارس إلى مايو والخريف من سبتمبر إلى نوفمبر يوفران أفضل طقس بدرجات حرارة حوالي 15 إلى 25 درجة مئوية. الصيف يمكن أن يكون دافئا لكن ارتفاع الجبل يبقيه أبرد من المدن المغربية الأخرى. الشتاء يجلب أمطارا عرضية وليالي باردة لكن أيضا سياحا أقل وجمالا جويا مميزا.</p>

<h3>رحلات يومية من شفشاون</h3>
<p>تقدم جبال الريف المحيطة تجارب مشي وطبيعة ممتازة. شلالات أكشور على بعد ساعتين مشيا تتدفق عبر غابات خضراء إلى برك زمردية مثالية للسباحة. يحمي منتزه تلاسمطان الوطني أشجار التنوب المغربي النادرة ويقدم مسارات تسلق متعددة الأيام.</p>

<h2>نصائح عملية</h2>
<p>شفشاون واحدة من أكثر المدن أمانا واسترخاء في المغرب للمسافرين. أحضر أحذية مشي مريحة لأن شوارع المدينة القديمة منحدرة وغير مستوية. احترم السكان المحليين عند التصوير واستأذن دائما لالتقاط صور شخصية.</p>',

  'Discover everything about Chefchaouen, Morocco''s enchanting blue city nestled in the Rif Mountains, from its painted medina to stunning mountain hikes.',
  'اكتشف كل شيء عن شفشاون، المدينة الزرقاء الساحرة في المغرب الواقعة في أحضان جبال الريف، من مدينتها الملونة إلى رحلات الجبال الخلابة.',
  'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800',
  'Tamazirtino Team',
  ARRAY['chefchaouen', 'blue-city', 'rif-mountains', 'morocco', 'photography'],
  'Chefchaouen: The Blue Pearl of Morocco | Tamazirtino',
  'Plan your visit to Chefchaouen, Morocco''s famous blue city in the Rif Mountains with our guide to top attractions, hiking, food, and accommodation.',
  ARRAY['chefchaouen', 'blue city morocco', 'rif mountains', 'chefchaouen things to do', 'morocco travel'],
  'published', 3450,
  '2026-01-16T10:00:00Z'
);

-- Blog Post 5: Surf Spots
INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, excerpt_en, excerpt_ar, cover_image, author, tags, meta_title, meta_description, meta_keywords, status, views, published_at) VALUES
(
  'Best Surf Spots on Morocco''s Coast',
  'أفضل مواقع ركوب الأمواج في المغرب',
  'best-surf-spots-morocco-coast',
  '<h2>Morocco: Africa''s Surfing Paradise</h2>
<p>Morocco has rapidly become one of the world''s premier surfing destinations, attracting wave riders from around the globe with its consistent Atlantic swells, warm water, affordable living, and incredible culture. The Moroccan coastline stretches over 3,500 kilometers from the Mediterranean in the north to the Western Sahara in the south, offering an extraordinary variety of breaks for every skill level. Here is our guide to the best surf spots in Morocco.</p>

<h3>Taghazout</h3>
<p>This laid-back fishing village 20 kilometers north of Agadir is the undisputed surf capital of Morocco. The area boasts over a dozen world-class breaks within a short drive. Anchor Point is the crown jewel, a long, fast right-hand point break that barrels perfectly on a solid northwest swell. Hash Point and Panoramas are excellent intermediate spots, while La Source offers a gentler wave perfect for beginners. The village itself has a growing scene of surf camps, yoga retreats, and bohemian cafes.</p>

<h3>Essaouira</h3>
<p>Known as the Wind City of Africa, Essaouira is a paradise for wind-dependent sports. The consistent trade winds from April to September make it ideal for kitesurfing and windsurfing, while the surf season runs from October to March when the swells arrive without the wind. Moulay Bouzerktoun, 25 kilometers north of town, hosts international kitesurfing competitions. The main beach offers easy waves for beginners and the charming medina provides culture after your session.</p>

<h3>Imsouane</h3>
<p>If you are searching for the longest wave in Morocco, Imsouane is your destination. This small fishing village between Agadir and Essaouira offers two distinct breaks. The Bay is a gentle, incredibly long right-hander that can ride for over 800 meters on a good day, making it one of the longest waves in Africa and perfect for longboarders and beginners. The Cathedral is a more powerful right-hand point break for experienced surfers.</p>

<h3>Sidi Kaouki</h3>
<p>Just 25 kilometers south of Essaouira, Sidi Kaouki is a wild, windswept beach with consistent waves and a fraction of the crowds. The beach break works on all tides and is excellent for intermediate surfers looking to progress. The small village has a handful of surf camps and guesthouses with a genuinely off-the-beaten-path atmosphere. Sunset sessions here with the silhouette of a crumbling marabout shrine are magical.</p>

<h3>Dakhla</h3>
<p>For the ultimate surf adventure, Dakhla in southern Morocco is a remote peninsula jutting into the Atlantic that offers world-class conditions for kitesurfing, windsurfing, and surfing. The flat-water lagoon is perfect for freestyle kitesurfing while the ocean side delivers powerful waves. The constant wind, empty lineup, and dramatic desert-meets-ocean landscape make Dakhla an unforgettable experience for adventurous surfers.</p>

<h3>Mehdia and Rabat</h3>
<p>The coast around Rabat and the nearby town of Mehdia offers excellent beach breaks that are popular with local surfers. Mehdia Plage has a consistent beach break with both rights and lefts, and is one of the best spots in Morocco for bodyboarding. The Oudayas beach in Rabat provides a unique urban surf experience with the kasbah as your backdrop. These spots are less touristy and offer authentic local surf culture.</p>

<h3>When to Surf in Morocco</h3>
<p>The primary surf season runs from September through April when the North Atlantic sends consistent groundswells toward the Moroccan coast. October to December is considered the sweet spot with warm water temperatures around 20 degrees Celsius and clean, glassy conditions. Winter from January to March brings the biggest swells but also occasional storms. Summer offers smaller waves but warmer water and is ideal for beginners.</p>

<h3>Practical Tips for Surf Travelers</h3>
<ul>
<li>Bring a 3/2mm wetsuit for winter and a spring suit or boardshorts for summer</li>
<li>Surf camps are plentiful and affordable, ranging from 20 to 80 euros per night including meals</li>
<li>Respect local surfers and observe lineup etiquette at point breaks</li>
<li>Board rental is available everywhere but quality varies, consider bringing your own</li>
<li>The water is generally clean but avoid surfing near river mouths after rain</li>
<li>Learn a few words of Darija or French to connect with local surfers</li>
</ul>

<h2>Beyond the Waves</h2>
<p>What makes Morocco truly special as a surf destination is everything that surrounds the surf. Between sessions you can explore ancient medinas, trek in the mountains, ride camels in the desert, and feast on some of the best food in the world. No other surf destination offers this combination of waves, culture, and affordability.</p>',

  '<h2>المغرب: جنة ركوب الأمواج في أفريقيا</h2>
<p>أصبح المغرب بسرعة واحدا من أبرز وجهات ركوب الأمواج في العالم، يجذب راكبي الأمواج من جميع أنحاء العالم بأمواجه الأطلسية المتسقة ومياهه الدافئة وتكلفته المعقولة وثقافته المذهلة. يمتد الساحل المغربي على أكثر من 3500 كيلومتر من البحر الأبيض المتوسط شمالا إلى الصحراء الغربية جنوبا، مقدما تنوعا استثنائيا من الأمواج لكل مستوى مهارة.</p>

<h3>تغازوت</h3>
<p>هذه القرية الصيدية الهادئة على بعد 20 كيلومترا شمال أكادير هي عاصمة ركوب الأمواج بلا منازع في المغرب. تفتخر المنطقة بأكثر من اثنتي عشرة موجة عالمية المستوى. أنكور بوينت هي الجوهرة التاجية، موجة يمنى طويلة وسريعة. هاش بوينت وبانوراماز مواقع ممتازة للمتوسطين بينما لا سورس تقدم موجة ألطف مثالية للمبتدئين.</p>

<h3>الصويرة</h3>
<p>تعرف بمدينة الرياح في أفريقيا، الصويرة جنة للرياضات المعتمدة على الرياح. الرياح التجارية المتسقة من أبريل إلى سبتمبر تجعلها مثالية لركوب الأمواج بالطائرة الورقية بينما يمتد موسم ركوب الأمواج من أكتوبر إلى مارس عندما تصل الأمواج بدون رياح. الشاطئ الرئيسي يقدم أمواجا سهلة للمبتدئين والمدينة القديمة الساحرة توفر ثقافة بعد جلستك.</p>

<h3>إمسوان</h3>
<p>إذا كنت تبحث عن أطول موجة في المغرب فإمسوان وجهتك. هذه القرية الصيدية الصغيرة بين أكادير والصويرة تقدم موجتين مميزتين. الخليج موجة يمنى لطيفة وطويلة بشكل لا يصدق يمكن أن تمتد لأكثر من 800 متر في يوم جيد مما يجعلها واحدة من أطول الأمواج في أفريقيا ومثالية للمبتدئين.</p>

<h3>سيدي كاوكي</h3>
<p>على بعد 25 كيلومترا جنوب الصويرة، سيدي كاوكي شاطئ بري مع أمواج متسقة وازدحام أقل بكثير. موجة الشاطئ تعمل في جميع المد والجزر وممتازة للمتوسطين الذين يتطلعون للتقدم. القرية الصغيرة بها حفنة من مخيمات ركوب الأمواج وبيوت ضيافة بأجواء بعيدة عن المسار السياحي.</p>

<h3>الداخلة</h3>
<p>للمغامرة القصوى في ركوب الأمواج، الداخلة في جنوب المغرب شبه جزيرة نائية تمتد في المحيط الأطلسي وتقدم ظروفا عالمية المستوى. البحيرة ذات المياه المسطحة مثالية لركوب الأمواج بالطائرة الورقية بينما الجانب المحيطي يقدم أمواجا قوية. الرياح المستمرة والمنظر الدرامي حيث تلتقي الصحراء بالمحيط تجعل الداخلة تجربة لا تنسى.</p>

<h3>المهدية والرباط</h3>
<p>يقدم الساحل حول الرباط وبلدة المهدية القريبة أمواج شاطئ ممتازة شائعة بين راكبي الأمواج المحليين. شاطئ المهدية به موجة شاطئ متسقة وهو من أفضل المواقع في المغرب لركوب الأمواج بالجسم. شاطئ الأوداية في الرباط يقدم تجربة ركوب أمواج حضرية فريدة مع القصبة كخلفية.</p>

<h3>متى تركب الأمواج في المغرب</h3>
<p>يمتد موسم ركوب الأمواج الرئيسي من سبتمبر إلى أبريل عندما يرسل شمال الأطلسي أمواجا متسقة نحو الساحل المغربي. أكتوبر إلى ديسمبر يعتبر الوقت المثالي مع درجات حرارة مياه دافئة حوالي 20 درجة مئوية. الشتاء يجلب أكبر الأمواج لكن أيضا عواصف عرضية. الصيف يقدم أمواجا أصغر لكن مياها أدفأ ومثالي للمبتدئين.</p>

<h3>نصائح عملية لمسافري ركوب الأمواج</h3>
<ul>
<li>أحضر بدلة غوص 3/2 مم للشتاء وبدلة ربيعية أو شورت للصيف</li>
<li>مخيمات ركوب الأمواج وفيرة وبأسعار معقولة تتراوح بين 20 و80 يورو لليلة شاملة الوجبات</li>
<li>احترم راكبي الأمواج المحليين وراقب آداب الانتظار في موجات النقطة</li>
<li>تأجير الألواح متاح في كل مكان لكن الجودة تتفاوت</li>
<li>تعلم بضع كلمات من الدارجة أو الفرنسية للتواصل مع راكبي الأمواج المحليين</li>
</ul>

<h2>ما وراء الأمواج</h2>
<p>ما يجعل المغرب مميزا حقا كوجهة لركوب الأمواج هو كل ما يحيط بالأمواج. بين الجلسات يمكنك استكشاف المدن القديمة والتسلق في الجبال وركوب الجمال في الصحراء والتمتع بأفضل الأطعمة في العالم. لا توجد وجهة ركوب أمواج أخرى تقدم هذا المزيج من الأمواج والثقافة والقدرة على تحمل التكاليف.</p>',

  'From Taghazout to Dakhla, discover Morocco''s best surf spots along 3,500 kilometers of Atlantic coastline with tips on when to go and where to stay.',
  'من تغازوت إلى الداخلة، اكتشف أفضل مواقع ركوب الأمواج في المغرب على طول 3500 كيلومتر من ساحل المحيط الأطلسي مع نصائح عن التوقيت والإقامة.',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
  'Tamazirtino Team',
  ARRAY['surfing', 'beach', 'taghazout', 'essaouira', 'morocco-coast'],
  'Best Surf Spots in Morocco | Tamazirtino',
  'Discover Morocco''s best surf spots from Taghazout and Essaouira to Imsouane and Dakhla with our complete guide to surfing in Morocco.',
  ARRAY['surfing morocco', 'taghazout surf', 'essaouira surf', 'morocco waves', 'surf camp morocco'],
  'published', 1820,
  '2026-01-20T10:00:00Z'
);

-- Blog Post 6: Imperial Cities
INSERT INTO blog_posts (title_en, title_ar, slug, content_en, content_ar, excerpt_en, excerpt_ar, cover_image, author, tags, meta_title, meta_description, meta_keywords, status, views, published_at) VALUES
(
  'Imperial Cities: Fez, Meknes, Rabat, Marrakech',
  'المدن الإمبراطورية الأربع',
  'imperial-cities-fez-meknes-rabat-marrakech',
  '<h2>Morocco''s Four Capitals Through History</h2>
<p>Morocco is unique among nations in having four imperial cities, each of which served as the kingdom''s capital at different points in history. Fez, Meknes, Rabat, and Marrakech are collectively known as the Imperial Cities, and together they tell the story of more than a thousand years of Moroccan civilization. Each has its own distinct character, architectural heritage, and cultural identity, making a tour of all four one of the most rewarding travel experiences in North Africa.</p>

<h3>Fez: The Spiritual Capital (Founded 789 AD)</h3>
<p>Founded by Idris I in 789 AD, Fez is the oldest of the imperial cities and Morocco''s spiritual and intellectual capital. The medina of Fez el-Bali is the largest car-free urban zone in the world and a UNESCO World Heritage Site. At its heart sits the University of Al-Qarawiyyin, founded in 859 AD and recognized by UNESCO and the Guinness Book of Records as the oldest continuously operating degree-granting university in the world.</p>
<p>The medina contains over 9,000 narrow alleys, 300 mosques, and some of the finest examples of Islamic architecture anywhere. The Chouara tannery, where leather has been dyed using the same methods for centuries, is one of the most photographed sites in Morocco. The blue-tiled Bou Inania Madrasa and the intricate woodwork of the Nejjarine Museum are architectural masterpieces that should not be missed.</p>

<h3>Meknes: The Versailles of Morocco (Capital 1672-1727)</h3>
<p>Sultan Moulay Ismail made Meknes his capital in 1672 and set about transforming it into one of the grandest cities in the Islamic world. Often called the Versailles of Morocco, Meknes features monumental gates, vast granaries, and an enormous royal palace complex. The Bab Mansour gate is considered the finest gateway in all of North Africa, with its elaborate zellige tilework and carved marble columns.</p>
<p>Today Meknes is a relaxed, welcoming city that sees fewer tourists than its neighbors, making it a wonderful place to explore at your own pace. The Heri es-Souani royal granaries, designed to store food for Moulay Ismail''s 12,000 horses, are an impressive feat of engineering. The nearby Roman ruins of Volubilis, just 30 kilometers away, make an excellent half-day excursion.</p>

<h3>Rabat: The Modern Capital (Capital since 1912)</h3>
<p>Rabat has served as Morocco''s political capital since 1912 and offers a more refined, European-influenced atmosphere compared to the other imperial cities. The Hassan Tower, an unfinished minaret from the 12th century, stands as a symbol of the city alongside the ornate Mausoleum of Mohammed V. The Kasbah of the Udayas, a 12th-century fortress overlooking the Bou Regreg river, contains a charming Andalusian garden and blue-and-white painted streets reminiscent of a miniature Chefchaouen.</p>
<p>Modern Rabat is home to excellent museums, including the Mohammed VI Museum of Modern and Contemporary Art, art galleries, and a thriving cafe culture along the tree-lined Boulevard Mohammed V. The Chellah necropolis, built on Roman ruins and surrounded by gardens where storks nest, is one of Morocco''s most atmospheric historical sites.</p>

<h3>Marrakech: The Red City (Founded 1070 AD)</h3>
<p>Marrakech was founded in 1070 by the Almoravid dynasty and has served as the capital of Morocco multiple times throughout history. Known as the Red City for its distinctive pink-red sandstone buildings, Marrakech is the most visited of the imperial cities and the gateway to both the Sahara Desert and the High Atlas Mountains.</p>
<p>The Koutoubia Mosque, with its 77-meter minaret visible from across the city, is the architectural symbol of Marrakech. The 19th-century Bahia Palace, the 16th-century Saadian Tombs, and the Majorelle Garden are essential visits. But the true magic of Marrakech lies in its medina, where the energy of Jemaa el-Fnaa square, the labyrinthine souks, and the hidden riads create an experience unlike anywhere else on Earth.</p>

<h3>Planning an Imperial Cities Tour</h3>
<p>A complete tour of all four imperial cities typically takes 7 to 10 days. Most travelers start in either Marrakech or Fez and work their way through the others. The route from Marrakech to Rabat to Meknes to Fez follows a logical geographic path and can be done by train, bus, or private car. Morocco''s ONCF train network connects all four cities with comfortable and affordable service.</p>

<h3>Suggested Itinerary</h3>
<ul>
<li>Days 1-3: Marrakech - Medina exploration, souks, palaces, day trip to Atlas Mountains</li>
<li>Day 4: Travel to Rabat by train (3.5 hours)</li>
<li>Days 4-5: Rabat - Hassan Tower, Kasbah of the Udayas, Chellah, museums</li>
<li>Day 6: Travel to Meknes by train (2.5 hours)</li>
<li>Days 6-7: Meknes - Bab Mansour, royal granaries, day trip to Volubilis</li>
<li>Day 7: Travel to Fez by train (45 minutes)</li>
<li>Days 8-10: Fez - Medina exploration, tanneries, madrasas, food tour</li>
</ul>

<h2>The Common Thread</h2>
<p>While each imperial city has its own personality, they share a common thread of extraordinary craftsmanship. The zellige tilework, carved stucco, painted cedar, and wrought-iron artistry found throughout these cities represent a living tradition that has been practiced for over a millennium. Visiting all four provides a comprehensive understanding of Moroccan culture, history, and the artistic excellence that defines this remarkable country.</p>',

  '<h2>عواصم المغرب الأربع عبر التاريخ</h2>
<p>المغرب فريد بين الأمم في امتلاكه أربع مدن إمبراطورية، كل منها كانت عاصمة المملكة في نقاط مختلفة من التاريخ. فاس ومكناس والرباط ومراكش تعرف مجتمعة بالمدن الإمبراطورية وتروي معا قصة أكثر من ألف عام من الحضارة المغربية. لكل منها طابعها المميز وتراثها المعماري وهويتها الثقافية مما يجعل جولة في الأربع جميعا من أكثر تجارب السفر مكافأة في شمال أفريقيا.</p>

<h3>فاس: العاصمة الروحية (تأسست 789 م)</h3>
<p>أسسها إدريس الأول عام 789 م، فاس أقدم المدن الإمبراطورية والعاصمة الروحية والفكرية للمغرب. مدينة فاس البالي هي أكبر منطقة حضرية خالية من السيارات في العالم وموقع تراث عالمي لليونسكو. في قلبها تقع جامعة القرويين التي تأسست عام 859 م والمعترف بها كأقدم جامعة تعمل باستمرار في العالم.</p>
<p>تحتوي المدينة القديمة على أكثر من 9000 زقاق ضيق و300 مسجد وبعض أروع نماذج العمارة الإسلامية. مدبغة الشوارة حيث يصبغ الجلد بنفس الطرق منذ قرون هي من أكثر المواقع تصويرا في المغرب. مدرسة بوعنانية المبلطة بالأزرق ومتحف النجارين هي تحف معمارية لا ينبغي تفويتها.</p>

<h3>مكناس: فرساي المغرب (عاصمة 1672-1727)</h3>
<p>جعل السلطان مولاي إسماعيل مكناس عاصمته عام 1672 وشرع في تحويلها إلى واحدة من أعظم المدن في العالم الإسلامي. غالبا ما تسمى فرساي المغرب، تتميز مكناس ببوابات ضخمة ومخازن حبوب واسعة ومجمع قصر ملكي هائل. بوابة باب المنصور تعتبر أروع بوابة في شمال أفريقيا بزليجها المعقد وأعمدتها الرخامية المنحوتة.</p>
<p>اليوم مكناس مدينة هادئة ترحيبية تستقبل سياحا أقل من جيرانها مما يجعلها مكانا رائعا للاستكشاف بإيقاعك الخاص. هري السواني المخازن الملكية المصممة لتخزين الطعام لـ 12000 حصان لمولاي إسماعيل هي إنجاز هندسي مثير. آثار وليلي الرومانية القريبة على بعد 30 كيلومترا فقط تشكل رحلة نصف يوم ممتازة.</p>

<h3>الرباط: العاصمة الحديثة (عاصمة منذ 1912)</h3>
<p>خدمت الرباط كعاصمة سياسية للمغرب منذ 1912 وتقدم أجواء أكثر رقيا مقارنة بالمدن الإمبراطورية الأخرى. صومعة حسان المنارة غير المكتملة من القرن الثاني عشر تقف كرمز للمدينة إلى جانب ضريح محمد الخامس المزخرف. قصبة الأوداية قلعة من القرن الثاني عشر تطل على نهر أبي رقراق تحتوي على حديقة أندلسية ساحرة وشوارع مطلية بالأزرق والأبيض.</p>
<p>الرباط الحديثة موطن لمتاحف ممتازة بما في ذلك متحف محمد السادس للفن المعاصر ومعارض فنية وثقافة مقاهي مزدهرة. موقع شالة المبني على آثار رومانية ومحاط بحدائق تعشش فيها اللقالق هو من أكثر المواقع التاريخية أجواء في المغرب.</p>

<h3>مراكش: المدينة الحمراء (تأسست 1070 م)</h3>
<p>أسسها سلالة المرابطين عام 1070 وخدمت كعاصمة للمغرب عدة مرات عبر التاريخ. تعرف بالمدينة الحمراء لمبانيها المميزة من الحجر الرملي الوردي الأحمر وهي الأكثر زيارة بين المدن الإمبراطورية وبوابة الصحراء الكبرى وجبال الأطلس الكبير.</p>
<p>مسجد الكتبية بمنارته البالغ ارتفاعها 77 مترا هو الرمز المعماري لمراكش. قصر الباهية ومقابر السعديين وحديقة ماجوريل زيارات أساسية. لكن السحر الحقيقي لمراكش يكمن في مدينتها القديمة حيث تخلق طاقة ساحة جامع الفنا والأسواق المتاهية والرياضات المخفية تجربة لا مثيل لها.</p>

<h3>التخطيط لجولة المدن الإمبراطورية</h3>
<p>تستغرق جولة كاملة في المدن الإمبراطورية الأربع عادة 7 إلى 10 أيام. يبدأ معظم المسافرين من مراكش أو فاس ويتنقلون بين الأخريات. المسار من مراكش إلى الرباط إلى مكناس إلى فاس يتبع مسارا جغرافيا منطقيا ويمكن القيام به بالقطار أو الحافلة أو السيارة الخاصة. شبكة قطارات المغرب تربط المدن الأربع بخدمة مريحة وبأسعار معقولة.</p>

<h3>برنامج مقترح</h3>
<ul>
<li>الأيام 1-3: مراكش - استكشاف المدينة القديمة والأسواق والقصور ورحلة يومية إلى جبال الأطلس</li>
<li>اليوم 4: السفر إلى الرباط بالقطار (3.5 ساعات)</li>
<li>الأيام 4-5: الرباط - صومعة حسان وقصبة الأوداية وشالة والمتاحف</li>
<li>اليوم 6: السفر إلى مكناس بالقطار (2.5 ساعة)</li>
<li>الأيام 6-7: مكناس - باب المنصور والمخازن الملكية ورحلة يومية إلى وليلي</li>
<li>اليوم 7: السفر إلى فاس بالقطار (45 دقيقة)</li>
<li>الأيام 8-10: فاس - استكشاف المدينة القديمة والمدابغ والمدارس وجولة طعام</li>
</ul>

<h2>الخيط المشترك</h2>
<p>بينما لكل مدينة إمبراطورية شخصيتها الخاصة تتشارك في خيط مشترك من الحرفية الاستثنائية. الزليج والجص المنحوت والأرز المطلي والحدادة الفنية الموجودة في هذه المدن تمثل تقليدا حيا مارسه الحرفيون لأكثر من ألف عام. زيارة الأربع جميعا توفر فهما شاملا للثقافة والتاريخ والتميز الفني المغربي.</p>',

  'Journey through Morocco''s four Imperial Cities, each a former capital of the kingdom, from the ancient medina of Fez to the vibrant souks of Marrakech.',
  'رحلة عبر المدن الإمبراطورية الأربع في المغرب، كل منها عاصمة سابقة للمملكة، من مدينة فاس القديمة إلى أسواق مراكش النابضة بالحياة.',
  'https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800',
  'Tamazirtino Team',
  ARRAY['imperial-cities', 'fez', 'meknes', 'rabat', 'marrakech', 'history'],
  'Imperial Cities of Morocco: Fez, Meknes, Rabat, Marrakech | Tamazirtino',
  'Explore Morocco''s four Imperial Cities with our comprehensive guide to Fez, Meknes, Rabat, and Marrakech including history, attractions, and travel tips.',
  ARRAY['imperial cities morocco', 'fez morocco', 'meknes', 'rabat', 'marrakech', 'morocco history'],
  'published', 2150,
  '2026-01-25T10:00:00Z'
);

-- ============================================================================
-- SITE SETTINGS
-- ============================================================================
INSERT INTO site_settings (key, value) VALUES
('site_name', '"Tamazirtino"'),
('site_description', '"Discover Morocco with authentic local experiences, from Sahara desert treks to medina walking tours. Book your adventure today."'),
('contact_email', '"info@tamazirtino.com"'),
('contact_phone', '"+212 524 123 456"'),
('address', '"42 Rue Moulay Ismail, Gueliz, Marrakech 40000, Morocco"'),
('social_facebook', '"https://facebook.com/tamazirtino"'),
('social_instagram', '"https://instagram.com/tamazirtino"'),
('social_twitter', '"https://twitter.com/tamazirtino"'),
('currency', '"MAD"'),
('default_language', '"en"');

-- ============================================================================
-- NEWSLETTER SUBSCRIBERS
-- ============================================================================
INSERT INTO newsletter_subscribers (email, name, subscribed) VALUES
('test@example.com', 'Test User', true),
('demo@tamazirtino.com', 'Demo Account', true),
('visitor@test.com', 'Site Visitor', true);

-- ============================================================================
-- BOOKING SETTINGS
-- ============================================================================
INSERT INTO booking_settings (key, value) VALUES
('operating_hours', '{"start": "08:00", "end": "18:00"}'),
('time_slots', '["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"]'),
('min_advance_hours', '24'),
('max_group_size', '20'),
('cancellation_policy', '{"free_cancellation_hours": 48, "partial_refund_hours": 24, "partial_refund_percentage": 50, "description_en": "Free cancellation up to 48 hours before the tour. 50% refund for cancellations between 24-48 hours. No refund for cancellations less than 24 hours before departure.", "description_ar": "إلغاء مجاني حتى 48 ساعة قبل الجولة. استرداد 50% للإلغاء بين 24-48 ساعة. لا استرداد للإلغاء قبل أقل من 24 ساعة من المغادرة."}');

-- ============================================================================
-- PROMO POPUP SETTINGS
-- ============================================================================
INSERT INTO promo_popup_settings (title_en, title_ar, description_en, description_ar, image, discount_code, active, show_delay) VALUES
(
  'Welcome to Tamazirtino!',
  'مرحبا بكم في تمازيرت!',
  'Get 10% off your first booking when you sign up for our newsletter. Discover authentic Moroccan experiences at special prices.',
  'احصل على خصم 10% على حجزك الأول عند الاشتراك في نشرتنا الإخبارية. اكتشف تجارب مغربية أصيلة بأسعار خاصة.',
  'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800',
  'WELCOME10',
  true,
  5000
);

-- ============================================================================
-- COUPONS
-- ============================================================================
INSERT INTO coupons (code, type, value, min_order, max_discount, usage_limit, usage_count, valid_from, valid_until, active) VALUES
('WELCOME10', 'percentage', 10.00, 200.00, 100.00, 500, 0, '2026-01-01T00:00:00Z', '2026-12-31T23:59:59Z', true),
('SUMMER25', 'percentage', 25.00, 500.00, 250.00, 100, 0, '2026-06-01T00:00:00Z', '2026-08-31T23:59:59Z', true),
('DESERT50', 'fixed', 50.00, 300.00, NULL, 50, 0, '2026-01-01T00:00:00Z', '2026-06-30T23:59:59Z', true);

-- ============================================================================
-- GALLERY ITEMS
-- ============================================================================
INSERT INTO gallery_items (image, title_en, title_ar, category, sort_order) VALUES
('https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800', 'Marrakech Medina', 'مدينة مراكش القديمة', 'cities', 1),
('https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800', 'Blue Streets of Chefchaouen', 'شوارع شفشاون الزرقاء', 'cities', 2),
('https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800', 'Sahara Desert Dunes', 'كثبان الصحراء الكبرى', 'nature', 3),
('https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?w=800', 'Atlas Mountains', 'جبال الأطلس', 'nature', 4),
('https://images.unsplash.com/photo-1570368786498-7a6c70b0b5b3?w=800', 'Hassan II Mosque', 'مسجد الحسن الثاني', 'monuments', 5),
('https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800', 'Moroccan Tagine', 'الطاجين المغربي', 'food', 6),
('https://images.unsplash.com/photo-1568454537842-d933259bb258?w=800', 'Essaouira Coast', 'ساحل الصويرة', 'nature', 7),
('https://images.unsplash.com/photo-1545071677-07dc9013e282?w=800', 'Moroccan Architecture', 'العمارة المغربية', 'culture', 8);

-- ============================================================================
-- End of seed data
-- ============================================================================
