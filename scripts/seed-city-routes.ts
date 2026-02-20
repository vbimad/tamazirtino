import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const s = createClient(supabaseUrl, supabaseKey);

const IMG = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80';

const routes = [
  {
    title_en: 'Agadir → Taghazout', title_ar: 'أغادير ← تغازوت',
    slug: 'agadir-to-taghazout', image: IMG, type: 'intercity',
    origin_en: 'Agadir City', origin_ar: 'مدينة أغادير',
    destination_en: 'Taghazout', destination_ar: 'تغازوت',
    price: 15, duration_minutes: 35, max_passengers: 4,
    description_en: "Private transfer from Agadir city center to Taghazout, Morocco's famous surf town. A short scenic coastal drive with door-to-door service.",
    description_ar: 'نقل خاص من وسط مدينة أغادير إلى تغازوت، عاصمة ركوب الأمواج في المغرب. رحلة ساحلية قصيرة مع خدمة من الباب إلى الباب.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.8, reviews_count: 112
  },
  {
    title_en: 'Agadir → Tamraght', title_ar: 'أغادير ← تامراغت',
    slug: 'agadir-to-tamraght', image: IMG, type: 'intercity',
    origin_en: 'Agadir City', origin_ar: 'مدينة أغادير',
    destination_en: 'Tamraght', destination_ar: 'تامراغت',
    price: 15, duration_minutes: 30, max_passengers: 4,
    description_en: 'Private transfer from Agadir to Tamraght surf village. Quick and comfortable ride along the beautiful Atlantic coast.',
    description_ar: 'نقل خاص من أغادير إلى قرية تامراغت لركوب الأمواج. رحلة سريعة ومريحة على طول ساحل المحيط الأطلسي الجميل.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.7, reviews_count: 85
  },
  {
    title_en: 'Agadir → Crocoparc', title_ar: 'أغادير ← كروكوبارك',
    slug: 'agadir-to-crocoparc', image: IMG, type: 'private_car',
    origin_en: 'Agadir City', origin_ar: 'مدينة أغادير',
    destination_en: 'Crocoparc Agadir', destination_ar: 'كروكوبارك أغادير',
    price: 20, duration_minutes: 35, max_passengers: 4,
    description_en: 'Private transfer from Agadir to Crocoparc, home to over 300 crocodiles in beautiful botanical gardens. A fun family-friendly excursion with pickup and drop-off.',
    description_ar: 'نقل خاص من أغادير إلى كروكوبارك، موطن أكثر من 300 تمساح في حدائق نباتية جميلة. نزهة عائلية ممتعة مع خدمة التوصيل والإرجاع.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.6, reviews_count: 53
  },
  {
    title_en: 'Agadir → Marrakech', title_ar: 'أغادير ← مراكش',
    slug: 'agadir-to-marrakech', image: IMG, type: 'intercity',
    origin_en: 'Agadir City', origin_ar: 'مدينة أغادير',
    destination_en: 'Marrakech', destination_ar: 'مراكش',
    price: 120, duration_minutes: 180, max_passengers: 4,
    description_en: 'Private long-distance transfer from Agadir to Marrakech. Travel in comfort through the stunning Atlas Mountain scenery. Includes complimentary water and Wi-Fi.',
    description_ar: 'نقل خاص لمسافة طويلة من أغادير إلى مراكش. سافر براحة عبر مناظر جبال الأطلس الخلابة. يشمل مياه مجانية وواي فاي.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: true, rating: 4.8, reviews_count: 167
  },
  {
    title_en: 'Taghazout → Tamraght', title_ar: 'تغازوت ← تامراغت',
    slug: 'taghazout-to-tamraght', image: IMG, type: 'private_car',
    origin_en: 'Taghazout', origin_ar: 'تغازوت',
    destination_en: 'Tamraght', destination_ar: 'تامراغت',
    price: 10, duration_minutes: 15, max_passengers: 4,
    description_en: 'Quick private transfer between Taghazout and Tamraght, two neighboring surf villages. Perfect for surfers exploring both spots.',
    description_ar: 'نقل خاص سريع بين تغازوت وتامراغت، قريتان متجاورتان لركوب الأمواج. مثالي لراكبي الأمواج الذين يستكشفون كلا الموقعين.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.9, reviews_count: 74
  },
  {
    title_en: 'Taghazout → Souk El Had', title_ar: 'تغازوت ← سوق الأحد',
    slug: 'taghazout-to-souk-elhad', image: IMG, type: 'private_car',
    origin_en: 'Taghazout', origin_ar: 'تغازوت',
    destination_en: 'Souk El Had (Agadir)', destination_ar: 'سوق الأحد (أغادير)',
    price: 15, duration_minutes: 35, max_passengers: 4,
    description_en: "Private transfer from Taghazout to Souk El Had, Agadir's largest traditional market. Browse thousands of stalls selling spices, argan oil, leather goods and more.",
    description_ar: 'نقل خاص من تغازوت إلى سوق الأحد، أكبر سوق تقليدي في أغادير. تصفح آلاف الأكشاك التي تبيع التوابل وزيت الأركان والمنتجات الجلدية والمزيد.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.7, reviews_count: 91
  },
  {
    title_en: 'Taghazout → Imsouane', title_ar: 'تغازوت ← إمسوان',
    slug: 'taghazout-to-imsouane', image: IMG, type: 'intercity',
    origin_en: 'Taghazout', origin_ar: 'تغازوت',
    destination_en: 'Imsouane', destination_ar: 'إمسوان',
    price: 50, duration_minutes: 90, max_passengers: 4,
    description_en: 'Private transfer from Taghazout to Imsouane, a charming fishing village with one of the longest waves in Morocco. Scenic coastal drive with stunning ocean views.',
    description_ar: 'نقل خاص من تغازوت إلى إمسوان، قرية صيد ساحرة بها واحدة من أطول الأمواج في المغرب. رحلة ساحلية خلابة مع إطلالات بحرية مذهلة.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.8, reviews_count: 63
  },
  {
    title_en: 'Tamraght → Imsouane', title_ar: 'تامراغت ← إمسوان',
    slug: 'tamraght-to-imsouane', image: IMG, type: 'intercity',
    origin_en: 'Tamraght', origin_ar: 'تامراغت',
    destination_en: 'Imsouane', destination_ar: 'إمسوان',
    price: 50, duration_minutes: 90, max_passengers: 4,
    description_en: "Private transfer from Tamraght to Imsouane. Connect between two of Morocco's best surf spots with a comfortable scenic drive along the Atlantic coast.",
    description_ar: 'نقل خاص من تامراغت إلى إمسوان. تنقل بين اثنين من أفضل مواقع ركوب الأمواج في المغرب برحلة مريحة وخلابة على طول ساحل المحيط الأطلسي.',
    vehicle_type_en: 'Private Sedan / SUV', vehicle_type_ar: 'سيارة سيدان / SUV خاصة',
    is_active: true, featured: false, rating: 4.7, reviews_count: 48
  }
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  const { error: authErr } = await s.auth.signInWithPassword({
    email: adminEmail, password: adminPassword
  });
  if (authErr) { console.error('Login failed:', authErr.message); process.exit(1); }
  console.log('Logged in.\n');

  let inserted = 0, skipped = 0;
  for (const r of routes) {
    const { data: exists } = await s.from('transport_services').select('id').eq('slug', r.slug).maybeSingle();
    if (exists) { console.log(`SKIP (exists): ${r.title_en}`); skipped++; continue; }
    const { error } = await s.from('transport_services').insert([r]);
    if (error) { console.error(`FAIL: ${r.title_en} — ${error.message}`); }
    else { console.log(`OK: ${r.title_en} → €${r.price}`); inserted++; }
  }

  console.log(`\nInserted: ${inserted}, Skipped: ${skipped}`);

  const { data, count } = await s.from('transport_services')
    .select('title_en, price', { count: 'exact' })
    .eq('is_active', true).order('price');
  console.log(`\nTotal active services: ${count}`);
  data!.forEach((d: any) => console.log(`  €${d.price} — ${d.title_en}`));

  await s.auth.signOut();
  process.exit(0);
}
main();
