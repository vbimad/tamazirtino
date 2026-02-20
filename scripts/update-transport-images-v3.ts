/**
 * Update Transport Images v3 — Replace ALL remaining duplicates
 * Run: npx tsx scripts/update-transport-images-v3.ts
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}
const s = createClient(supabaseUrl, supabaseKey);

const replacements: Record<string, string> = {
  // Pair 1: was "Agadir to Marrakech Airport.webp" x2
  'agadir-to-marrakech-airport': '/images/transport/iStock-610853652-_Header_Mobile.webp',    // Agadir marina
  'agadir-to-marrakech':         '/images/transport/Agadir to Marrakech Airport d.webp',       // Marrakech Menara airport

  // Pair 2: was "01_32_13 PM.webp" x2
  'agadir-to-taghazout':         '/images/transport/plage-riu-palace-tikida-agadir_818766_gmob.webp', // Agadir beach aerial
  'tamraght-to-imsouane':        '/images/transport/Imsouane.webp',                            // Imsouane surf village

  // Pair 3: was "12_36_35 PM.webp" x2
  'agadir-to-tamraght':          '/images/transport/Tamraght-location-voiture-agadir.webp',    // Tamraght colorful village
  'taghazout-to-souk-elhad':     '/images/transport/souk-el-hed-agadir-market.webp',           // Souk El Had pottery

  // Pair 4: was "12_40_07 PM.webp" x2
  'agadir-airport-to-taghazout': '/images/transport/Agadir Airport → Taghazout.webp',         // Al Massira airport at night
  'agadir-airport-to-tiznit':    '/images/transport/AIRPORTAGADIR.webp',                       // Airport terminal interior
};

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env');
    process.exit(1);
  }
  const { error: authErr } = await s.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });
  if (authErr) { console.error('Login failed:', authErr.message); process.exit(1); }
  console.log('Logged in.\n');

  let updated = 0;
  for (const [slug, image] of Object.entries(replacements)) {
    const { data: svc } = await s.from('transport_services').select('id, title_en, image').eq('slug', slug).maybeSingle();
    if (!svc) { console.log(`NOT FOUND: ${slug}`); continue; }

    const oldImg = svc.image?.split('/').pop() || '(none)';
    const { error } = await s.from('transport_services').update({ image }).eq('id', svc.id);
    if (error) { console.error(`FAIL: ${svc.title_en} — ${error.message}`); }
    else { console.log(`OK: ${svc.title_en}\n   OLD: ${oldImg}\n   NEW: ${image.split('/').pop()}`); updated++; }
  }

  console.log(`\nUpdated: ${updated}/8`);

  // Check for any remaining duplicates
  const { data: all } = await s.from('transport_services').select('title_en, image').eq('is_active', true).order('title_en');
  const imgCount: Record<string, number> = {};
  all?.forEach((d: any) => { imgCount[d.image] = (imgCount[d.image] || 0) + 1; });

  const dupes = Object.entries(imgCount).filter(([, c]) => c > 1);
  if (dupes.length === 0) {
    console.log('\nNo duplicate images! All 23 services have unique images.');
  } else {
    console.log(`\n${dupes.length} images still duplicated:`);
    dupes.forEach(([img, c]) => console.log(`  ${img.split('/').pop()} x ${c}`));
  }

  await s.auth.signOut();
  process.exit(0);
}

main();
