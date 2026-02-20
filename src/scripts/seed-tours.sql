-- ============================================================================
-- Tamazirtino — Seed Tours SQL
-- Run this in Supabase SQL Editor to add all Agadir tours
-- ============================================================================

-- First, ensure Agadir city exists
INSERT INTO cities (name_en, name_ar, slug, description_en, description_ar, image)
VALUES (
  'Agadir',
  'أكادير',
  'agadir',
  'Beautiful coastal city in southern Morocco known for its beaches and sunshine.',
  'مدينة ساحلية جميلة في جنوب المغرب معروفة بشواطئها وأشعة الشمس.',
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=800'
)
ON CONFLICT (slug) DO NOTHING;

-- Insert 27 Agadir Tours with SEO-optimized content
INSERT INTO tours (title_en, title_ar, description_en, description_ar, slug, price, duration, rating, active, featured, image, city_id)

SELECT
  v.title_en, v.title_ar, v.description_en, v.description_ar, v.slug, v.price, v.duration, v.rating, v.active, v.featured, v.image,
  (SELECT id FROM cities WHERE slug = 'agadir' LIMIT 1)
FROM (VALUES

-- 1. Quad Bike Adventure (Featured)
(
  'Thrilling Quad Bike Adventure in Agadir Desert',
  'مغامرة الدراجات الرباعية المثيرة في صحراء أكادير',
  'Experience the ultimate adrenaline rush as you navigate powerful quad bikes through the stunning Moroccan desert landscapes surrounding Agadir. Our expert guides lead you through golden dunes, rocky trails, and traditional Berber villages for an unforgettable off-road adventure.',
  'اختبر أقصى درجات الإثارة وأنت تقود الدراجات الرباعية القوية عبر المناظر الصحراوية المغربية الخلابة المحيطة بأكادير. يقودك مرشدونا الخبراء عبر الكثبان الذهبية والمسارات الصخرية والقرى الأمازيغية التقليدية لمغامرة لا تُنسى.',
  'thrilling-quad-bike-adventure-agadir-desert',
  200::numeric,
  3::numeric,
  4.7::numeric,
  true,
  true,
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'
),

-- 2. Desert Sand Dunes Safari (Featured)
(
  'Agadir Desert Sand Dunes Safari Experience',
  'تجربة سفاري الكثبان الرملية في صحراء أكادير',
  'Embark on a breathtaking desert safari exploring the magnificent sand dunes near Agadir. Witness the ever-changing golden landscapes, enjoy traditional Moroccan hospitality, and capture stunning photographs as the sunlight dances across the pristine dunes.',
  'انطلق في رحلة سفاري صحراوية مذهلة لاستكشاف الكثبان الرملية الرائعة بالقرب من أكادير. شاهد المناظر الذهبية المتغيرة باستمرار، واستمتع بالضيافة المغربية التقليدية، والتقط صوراً مذهلة مع رقص أشعة الشمس على الكثبان النقية.',
  'agadir-desert-sand-dunes-safari-experience',
  250::numeric,
  5::numeric,
  4.8::numeric,
  true,
  true,
  'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800'
),

-- 3. Paradise Valley (Featured)
(
  'Paradise Valley Natural Pools Day Trip',
  'رحلة يومية إلى البرك الطبيعية في وادي الجنة',
  'Discover the hidden gem of Paradise Valley, a stunning oasis nestled in the Atlas Mountains with crystal-clear natural pools and cascading waterfalls. Swim in refreshing turquoise waters, hike through palm-lined gorges, and relax in this spectacular natural paradise.',
  'اكتشف جوهرة وادي الجنة المخفية، واحة مذهلة تقع في جبال الأطلس مع برك طبيعية صافية وشلالات متدفقة. اسبح في المياه الفيروزية المنعشة، وتنزه عبر الوديان المحاطة بأشجار النخيل، واسترخِ في هذه الجنة الطبيعية الرائعة.',
  'paradise-valley-natural-pools-day-trip',
  150::numeric,
  5::numeric,
  4.7::numeric,
  true,
  true,
  'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=800'
),

-- 4. Crocoparc (Featured)
(
  'Crocoparc Wildlife Discovery Tour',
  'جولة اكتشاف الحياة البرية في كروكوبارك',
  'Explore Morocco''s largest crocodile park featuring over 300 Nile crocodiles in beautifully landscaped botanical gardens. Learn fascinating facts about these prehistoric creatures, discover exotic plant species, and enjoy interactive educational exhibits perfect for families.',
  'استكشف أكبر حديقة تماسيح في المغرب والتي تضم أكثر من 300 تمساح نيلي في حدائق نباتية جميلة. تعرف على حقائق مذهلة عن هذه المخلوقات التاريخية، واكتشف أنواع النباتات الغريبة، واستمتع بالمعارض التعليمية التفاعلية المثالية للعائلات.',
  'crocoparc-wildlife-discovery-tour',
  250::numeric,
  3::numeric,
  4.8::numeric,
  true,
  true,
  'https://images.unsplash.com/photo-1610058497388-9fa562426774?w=800'
),

-- 5. Marrakech Day Trip (Featured)
(
  'Marrakech Imperial City Full-Day Excursion',
  'رحلة يوم كامل إلى مدينة مراكش الإمبراطورية',
  'Journey to the magical Red City of Marrakech, one of Morocco''s most iconic imperial cities. Explore the legendary Jemaa el-Fnaa square, wander through ancient medina souks, visit magnificent palaces and gardens, and immerse yourself in centuries of rich Moroccan history.',
  'سافر إلى المدينة الحمراء السحرية مراكش، إحدى أكثر المدن الإمبراطورية المغربية شهرة. استكشف ساحة جامع الفنا الأسطورية، وتجول في أسواق المدينة القديمة، وزر القصور والحدائق الرائعة، وانغمس في قرون من التاريخ والثقافة المغربية الغنية.',
  'marrakech-imperial-city-full-day-excursion',
  300::numeric,
  13::numeric,
  4.7::numeric,
  true,
  true,
  'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800'
),

-- 6. Sandboarding (Featured)
(
  'Desert Sandboarding & Dunes Adventure',
  'مغامرة التزلج على الرمال والكثبان الصحراوية',
  'Feel the thrill of surfing down golden sand dunes on this exciting sandboarding adventure near Agadir. Whether you are a beginner or experienced boarder, our professional instructors ensure a safe and exhilarating experience on Morocco''s most spectacular desert slopes.',
  'اشعر بإثارة التزلج على الكثبان الرملية الذهبية في هذه المغامرة المثيرة للتزلج على الرمال بالقرب من أكادير. سواء كنت مبتدئاً أو متمرساً، يضمن مدربونا المحترفون تجربة آمنة ومثيرة على أروع المنحدرات الصحراوية في المغرب.',
  'desert-sandboarding-dunes-adventure',
  300::numeric,
  5::numeric,
  4.8::numeric,
  true,
  true,
  'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800'
),

-- 7. Essaouira Day Trip
(
  'Essaouira Coastal City Day Trip',
  'رحلة يومية إلى مدينة الصويرة الساحلية',
  'Escape to the charming coastal city of Essaouira, a UNESCO World Heritage site known for its blue and white medina, historic ramparts, and vibrant arts scene. Stroll along the picturesque harbor, explore artisan workshops, and savor fresh seafood by the Atlantic Ocean.',
  'اهرب إلى مدينة الصويرة الساحلية الساحرة، موقع تراث عالمي لليونسكو معروف بمدينته الزرقاء والبيضاء وأسواره التاريخية ومشهده الفني النابض بالحياة. تمشى على طول الميناء الخلاب، واستكشف ورش الحرفيين، وتذوق المأكولات البحرية الطازجة على ضفاف المحيط الأطلسي.',
  'essaouira-coastal-city-day-trip',
  300::numeric,
  11::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=800'
),

-- 8. Agadir City Tour
(
  'Agadir City Highlights & Culture Tour',
  'جولة معالم مدينة أكادير والثقافة المحلية',
  'Discover the best of Agadir on this comprehensive city tour covering all major attractions. Visit the historic Kasbah ruins with panoramic views, explore the bustling Souk El Had market, relax on the famous beach promenade, and learn about the city''s remarkable rebirth after the 1960 earthquake.',
  'اكتشف أفضل ما في أكادير في هذه الجولة الشاملة التي تغطي جميع المعالم الرئيسية. قم بزيارة أطلال القصبة التاريخية مع إطلالات بانورامية، واستكشف سوق الأحد الصاخب، واسترخِ على كورنيش الشاطئ الشهير، وتعرف على انبعاث المدينة الرائع بعد زلزال 1960.',
  'agadir-city-highlights-culture-tour',
  150::numeric,
  3::numeric,
  4.9::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=800'
),

-- 9. Mini Sahara Jeep Safari
(
  'Mini Sahara Jeep Safari Adventure',
  'مغامرة سفاري الجيب في الصحراء الصغيرة',
  'Experience an authentic desert adventure on this thrilling jeep safari through the Mini Sahara region near Agadir. Navigate rugged terrain in a 4x4 vehicle, visit remote Berber communities, enjoy traditional mint tea, and witness spectacular desert landscapes that few tourists ever see.',
  'عش مغامرة صحراوية أصيلة في رحلة سفاري الجيب المثيرة عبر منطقة الصحراء الصغيرة بالقرب من أكادير. اجتز التضاريس الوعرة في سيارة دفع رباعي، وقم بزيارة المجتمعات الأمازيغية النائية، واستمتع بالشاي المغربي التقليدي، وشاهد مناظر صحراوية مذهلة قلما يراها السياح.',
  'mini-sahara-jeep-safari-adventure',
  300::numeric,
  8::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1533561052604-c3beb6d55b8d?w=800'
),

-- 10. Souss Massa National Park
(
  'Souss Massa National Park Wildlife Tour',
  'جولة الحياة البرية في منتزه سوس ماسة الوطني',
  'Explore one of Morocco''s most important nature reserves, home to endangered species including the Northern Bald Ibis. Observe diverse wildlife in their natural habitat, spot exotic birds, and learn about ongoing conservation efforts in this pristine coastal ecosystem.',
  'استكشف أحد أهم المحميات الطبيعية في المغرب، موطن الأنواع المهددة بالانقراض بما في ذلك طائر أبو منجل الأصلع الشمالي. راقب الحياة البرية المتنوعة في بيئتها الطبيعية، وشاهد الطيور الغريبة، وتعرف على جهود الحفاظ المستمرة في هذا النظام البيئي الساحلي البكر.',
  'souss-massa-national-park-wildlife-tour',
  500::numeric,
  5::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800'
),

-- 11. Ultimate Adventure Combo
(
  'Ultimate Adventure: Valley, Sandboarding & Quad',
  'المغامرة المطلقة: الوادي والتزلج على الرمال والدراجات الرباعية',
  'Combine three incredible experiences in one action-packed day. Start with the natural beauty of Paradise Valley, feel the rush of sandboarding down desert dunes, and finish with an exhilarating quad bike ride. The perfect choice for adventure seekers wanting maximum thrills.',
  'اجمع بين ثلاث تجارب مذهلة في يوم واحد مليء بالإثارة. ابدأ بجمال وادي الجنة الطبيعي، واشعر بإثارة التزلج على الكثبان الرملية، وانتهِ بجولة مثيرة على الدراجات الرباعية. الخيار المثالي لعشاق المغامرة الذين يريدون أقصى درجات الإثارة.',
  'ultimate-adventure-valley-sandboarding-quad',
  700::numeric,
  9::numeric,
  4.9::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1528543606781-2f6e6857f318?w=800'
),

-- 12. Crocoparc & Goats Combo
(
  'Crocoparc, Argan Goats & Traditional Breakfast',
  'كروكوبارك وماعز الأرغان والفطور التقليدي',
  'Experience Morocco''s unique wildlife and culinary traditions in one memorable tour. Visit the famous tree-climbing goats in argan forests, explore Crocoparc''s incredible reptile collection, and savor an authentic Moroccan breakfast with fresh bread, honey, and argan oil.',
  'عش تجربة الحياة البرية الفريدة في المغرب والتقاليد الطهوية في جولة لا تُنسى. قم بزيارة الماعز الشهيرة المتسلقة للأشجار في غابات الأرغان، واستكشف مجموعة الزواحف المذهلة في كروكوبارك، وتذوق فطوراً مغربياً أصيلاً مع الخبز الطازج والعسل وزيت الأرغان.',
  'crocoparc-argan-goats-traditional-breakfast',
  400::numeric,
  5::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1560343776-97e7d202ff0e?w=800'
),

-- 13. Desert Triple Thrill
(
  'Desert Triple Thrill: Sandboarding, Quad & Camel',
  'الإثارة الثلاثية الصحراوية: التزلج والدراجات الرباعية والجمال',
  'Get three amazing desert experiences in one unforgettable adventure. Surf the dunes on a sandboard, race across the desert on a powerful quad bike, and enjoy a peaceful camel ride as the sun sets over the golden sands. An action-packed journey through Morocco''s desert.',
  'احصل على ثلاث تجارب صحراوية مذهلة في مغامرة لا تُنسى. تزلج على الكثبان، وتسابق عبر الصحراء على دراجة رباعية قوية، واستمتع بركوب جمل هادئ مع غروب الشمس فوق الرمال الذهبية. رحلة مليئة بالإثارة عبر صحراء المغرب.',
  'desert-triple-thrill-sandboarding-quad-camel',
  500::numeric,
  5::numeric,
  4.9::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1548199569-3e1c6aa8f469?w=800'
),

-- 14. Agadir Discovery Combo
(
  'Agadir Discovery: City Tour, Cable Car & Crocoparc',
  'اكتشاف أكادير: جولة المدينة والتلفريك وكروكوبارك',
  'Experience the complete Agadir package combining city exploration, stunning aerial views, and wildlife adventure. Tour the city''s highlights, ride the Teleferic cable car for breathtaking panoramas, and discover Morocco''s largest crocodile park. Perfect for first-time visitors.',
  'عش تجربة أكادير الكاملة التي تجمع بين استكشاف المدينة والمناظر الجوية المذهلة ومغامرة الحياة البرية. تجول في معالم المدينة، واركب التلفريك للاستمتاع بإطلالات بانورامية خلابة، واكتشف أكبر حديقة تماسيح في المغرب. مثالية للزوار الجدد.',
  'agadir-discovery-city-tour-cable-car-crocoparc',
  400::numeric,
  5::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800'
),

-- 15. Desert & Park Combo
(
  'Desert Safari & Souss National Park Combo',
  'سفاري الصحراء ومنتزه سوس الوطني',
  'Combine adventure and nature on this dual-destination tour. Experience the thrill of a desert safari through dramatic landscapes, then explore the biodiversity of Souss Massa National Park. See exotic wildlife, rare birds, and stunning coastal scenery all in one day.',
  'اجمع بين المغامرة والطبيعة في هذه الجولة ذات الوجهتين. عش إثارة رحلة سفاري صحراوية عبر مناظر طبيعية دراماتيكية، ثم استكشف التنوع البيولوجي في منتزه سوس ماسة الوطني. شاهد الحياة البرية الغريبة والطيور النادرة والمناظر الساحلية المذهلة في يوم واحد.',
  'desert-safari-souss-national-park-combo',
  700::numeric,
  8::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800'
),

-- 16. Valley, Dunes & Camel
(
  'Paradise Valley, Sand Dunes & Camel Ride',
  'وادي الجنة والكثبان الرملية وركوب الجمال',
  'Experience Morocco''s diverse landscapes in one spectacular day. Swim in Paradise Valley''s natural pools, explore golden sand dunes, and conclude with a traditional camel ride at sunset. A perfect blend of relaxation, adventure, and authentic Moroccan experiences.',
  'عش تجربة المناظر الطبيعية المتنوعة في المغرب في يوم مذهل. اسبح في البرك الطبيعية في وادي الجنة، واستكشف الكثبان الرملية الذهبية، واختتم برحلة ركوب جمل تقليدية عند غروب الشمس. مزيج مثالي من الاسترخاء والمغامرة والتجارب المغربية الأصيلة.',
  'paradise-valley-sand-dunes-camel-ride',
  550::numeric,
  9::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1489493585363-d69421e0edd3?w=800'
),

-- 17. Park & Croco Nature Day
(
  'Souss Massa Park & Crocoparc Nature Day',
  'يوم طبيعي في منتزه سوس ماسة وكروكوبارك',
  'Immerse yourself in Morocco''s incredible biodiversity with visits to two premier wildlife destinations. Observe endangered species at Souss Massa National Park and get up close with over 300 crocodiles at Crocoparc. An educational adventure for nature enthusiasts of all ages.',
  'انغمس في التنوع البيولوجي المذهل في المغرب مع زيارات لوجهتين رئيسيتين للحياة البرية. راقب الأنواع المهددة بالانقراض في منتزه سوس ماسة الوطني واقترب من أكثر من 300 تمساح في كروكوبارك. مغامرة تعليمية لمحبي الطبيعة من جميع الأعمار.',
  'souss-massa-park-crocoparc-nature-day',
  700::numeric,
  6::numeric,
  4.9::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1474511320723-9a56873571b7?w=800'
),

-- 18. Bird Watching Expedition
(
  'Souss Massa Bird Watching Expedition',
  'رحلة مراقبة الطيور في سوس ماسة',
  'Join expert ornithologists on an exclusive bird watching expedition to Souss Massa National Park. Spot rare species including the Northern Bald Ibis, flamingos, and migrating birds from Europe and Africa. Ideal for serious birders and wildlife photographers seeking unique encounters.',
  'انضم إلى علماء الطيور الخبراء في رحلة حصرية لمراقبة الطيور في منتزه سوس ماسة الوطني. شاهد الأنواع النادرة بما في ذلك أبو منجل الأصلع الشمالي وطيور الفلامنجو والطيور المهاجرة من أوروبا وأفريقيا. مثالية لمحبي الطيور والمصورين.',
  'souss-massa-bird-watching-expedition',
  1000::numeric,
  8::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800'
),

-- 19. Taroudant & Tiout
(
  'Taroudant & Tiout Oasis Cultural Journey',
  'رحلة ثقافية إلى تارودانت وواحة تيوت',
  'Step back in time visiting Taroudant, the ''Grandmother of Marrakech'' with its impressive ramparts and authentic souks. Continue to the peaceful Tiout oasis for a traditional lunch and optional donkey ride through palm groves. A genuine glimpse into rural Moroccan life.',
  'عد بالزمن إلى الوراء بزيارة تارودانت، "جدة مراكش" بأسوارها المثيرة للإعجاب وأسواقها الأصيلة. تابع إلى واحة تيوت الهادئة لتناول غداء تقليدي وركوب حمار اختياري عبر بساتين النخيل. لمحة حقيقية عن الحياة الريفية المغربية.',
  'taroudant-tiout-oasis-cultural-journey',
  300::numeric,
  8::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1531501410720-c8d437636169?w=800'
),

-- 20. Sunset Sandboarding with Dinner
(
  'Sunset Sandboarding with Berber Dinner & Music',
  'التزلج على الرمال عند الغروب مع عشاء وموسيقى أمازيغية',
  'Experience the magic of the Moroccan desert as the sun sets over golden dunes. Enjoy thrilling sandboarding runs, then gather around a traditional Berber camp for an authentic dinner under the stars with live music and entertainment. An unforgettable evening adventure.',
  'عش سحر الصحراء المغربية مع غروب الشمس فوق الكثبان الذهبية. استمتع بجولات التزلج على الرمال المثيرة، ثم اجتمع حول مخيم أمازيغي تقليدي لتناول عشاء أصيل تحت النجوم مع موسيقى حية وترفيه. مغامرة مسائية لا تُنسى.',
  'sunset-sandboarding-berber-dinner-music',
  500::numeric,
  5::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800'
),

-- 21. Medina Polizzi Heritage Walk
(
  'Agadir Medina Polizzi Heritage Walk',
  'جولة تراثية في مدينة بوليزي أكادير',
  'Explore the beautifully reconstructed Medina Polizzi, a tribute to traditional Moroccan architecture and craftsmanship. Wander through authentic workshops, admire intricate woodwork and zellige tiles, and learn about Morocco''s rich artisan heritage in this cultural gem.',
  'استكشف مدينة بوليزي التي أُعيد بناؤها بشكل جميل، وهي تحية للعمارة والحرف اليدوية المغربية التقليدية. تجول في الورش الأصيلة، واستمتع بالأعمال الخشبية المعقدة وبلاط الزليج، وتعرف على تراث الحرف اليدوية الغني في المغرب.',
  'agadir-medina-polizzi-heritage-walk',
  200::numeric,
  2::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1548017864-b0f0c5a65694?w=800'
),

-- 22. Camel Ride Experience
(
  'Authentic Camel Ride Experience in Agadir',
  'تجربة ركوب الجمال الأصيلة في أكادير',
  'Enjoy a peaceful journey through the Moroccan landscape on the back of a gentle camel. Perfect for families and couples, this authentic experience offers stunning views of the coastline or desert, traditional Berber hospitality, and memorable photo opportunities.',
  'استمتع برحلة هادئة عبر المناظر الطبيعية المغربية على ظهر جمل لطيف. مثالية للعائلات والأزواج، توفر هذه التجربة الأصيلة إطلالات مذهلة على الساحل أو الصحراء، والضيافة الأمازيغية التقليدية، وفرص تصوير لا تُنسى.',
  'authentic-camel-ride-experience-agadir',
  180::numeric,
  2::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1548199569-3e1c6aa8f469?w=800'
),

-- 23. Dolphin World Marine Park
(
  'Dolphin World Marine Park Visit',
  'زيارة منتزه عالم الدلافين البحري',
  'Discover the wonder of marine life at Dolphin World, where you can watch amazing dolphin and sea lion shows, learn about ocean conservation, and even have the option to swim with these intelligent creatures. A magical experience for visitors of all ages.',
  'اكتشف عجائب الحياة البحرية في عالم الدلافين، حيث يمكنك مشاهدة عروض الدلافين وأسود البحر المذهلة، والتعرف على الحفاظ على المحيطات، وحتى لديك خيار السباحة مع هذه المخلوقات الذكية. تجربة سحرية للزوار من جميع الأعمار.',
  'dolphin-world-marine-park-visit',
  250::numeric,
  2::numeric,
  4.6::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1564731071754-001b53a902fb?w=800'
),

-- 24. Argan Tree Climbing Goats
(
  'Famous Argan Tree Climbing Goats Tour',
  'جولة ماعز الأرغان الشهيرة المتسلقة للأشجار',
  'Witness one of Morocco''s most unique sights - goats perched in argan trees! Visit a local argan cooperative to learn about traditional oil production, taste fresh argan products, and capture incredible photos of this remarkable natural phenomenon found only in Morocco.',
  'شاهد أحد أكثر المشاهد الفريدة في المغرب - الماعز المتربعة على أشجار الأرغان! قم بزيارة تعاونية أرغان محلية للتعرف على إنتاج الزيت التقليدي، وتذوق منتجات الأرغان الطازجة، والتقط صوراً مذهلة لهذه الظاهرة الطبيعية الرائعة الموجودة فقط في المغرب.',
  'famous-argan-tree-climbing-goats-tour',
  180::numeric,
  2::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1560343776-97e7d202ff0e?w=800'
),

-- 25. Teleferic Cable Car Panoramic Ride
(
  'Agadir Teleferic Panoramic Cable Car Ride',
  'جولة التلفريك البانورامية في أكادير',
  'Soar above Agadir on the modern Teleferic cable car for breathtaking 360-degree views of the city, coastline, and Atlas Mountains. The journey takes you from the beach to the historic Kasbah, offering unparalleled photo opportunities and a unique perspective of the region.',
  'حلّق فوق أكادير على تلفريك حديث للاستمتاع بإطلالات بانورامية 360 درجة على المدينة والساحل وجبال الأطلس. تأخذك الرحلة من الشاطئ إلى القصبة التاريخية، وتوفر فرص تصوير لا مثيل لها ومنظوراً فريداً للمنطقة.',
  'agadir-teleferic-panoramic-cable-car-ride',
  250::numeric,
  2::numeric,
  4.6::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'
),

-- 26. Moroccan Cooking Class
(
  'Moroccan Cooking Class & Market Tour',
  'دورة الطبخ المغربي وجولة السوق',
  'Master the art of Moroccan cuisine in this hands-on cooking experience. Start with a guided tour of a local market to select fresh ingredients, then learn to prepare classic dishes like tagine and couscous from expert chefs. Enjoy your creations for lunch with traditional mint tea.',
  'أتقن فن المطبخ المغربي في هذه التجربة العملية للطبخ. ابدأ بجولة إرشادية في سوق محلي لاختيار المكونات الطازجة، ثم تعلم تحضير الأطباق الكلاسيكية مثل الطاجين والكسكس من طهاة خبراء. استمتع بإبداعاتك على الغداء مع الشاي المغربي التقليدي.',
  'moroccan-cooking-class-market-tour',
  450::numeric,
  5::numeric,
  4.8::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800'
),

-- 27. Legzira Beach & Tiznit
(
  'Legzira Beach & Tiznit Silver City Day Trip',
  'رحلة يومية إلى شاطئ لغزيرة ومدينة تزنيت الفضية',
  'Journey south to discover two of Morocco''s hidden treasures. Marvel at Legzira''s dramatic red stone arches rising from golden sands, then explore Tiznit, famous for its silver jewelry craftsmanship and authentic Berber culture. A photographer''s paradise off the beaten path.',
  'سافر جنوباً لاكتشاف كنزين مخفيين من كنوز المغرب. استمتع بأقواس لغزيرة الحجرية الحمراء الدراماتيكية المرتفعة من الرمال الذهبية، ثم استكشف تزنيت، المشهورة بحرفة صياغة الفضة والثقافة الأمازيغية الأصيلة. جنة المصورين بعيداً عن المسارات المطروقة.',
  'legzira-beach-tiznit-silver-city-day-trip',
  600::numeric,
  10::numeric,
  4.7::numeric,
  true,
  false,
  'https://images.unsplash.com/photo-1504714146340-959ca07e1f38?w=800'
)

) AS v(title_en, title_ar, description_en, description_ar, slug, price, duration, rating, active, featured, image)
WHERE NOT EXISTS (SELECT 1 FROM tours WHERE tours.slug = v.slug);

-- ============================================================================
-- Success message
-- ============================================================================
-- If you see this, the tours were inserted successfully!
-- Check your tours table: SELECT COUNT(*) FROM tours;
