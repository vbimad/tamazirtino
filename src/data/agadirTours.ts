// ============================================================================
// Agadir Tours Data - SEO-Optimized Tour Content
// ============================================================================

export interface AgadirTour {
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  slug: string;
  price: number;
  duration: string;
  rating: number;
  active: boolean;
  featured: boolean;
}

export const agadirTours: AgadirTour[] = [
  // 1. Quad Bike Tour
  {
    title_en: "Thrilling Quad Bike Adventure in Agadir Desert",
    title_ar: "مغامرة الدراجات الرباعية المثيرة في صحراء أكادير",
    description_en: "Experience the ultimate adrenaline rush as you navigate powerful quad bikes through the stunning Moroccan desert landscapes surrounding Agadir. Our expert guides lead you through golden dunes, rocky trails, and traditional Berber villages for an unforgettable off-road adventure.",
    description_ar: "اختبر أقصى درجات الإثارة وأنت تقود الدراجات الرباعية القوية عبر المناظر الصحراوية المغربية الخلابة المحيطة بأكادير. يقودك مرشدونا الخبراء عبر الكثبان الذهبية والمسارات الصخرية والقرى الأمازيغية التقليدية لمغامرة لا تُنسى.",
    slug: "thrilling-quad-bike-adventure-agadir-desert",
    price: 200,
    duration: "3 hours",
    rating: 4.7,
    active: true,
    featured: true,
  },

  // 2. Desert Sand Dunes Safari
  {
    title_en: "Agadir Desert Sand Dunes Safari Experience",
    title_ar: "تجربة سفاري الكثبان الرملية في صحراء أكادير",
    description_en: "Embark on a breathtaking desert safari exploring the magnificent sand dunes near Agadir. Witness the ever-changing golden landscapes, enjoy traditional Moroccan hospitality, and capture stunning photographs as the sunlight dances across the pristine dunes.",
    description_ar: "انطلق في رحلة سفاري صحراوية مذهلة لاستكشاف الكثبان الرملية الرائعة بالقرب من أكادير. شاهد المناظر الذهبية المتغيرة باستمرار، واستمتع بالضيافة المغربية التقليدية، والتقط صوراً مذهلة مع رقص أشعة الشمس على الكثبان النقية.",
    slug: "agadir-desert-sand-dunes-safari-experience",
    price: 250,
    duration: "5 hours",
    rating: 4.8,
    active: true,
    featured: true,
  },

  // 3. Paradise Valley
  {
    title_en: "Paradise Valley Natural Pools Day Trip",
    title_ar: "رحلة يومية إلى البرك الطبيعية في وادي الجنة",
    description_en: "Discover the hidden gem of Paradise Valley, a stunning oasis nestled in the Atlas Mountains with crystal-clear natural pools and cascading waterfalls. Swim in refreshing turquoise waters, hike through palm-lined gorges, and relax in this spectacular natural paradise.",
    description_ar: "اكتشف جوهرة وادي الجنة المخفية، واحة مذهلة تقع في جبال الأطلس مع برك طبيعية صافية وشلالات متدفقة. اسبح في المياه الفيروزية المنعشة، وتنزه عبر الوديان المحاطة بأشجار النخيل، واسترخِ في هذه الجنة الطبيعية الرائعة.",
    slug: "paradise-valley-natural-pools-day-trip",
    price: 150,
    duration: "5 hours",
    rating: 4.7,
    active: true,
    featured: true,
  },

  // 4. Crocoparc
  {
    title_en: "Crocoparc Wildlife Discovery Tour",
    title_ar: "جولة اكتشاف الحياة البرية في كروكوبارك",
    description_en: "Explore Morocco's largest crocodile park featuring over 300 Nile crocodiles in beautifully landscaped botanical gardens. Learn fascinating facts about these prehistoric creatures, discover exotic plant species, and enjoy interactive educational exhibits perfect for families and nature enthusiasts.",
    description_ar: "استكشف أكبر حديقة تماسيح في المغرب والتي تضم أكثر من 300 تمساح نيلي في حدائق نباتية جميلة. تعرف على حقائق مذهلة عن هذه المخلوقات التاريخية، واكتشف أنواع النباتات الغريبة، واستمتع بالمعارض التعليمية التفاعلية المثالية للعائلات ومحبي الطبيعة.",
    slug: "crocoparc-wildlife-discovery-tour",
    price: 250,
    duration: "3 hours",
    rating: 4.8,
    active: true,
    featured: true,
  },

  // 5. Marrakech Day Trip
  {
    title_en: "Marrakech Imperial City Full-Day Excursion",
    title_ar: "رحلة يوم كامل إلى مدينة مراكش الإمبراطورية",
    description_en: "Journey to the magical Red City of Marrakech, one of Morocco's most iconic imperial cities. Explore the legendary Jemaa el-Fnaa square, wander through ancient medina souks, visit magnificent palaces and gardens, and immerse yourself in centuries of rich Moroccan history and culture.",
    description_ar: "سافر إلى المدينة الحمراء السحرية مراكش، إحدى أكثر المدن الإمبراطورية المغربية شهرة. استكشف ساحة جامع الفنا الأسطورية، وتجول في أسواق المدينة القديمة، وزر القصور والحدائق الرائعة، وانغمس في قرون من التاريخ والثقافة المغربية الغنية.",
    slug: "marrakech-imperial-city-full-day-excursion",
    price: 300,
    duration: "13 hours",
    rating: 4.7,
    active: true,
    featured: true,
  },

  // 6. Sandboarding
  {
    title_en: "Desert Sandboarding & Dunes Adventure",
    title_ar: "مغامرة التزلج على الرمال والكثبان الصحراوية",
    description_en: "Feel the thrill of surfing down golden sand dunes on this exciting sandboarding adventure near Agadir. Whether you are a beginner or experienced boarder, our professional instructors ensure a safe and exhilarating experience on some of Morocco's most spectacular desert slopes.",
    description_ar: "اشعر بإثارة التزلج على الكثبان الرملية الذهبية في هذه المغامرة المثيرة للتزلج على الرمال بالقرب من أكادير. سواء كنت مبتدئاً أو متمرساً، يضمن مدربونا المحترفون تجربة آمنة ومثيرة على بعض أروع المنحدرات الصحراوية في المغرب.",
    slug: "desert-sandboarding-dunes-adventure",
    price: 300,
    duration: "5 hours",
    rating: 4.8,
    active: true,
    featured: true,
  },

  // 7. Essaouira
  {
    title_en: "Essaouira Coastal City Day Trip",
    title_ar: "رحلة يومية إلى مدينة الصويرة الساحلية",
    description_en: "Discover the enchanting UNESCO-listed coastal city of Essaouira, known for its striking blue and white medina, historic Portuguese ramparts, and vibrant arts scene. Stroll along the picturesque harbor, explore artisan workshops, and savor fresh seafood by the Atlantic Ocean.",
    description_ar: "اكتشف مدينة الصويرة الساحلية الساحرة المدرجة في قائمة اليونسكو، المشهورة بمدينتها الزرقاء والبيضاء الجذابة، وأسوارها البرتغالية التاريخية، ومشهدها الفني النابض بالحياة. تنزه على طول الميناء الخلاب، واستكشف ورش الحرفيين، وتذوق المأكولات البحرية الطازجة على ضفاف المحيط الأطلسي.",
    slug: "essaouira-coastal-city-day-trip",
    price: 300,
    duration: "11 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 8. Agadir City Tour
  {
    title_en: "Agadir City Highlights & Culture Tour",
    title_ar: "جولة معالم ومدينة أكادير الثقافية",
    description_en: "Uncover the fascinating history and modern charm of Agadir on this comprehensive city tour. Visit the historic Kasbah ruins with panoramic ocean views, explore the bustling Souk El Had market, and learn about the city's remarkable reconstruction after the 1960 earthquake.",
    description_ar: "اكتشف التاريخ الرائع والسحر الحديث لأكادير في هذه الجولة الشاملة للمدينة. قم بزيارة أطلال القصبة التاريخية مع إطلالات بانورامية على المحيط، واستكشف سوق الأحد الصاخب، وتعرف على إعادة البناء الرائعة للمدينة بعد زلزال 1960.",
    slug: "agadir-city-highlights-culture-tour",
    price: 150,
    duration: "3 hours",
    rating: 4.9,
    active: true,
    featured: false,
  },

  // 9. Small Desert Trip (Mini Sahara)
  {
    title_en: "Mini Sahara Jeep Safari Adventure",
    title_ar: "مغامرة سفاري الجيب في الصحراء الصغيرة",
    description_en: "Experience the thrill of a Sahara-style adventure without the long journey on this exciting jeep safari to the Mini Sahara desert. Traverse dramatic landscapes in a rugged 4x4 vehicle, encounter local nomadic communities, and witness the raw beauty of Morocco's lesser-known desert regions.",
    description_ar: "اختبر إثارة مغامرة على طراز الصحراء الكبرى دون رحلة طويلة في هذه السفاري المثيرة بالجيب إلى الصحراء الصغيرة. اجتاز المناظر الطبيعية الدراماتيكية في سيارة دفع رباعي قوية، وقابل المجتمعات البدوية المحلية، وشاهد الجمال الخام لمناطق المغرب الصحراوية الأقل شهرة.",
    slug: "mini-sahara-jeep-safari-adventure",
    price: 300,
    duration: "8 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 10. Souss Massa National Park
  {
    title_en: "Souss Massa National Park Wildlife Tour",
    title_ar: "جولة الحياة البرية في منتزه سوس ماسة الوطني",
    description_en: "Explore one of Morocco's most important wildlife reserves on this immersive nature tour. Souss Massa National Park is home to the endangered Northern Bald Ibis, graceful flamingos, and diverse ecosystems ranging from coastal dunes to freshwater wetlands and argan forests.",
    description_ar: "استكشف واحدة من أهم محميات الحياة البرية في المغرب في هذه الجولة الطبيعية الغامرة. يعد منتزه سوس ماسة الوطني موطناً لطائر أبو منجل الأصلع المهدد بالانقراض، وطيور الفلامنجو الرشيقة، والأنظمة البيئية المتنوعة من الكثبان الساحلية إلى الأراضي الرطبة وغابات الأركان.",
    slug: "souss-massa-national-park-wildlife-tour",
    price: 500,
    duration: "5 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 11. Paradise Valley Combo
  {
    title_en: "Ultimate Adventure: Valley, Sandboarding & Quad",
    title_ar: "المغامرة المطلقة: الوادي والتزلج على الرمال والدراجات الرباعية",
    description_en: "Maximize your Agadir adventure with this action-packed combo tour combining three thrilling experiences in one unforgettable day. Swim in Paradise Valley's natural pools, conquer desert dunes on a sandboard, and race through scenic trails on a powerful quad bike.",
    description_ar: "استفد إلى أقصى حد من مغامرتك في أكادير مع هذه الجولة المجمعة المليئة بالإثارة التي تجمع ثلاث تجارب مثيرة في يوم واحد لا يُنسى. اسبح في البرك الطبيعية لوادي الجنة، واغزُ الكثبان الصحراوية على لوح التزلج، وتسابق عبر المسارات الخلابة على دراجة رباعية قوية.",
    slug: "ultimate-adventure-valley-sandboarding-quad",
    price: 700,
    duration: "9 hours",
    rating: 4.9,
    active: true,
    featured: false,
  },

  // 12. Crocoparc Combo
  {
    title_en: "Crocoparc, Argan Goats & Traditional Breakfast",
    title_ar: "كروكوبارك وماعز الأركان والإفطار التقليدي",
    description_en: "Begin your day with an authentic Moroccan breakfast before visiting Crocoparc and witnessing the famous tree-climbing goats of the argan region. This delightful combo offers wildlife encounters, cultural experiences, and delicious traditional cuisine all in one memorable morning tour.",
    description_ar: "ابدأ يومك بإفطار مغربي أصيل قبل زيارة كروكوبارك ومشاهدة ماعز الأركان الشهيرة المتسلقة للأشجار. تقدم هذه الجولة المجمعة الممتعة لقاءات مع الحياة البرية وتجارب ثقافية ومأكولات تقليدية لذيذة في جولة صباحية واحدة لا تُنسى.",
    slug: "crocoparc-argan-goats-traditional-breakfast",
    price: 400,
    duration: "5 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 13. Triple Adventure
  {
    title_en: "Desert Triple Thrill: Sandboarding, Quad & Camel",
    title_ar: "إثارة ثلاثية صحراوية: التزلج والدراجات الرباعية والجمال",
    description_en: "Experience the ultimate desert adventure combining three iconic Moroccan activities. Surf down towering sand dunes, power through desert trails on a quad bike, and enjoy a peaceful camel ride as the sun sets over the golden landscape for an unparalleled adventure experience.",
    description_ar: "اختبر المغامرة الصحراوية المثالية التي تجمع ثلاثة أنشطة مغربية أيقونية. تزلج على الكثبان الرملية الشاهقة، واندفع عبر المسارات الصحراوية على دراجة رباعية، واستمتع بركوب الجمال الهادئ مع غروب الشمس فوق المناظر الذهبية لتجربة مغامرة لا مثيل لها.",
    slug: "desert-triple-thrill-sandboarding-quad-camel",
    price: 500,
    duration: "5 hours",
    rating: 4.9,
    active: true,
    featured: false,
  },

  // 14. City Combo
  {
    title_en: "Agadir Discovery: City Tour, Cable Car & Crocoparc",
    title_ar: "اكتشاف أكادير: جولة المدينة والتلفريك وكروكوبارك",
    description_en: "Discover the best of Agadir in one comprehensive day tour. Explore the city's historic landmarks, enjoy breathtaking aerial views from the Teleferic cable car, and meet fascinating crocodiles at Crocoparc. Perfect for first-time visitors wanting to experience Agadir's top attractions.",
    description_ar: "اكتشف أفضل ما في أكادير في جولة يومية شاملة. استكشف المعالم التاريخية للمدينة، واستمتع بإطلالات جوية خلابة من تلفريك أكادير، وقابل التماسيح الرائعة في كروكوبارك. مثالية للزوار الجدد الراغبين في تجربة أفضل معالم أكادير.",
    slug: "agadir-discovery-city-tour-cable-car-crocoparc",
    price: 400,
    duration: "5 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 15. Desert + Park Combo
  {
    title_en: "Desert Safari & Souss National Park Combo",
    title_ar: "سفاري الصحراء ومنتزه سوس الوطني المجمعة",
    description_en: "Combine thrilling desert exploration with incredible wildlife watching in this unique full-day adventure. Experience the excitement of a desert safari through golden dunes, then discover the remarkable biodiversity of Souss Massa National Park, home to rare birds and stunning coastal ecosystems.",
    description_ar: "اجمع بين الاستكشاف الصحراوي المثير ومشاهدة الحياة البرية المذهلة في هذه المغامرة الفريدة ليوم كامل. اختبر إثارة سفاري الصحراء عبر الكثبان الذهبية، ثم اكتشف التنوع البيولوجي الرائع لمنتزه سوس ماسة الوطني، موطن الطيور النادرة والأنظمة البيئية الساحلية المذهلة.",
    slug: "desert-safari-souss-national-park-combo",
    price: 700,
    duration: "8 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 16. Valley + Desert Combo
  {
    title_en: "Paradise Valley, Sand Dunes & Camel Ride",
    title_ar: "وادي الجنة والكثبان الرملية وركوب الجمال",
    description_en: "Experience the diverse natural beauty of Morocco with this perfect combination tour. Cool off in Paradise Valley's crystal pools, traverse golden sand dunes, and complete your adventure with a traditional camel ride through the desert as day turns to dusk.",
    description_ar: "اختبر الجمال الطبيعي المتنوع للمغرب مع هذه الجولة المجمعة المثالية. استرخِ في برك وادي الجنة الكريستالية، واجتاز الكثبان الرملية الذهبية، وأكمل مغامرتك بركوب الجمال التقليدي عبر الصحراء مع تحول النهار إلى الغسق.",
    slug: "paradise-valley-sand-dunes-camel-ride",
    price: 550,
    duration: "9 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 17. Park + Croco Combo
  {
    title_en: "Souss Massa Park & Crocoparc Nature Day",
    title_ar: "يوم طبيعي في منتزه سوس ماسة وكروكوبارك",
    description_en: "Immerse yourself in Morocco's incredible wildlife on this nature-focused double feature tour. Observe rare bird species and diverse habitats at Souss Massa National Park, then get up close with impressive Nile crocodiles and exotic plants at the renowned Crocoparc.",
    description_ar: "انغمس في الحياة البرية المذهلة للمغرب في هذه الجولة المزدوجة التي تركز على الطبيعة. راقب أنواع الطيور النادرة والموائل المتنوعة في منتزه سوس ماسة الوطني، ثم اقترب من تماسيح النيل المثيرة للإعجاب والنباتات الغريبة في كروكوبارك الشهير.",
    slug: "souss-massa-park-crocoparc-nature-day",
    price: 700,
    duration: "3 hours",
    rating: 4.9,
    active: true,
    featured: false,
  },

  // 18. Bird Watching
  {
    title_en: "Souss Massa Bird Watching Expedition",
    title_ar: "رحلة مراقبة الطيور في سوس ماسة",
    description_en: "Join expert ornithologists on an exclusive bird watching expedition in Souss Massa National Park, one of the world's most important sites for the critically endangered Northern Bald Ibis. Spot flamingos, herons, spoonbills, and over 250 bird species in their natural habitats.",
    description_ar: "انضم إلى خبراء علم الطيور في رحلة حصرية لمراقبة الطيور في منتزه سوس ماسة الوطني، أحد أهم المواقع في العالم لطائر أبو منجل الأصلع المهدد بالانقراض بشدة. شاهد طيور الفلامنجو والبلشون والملعقيات وأكثر من 250 نوعاً من الطيور في موائلها الطبيعية.",
    slug: "souss-massa-bird-watching-expedition",
    price: 1000,
    duration: "8 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 19. Taroudant
  {
    title_en: "Taroudant & Tiout Oasis Cultural Journey",
    title_ar: "رحلة ثقافية إلى تارودانت وواحة تيوت",
    description_en: "Step back in time on this cultural journey to Taroudant, the 'Little Marrakech' encircled by ancient ramparts, and the serene Tiout Oasis. Explore traditional souks, marvel at historic architecture, and enjoy a peaceful donkey ride through lush palm groves.",
    description_ar: "عد بالزمن في هذه الرحلة الثقافية إلى تارودانت، 'مراكش الصغيرة' المحاطة بالأسوار القديمة، وواحة تيوت الهادئة. استكشف الأسواق التقليدية، وتعجب من العمارة التاريخية، واستمتع بركوب الحمار الهادئ عبر بساتين النخيل الخضراء.",
    slug: "taroudant-tiout-oasis-cultural-journey",
    price: 300,
    duration: "8 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 20. Evening Adventure (Sunset Sandboarding)
  {
    title_en: "Sunset Sandboarding with Berber Dinner & Music",
    title_ar: "التزلج على الرمال عند الغروب مع عشاء وموسيقى أمازيغية",
    description_en: "Experience the magic of the Moroccan desert at golden hour with thrilling sandboarding as the sun sets. Continue your evening under the stars with an authentic Berber dinner featuring traditional tagine, fresh bread, and mint tea, accompanied by live Amazigh music and drumming.",
    description_ar: "اختبر سحر الصحراء المغربية في الساعة الذهبية مع التزلج المثير على الرمال مع غروب الشمس. تابع أمسيتك تحت النجوم مع عشاء أمازيغي أصيل يضم الطاجين التقليدي والخبز الطازج والشاي بالنعناع، مصحوباً بموسيقى وإيقاعات أمازيغية حية.",
    slug: "sunset-sandboarding-berber-dinner-music",
    price: 500,
    duration: "5 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 21. Medina Polizzi
  {
    title_en: "Agadir Medina Polizzi Heritage Walk",
    title_ar: "جولة التراث في مدينة بوليزي أكادير",
    description_en: "Explore the beautifully reconstructed Medina Polizzi, a unique cultural village showcasing traditional Moroccan architecture and craftsmanship. Wander through labyrinthine streets, admire intricate zellige tilework, carved cedarwood, and discover authentic artisan workshops preserving ancient techniques.",
    description_ar: "استكشف مدينة بوليزي المُعاد بناؤها بشكل جميل، قرية ثقافية فريدة تعرض العمارة والحرف اليدوية المغربية التقليدية. تجول في الشوارع المتاهية، وتأمل أعمال الزليج المعقدة وخشب الأرز المنحوت، واكتشف ورش الحرفيين الأصيلة التي تحافظ على التقنيات القديمة.",
    slug: "agadir-medina-polizzi-heritage-walk",
    price: 200,
    duration: "2 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 22. Camel Ride
  {
    title_en: "Authentic Camel Ride Experience in Agadir",
    title_ar: "تجربة ركوب الجمال الأصيلة في أكادير",
    description_en: "Embrace timeless Moroccan traditions with a peaceful camel ride along the stunning Agadir coastline or through scenic desert landscapes. Perfect for families and romantics alike, this gentle adventure offers incredible photo opportunities and a taste of authentic nomadic heritage.",
    description_ar: "احتضن التقاليد المغربية الخالدة مع ركوب الجمال الهادئ على طول ساحل أكادير الخلاب أو عبر المناظر الصحراوية الخلابة. مثالية للعائلات والرومانسيين على حد سواء، تقدم هذه المغامرة اللطيفة فرص تصوير مذهلة ولمحة من التراث البدوي الأصيل.",
    slug: "authentic-camel-ride-experience-agadir",
    price: 180,
    duration: "2 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 23. Dolphin World
  {
    title_en: "Dolphin World Marine Park Visit",
    title_ar: "زيارة منتزه دولفين وورلد البحري",
    description_en: "Delight in magical encounters with intelligent dolphins and playful sea lions at Dolphin World Marine Park. Watch spectacular shows featuring incredible acrobatics, learn about marine conservation, and create lasting memories at this family-friendly attraction near Agadir.",
    description_ar: "استمتع بلقاءات سحرية مع الدلافين الذكية وأسود البحر المرحة في منتزه دولفين وورلد البحري. شاهد العروض المذهلة التي تتضمن بهلوانيات رائعة، وتعرف على الحفاظ على البيئة البحرية، واصنع ذكريات دائمة في هذا المعلم المناسب للعائلات بالقرب من أكادير.",
    slug: "dolphin-world-marine-park-visit",
    price: 250,
    duration: "2 hours",
    rating: 4.6,
    active: true,
    featured: false,
  },

  // 24. Goats on Tree
  {
    title_en: "Famous Argan Tree Climbing Goats Tour",
    title_ar: "جولة ماعز الأركان الشهيرة المتسلقة للأشجار",
    description_en: "Witness one of Morocco's most iconic and amusing sights: goats perched high in argan trees! Visit traditional argan oil cooperatives, learn about this precious golden oil's production by local women, and sample authentic argan products used in cuisine and cosmetics worldwide.",
    description_ar: "شاهد أحد أكثر المناظر المغربية شهرة وطرافة: الماعز المتربعة عالياً في أشجار الأركان! قم بزيارة تعاونيات زيت الأركان التقليدية، وتعرف على إنتاج هذا الزيت الذهبي الثمين من قبل النساء المحليات، وتذوق منتجات الأركان الأصيلة المستخدمة في المأكولات ومستحضرات التجميل حول العالم.",
    slug: "famous-argan-tree-climbing-goats-tour",
    price: 180,
    duration: "2 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },

  // 25. Cable Car
  {
    title_en: "Agadir Teleferic Panoramic Cable Car Ride",
    title_ar: "ركوب تلفريك أكادير البانورامي",
    description_en: "Soar above Agadir on the spectacular Teleferic cable car for breathtaking panoramic views of the city, golden beaches, and the sparkling Atlantic Ocean. Ascend to the historic Kasbah hill, explore the ancient ruins, and capture unforgettable photographs from this stunning vantage point.",
    description_ar: "حلق فوق أكادير على تلفريك أكادير الرائع للاستمتاع بإطلالات بانورامية خلابة على المدينة والشواطئ الذهبية والمحيط الأطلسي اللامع. اصعد إلى تل القصبة التاريخي، واستكشف الآثار القديمة، والتقط صوراً لا تُنسى من هذه النقطة المذهلة.",
    slug: "agadir-teleferic-panoramic-cable-car-ride",
    price: 250,
    duration: "2 hours",
    rating: 4.6,
    active: true,
    featured: false,
  },

  // 26. Cooking Class
  {
    title_en: "Moroccan Cooking Class & Market Tour",
    title_ar: "دورة الطبخ المغربي وجولة السوق",
    description_en: "Master the art of Moroccan cuisine with a hands-on cooking class led by expert local chefs. Begin with a guided tour of Souk El Had to select fresh spices and ingredients, then learn to prepare authentic tagine, couscous, and traditional pastries in a welcoming kitchen setting.",
    description_ar: "أتقن فن المطبخ المغربي مع دورة طبخ عملية يقودها طهاة محليون خبراء. ابدأ بجولة إرشادية في سوق الأحد لاختيار التوابل والمكونات الطازجة، ثم تعلم إعداد الطاجين الأصيل والكسكس والحلويات التقليدية في بيئة مطبخ مرحبة.",
    slug: "moroccan-cooking-class-market-tour",
    price: 450,
    duration: "5 hours",
    rating: 4.8,
    active: true,
    featured: false,
  },

  // 27. Legzira
  {
    title_en: "Legzira Beach & Tiznit Silver City Day Trip",
    title_ar: "رحلة يومية إلى شاطئ لكزيرة ومدينة تزنيت الفضية",
    description_en: "Journey along Morocco's stunning southern coast to the dramatic red stone arches of Legzira Beach, one of the world's most photographed natural wonders. Continue to Tiznit, the historic silver capital famous for its traditional Berber jewelry, ancient ramparts, and vibrant souks.",
    description_ar: "سافر على طول الساحل الجنوبي المذهل للمغرب إلى الأقواس الحجرية الحمراء الدراماتيكية لشاطئ لكزيرة، أحد أكثر العجائب الطبيعية تصويراً في العالم. تابع إلى تزنيت، عاصمة الفضة التاريخية المشهورة بمجوهراتها الأمازيغية التقليدية وأسوارها القديمة وأسواقها النابضة بالحياة.",
    slug: "legzira-beach-tiznit-silver-city-day-trip",
    price: 600,
    duration: "10 hours",
    rating: 4.7,
    active: true,
    featured: false,
  },
];

export default agadirTours;
