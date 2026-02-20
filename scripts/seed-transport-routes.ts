/**
 * Seed Transport Routes Script
 * Run: npx tsx scripts/seed-transport-routes.ts
 *
 * Inserts all airport transfer routes from Agadir Airport.
 * Must be run while logged in as admin (uses admin credentials).
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Placeholder image — user will replace with real photos later
const PLACEHOLDER = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80';

interface Route {
  title_en: string;
  title_ar: string;
  slug: string;
  image: string;
  type: string;
  origin_en: string;
  origin_ar: string;
  destination_en: string;
  destination_ar: string;
  price: number;
  duration_minutes: number;
  max_passengers: number;
  description_en: string;
  description_ar: string;
  vehicle_type_en: string;
  vehicle_type_ar: string;
  is_active: boolean;
  featured: boolean;
  rating: number;
  reviews_count: number;
}

const NEW_ROUTES: Route[] = [
  {
    title_en: 'Agadir Airport → Aourir',
    title_ar: 'مطار أغادير ← أورير',
    slug: 'agadir-airport-to-aourir',
    image: PLACEHOLDER,
    type: 'airport_transfer',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Aourir (Banana Village)',
    destination_ar: 'أورير (قرية الموز)',
    price: 250,
    duration_minutes: 40,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Al Massira Airport to Aourir (Banana Village). Known for its banana plantations and vibrant Tuesday souk, Aourir is a charming coastal village just 35 km north of Agadir.',
    description_ar:
      'نقل خاص من مطار أغادير المسيرة إلى أورير (قرية الموز). تشتهر بمزارع الموز وسوقها النابض يوم الثلاثاء، أورير قرية ساحلية ساحرة تبعد 35 كم شمال أغادير.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.8,
    reviews_count: 67,
  },
  {
    title_en: 'Agadir Airport → Tamraght',
    title_ar: 'مطار أغادير ← تامراغت',
    slug: 'agadir-airport-to-tamraght',
    image: PLACEHOLDER,
    type: 'airport_transfer',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Tamraght',
    destination_ar: 'تامراغت',
    price: 300,
    duration_minutes: 45,
    max_passengers: 4,
    description_en:
      'Private airport transfer to Tamraght, a popular surf village between Aourir and Taghazout. Enjoy stunning ocean views and a relaxed atmosphere. Our driver meets you at arrivals with a name sign.',
    description_ar:
      'نقل خاص من المطار إلى تامراغت، قرية ركوب الأمواج الشهيرة بين أورير وتغازوت. استمتع بإطلالات بحرية خلابة وأجواء هادئة. سائقنا يقابلك في صالة الوصول بلافتة باسمك.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.7,
    reviews_count: 89,
  },
  {
    title_en: 'Agadir Airport → Taghazout',
    title_ar: 'مطار أغادير ← تغازوت',
    slug: 'agadir-airport-to-taghazout',
    image: PLACEHOLDER,
    type: 'airport_transfer',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Taghazout',
    destination_ar: 'تغازوت',
    price: 300,
    duration_minutes: 50,
    max_passengers: 4,
    description_en:
      "Comfortable private transfer from Agadir Airport to Taghazout, Morocco's premier surf town. Famous for its world-class waves, colorful village and laid-back vibe. Door-to-door service with luggage assistance.",
    description_ar:
      'نقل خاص مريح من مطار أغادير إلى تغازوت، عاصمة ركوب الأمواج في المغرب. تشتهر بأمواجها العالمية وقريتها الملونة وأجوائها الهادئة. خدمة من الباب إلى الباب مع المساعدة في الأمتعة.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: true,
    rating: 4.9,
    reviews_count: 203,
  },
  {
    title_en: 'Agadir Airport → Imi Ouaddar',
    title_ar: 'مطار أغادير ← إمي وادار',
    slug: 'agadir-airport-to-imi-ouaddar',
    image: PLACEHOLDER,
    type: 'airport_transfer',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Imi Ouaddar',
    destination_ar: 'إمي وادار',
    price: 400,
    duration_minutes: 70,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Imi Ouaddar, a peaceful coastal village north of Taghazout. Perfect for travelers seeking a quieter beach experience away from the crowds.',
    description_ar:
      'نقل خاص من مطار أغادير إلى إمي وادار، قرية ساحلية هادئة شمال تغازوت. مثالية للمسافرين الباحثين عن تجربة شاطئية أكثر هدوءً بعيداً عن الزحام.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.6,
    reviews_count: 34,
  },
  {
    title_en: 'Agadir Airport → Paradise Valley',
    title_ar: 'مطار أغادير ← وادي الجنة',
    slug: 'agadir-airport-to-paradise-valley',
    image: PLACEHOLDER,
    type: 'airport_transfer',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Paradise Valley',
    destination_ar: 'وادي الجنة',
    price: 750,
    duration_minutes: 75,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Paradise Valley, a stunning natural oasis with turquoise rock pools hidden in the Atlas Mountains. The drive itself offers breathtaking views of the Moroccan countryside.',
    description_ar:
      'نقل خاص من مطار أغادير إلى وادي الجنة، واحة طبيعية خلابة مع برك صخرية فيروزية مخبأة في جبال الأطلس. الطريق نفسه يوفر مناظر خلابة للريف المغربي.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: true,
    rating: 4.9,
    reviews_count: 127,
  },
  {
    title_en: 'Agadir Airport → Taroudant',
    title_ar: 'مطار أغادير ← تارودانت',
    slug: 'agadir-airport-to-taroudant',
    image: PLACEHOLDER,
    type: 'intercity',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Taroudant',
    destination_ar: 'تارودانت',
    price: 600,
    duration_minutes: 70,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Taroudant, known as "Little Marrakech" for its impressive red-walled medina and vibrant souks. A must-visit for those seeking authentic Moroccan culture without the crowds.',
    description_ar:
      'نقل خاص من مطار أغادير إلى تارودانت، المعروفة بـ "مراكش الصغيرة" لأسوارها الحمراء المهيبة وأسواقها النابضة بالحياة. وجهة لا بد من زيارتها لمن يبحث عن الثقافة المغربية الأصيلة.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.7,
    reviews_count: 58,
  },
  {
    title_en: 'Agadir Airport → Imsouane',
    title_ar: 'مطار أغادير ← إمسوان',
    slug: 'agadir-airport-to-imsouane',
    image: PLACEHOLDER,
    type: 'airport_transfer',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Imsouane',
    destination_ar: 'إمسوان',
    price: 800,
    duration_minutes: 105,
    max_passengers: 4,
    description_en:
      "Private transfer from Agadir Airport to Imsouane, a hidden gem fishing village famous for its incredibly long right-hand wave. Perfect for surfers and anyone seeking an unspoiled coastal escape.",
    description_ar:
      'نقل خاص من مطار أغادير إلى إمسوان، جوهرة مخفية وقرية صيد شهيرة بموجتها اليمنى الطويلة بشكل لا يصدق. مثالية لراكبي الأمواج ولكل من يبحث عن ملاذ ساحلي بكر.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: true,
    rating: 4.8,
    reviews_count: 94,
  },
  {
    title_en: 'Agadir Airport → Tiznit',
    title_ar: 'مطار أغادير ← تزنيت',
    slug: 'agadir-airport-to-tiznit',
    image: PLACEHOLDER,
    type: 'intercity',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Tiznit',
    destination_ar: 'تزنيت',
    price: 700,
    duration_minutes: 105,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Tiznit, a historic walled city famous for its silver jewelry and traditional Berber craftsmanship. The gateway to the Anti-Atlas mountains and southern Morocco.',
    description_ar:
      'نقل خاص من مطار أغادير إلى تزنيت، مدينة تاريخية محاطة بالأسوار تشتهر بمجوهراتها الفضية وحرفها الأمازيغية التقليدية. بوابة جبال الأطلس الصغير وجنوب المغرب.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.6,
    reviews_count: 42,
  },
  {
    title_en: 'Agadir Airport → Mirleft',
    title_ar: 'مطار أغادير ← ميرلفت',
    slug: 'agadir-airport-to-mirleft',
    image: PLACEHOLDER,
    type: 'intercity',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Mirleft',
    destination_ar: 'ميرلفت',
    price: 1000,
    duration_minutes: 135,
    max_passengers: 4,
    description_en:
      "Private transfer from Agadir Airport to Mirleft, a stunning clifftop village with dramatic beaches and rock formations. One of Morocco's best-kept secrets for beach lovers and adventure seekers.",
    description_ar:
      'نقل خاص من مطار أغادير إلى ميرلفت، قرية خلابة على قمة المنحدرات مع شواطئ مذهلة وتشكيلات صخرية فريدة. واحدة من أفضل الأسرار المحفوظة في المغرب لعشاق الشاطئ والمغامرة.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.8,
    reviews_count: 76,
  },
  {
    title_en: 'Agadir Airport → Sidi Ifni',
    title_ar: 'مطار أغادير ← سيدي إفني',
    slug: 'agadir-airport-to-sidi-ifni',
    image: PLACEHOLDER,
    type: 'intercity',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Sidi Ifni',
    destination_ar: 'سيدي إفني',
    price: 1300,
    duration_minutes: 165,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Sidi Ifni, a charming Art Deco coastal town with Spanish colonial architecture. Known for its dramatic ocean views, Legzira beach, and unique cultural heritage.',
    description_ar:
      'نقل خاص من مطار أغادير إلى سيدي إفني، مدينة ساحلية ساحرة بطراز آرت ديكو وعمارة استعمارية إسبانية. تشتهر بإطلالاتها البحرية المذهلة وشاطئ لكزيرة وتراثها الثقافي الفريد.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.7,
    reviews_count: 38,
  },
  {
    title_en: 'Agadir Airport → Sidi Kaouki',
    title_ar: 'مطار أغادير ← سيدي كاوكي',
    slug: 'agadir-airport-to-sidi-kaouki',
    image: PLACEHOLDER,
    type: 'intercity',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Sidi Kaouki',
    destination_ar: 'سيدي كاوكي',
    price: 950,
    duration_minutes: 195,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Sidi Kaouki, a windswept beach village near Essaouira. A paradise for windsurfers and kitesurfers, offering an authentic and tranquil Moroccan beach experience.',
    description_ar:
      'نقل خاص من مطار أغادير إلى سيدي كاوكي، قرية شاطئية بالقرب من الصويرة. جنة لراكبي الأمواج والطائرات الورقية، تقدم تجربة شاطئية مغربية أصيلة وهادئة.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: false,
    rating: 4.6,
    reviews_count: 29,
  },
  {
    title_en: 'Agadir Airport → Essaouira',
    title_ar: 'مطار أغادير ← الصويرة',
    slug: 'agadir-airport-to-essaouira',
    image: PLACEHOLDER,
    type: 'intercity',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Essaouira',
    destination_ar: 'الصويرة',
    price: 900,
    duration_minutes: 180,
    max_passengers: 4,
    description_en:
      'Private transfer from Agadir Airport to Essaouira, the charming "Wind City of Africa". Explore its UNESCO-listed medina, vibrant port, and world-famous music scene. Comfortable drive along the scenic Atlantic coast.',
    description_ar:
      'نقل خاص من مطار أغادير إلى الصويرة، "مدينة الرياح" الساحرة. استكشف مدينتها القديمة المصنفة من اليونسكو وميناءها النابض بالحياة ومشهدها الموسيقي العالمي. رحلة مريحة على طول الساحل الأطلسي الخلاب.',
    vehicle_type_en: 'Private Sedan / SUV',
    vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true,
    featured: true,
    rating: 4.8,
    reviews_count: 145,
  },
];

async function main() {
  console.log('Logging in as admin...');
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  if (authError) {
    console.error('Login failed:', authError.message);
    process.exit(1);
  }
  console.log('Logged in successfully.\n');

  // Update existing service prices
  console.log('Updating existing service prices...');
  const updates = [
    { slug: 'agadir-airport-to-hotel', price: 220, duration_minutes: 30 },
    { slug: 'hotel-to-agadir-airport', price: 220, duration_minutes: 30 },
    { slug: 'agadir-to-marrakech-airport', price: 1200, duration_minutes: 210 },
  ];

  for (const u of updates) {
    const { error } = await supabase
      .from('transport_services')
      .update({ price: u.price, duration_minutes: u.duration_minutes })
      .eq('slug', u.slug);

    if (error) {
      console.warn(`  Could not update ${u.slug}: ${error.message}`);
    } else {
      console.log(`  Updated ${u.slug} → ${u.price} MAD`);
    }
  }

  // Insert new routes
  console.log('\nInserting new routes...');
  let inserted = 0;
  let skipped = 0;

  for (const route of NEW_ROUTES) {
    // Check if slug already exists
    const { data: existing } = await supabase
      .from('transport_services')
      .select('id')
      .eq('slug', route.slug)
      .maybeSingle();

    if (existing) {
      console.log(`  SKIP (exists): ${route.title_en}`);
      skipped++;
      continue;
    }

    const { error } = await supabase
      .from('transport_services')
      .insert([route]);

    if (error) {
      console.error(`  FAIL: ${route.title_en} — ${error.message}`);
    } else {
      console.log(`  OK: ${route.title_en} — ${route.price} MAD`);
      inserted++;
    }
  }

  console.log(`\nDone! Inserted: ${inserted}, Skipped: ${skipped}`);

  await supabase.auth.signOut();
  process.exit(0);
}

main();
