/**
 * Update Transport Images v2 — Replace duplicates with 8 new images
 * Run: npx tsx scripts/update-transport-images-v2.ts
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

// 8 new images to replace duplicates
const replacements: Record<string, string> = {
  // Was duplicate of 12_34_10 PM (Renault side) — now unique
  'agadir-airport-to-mirleft':     '/images/transport/images.webp',          // Two black Mercedes at tarmac
  'taghazout-to-tamraght':         '/images/transport/images (5).webp',      // Mercedes van, modern building

  // Was duplicate of 12_35_14 PM (Renault front) — now unique
  'agadir-airport-to-taroudant':   '/images/transport/images (1).webp',      // Man with suitcase at airport
  'taghazout-to-imsouane':         '/images/transport/images (3).webp',      // Couple at airport, driver waiting

  // Was duplicate of 12_38_39 PM (van at airport) — now unique
  'agadir-airport-to-imsouane':    '/images/transport/images (2).webp',      // Mercedes vans at private jet
  'agadir-airport-to-sidi-kaouki': '/images/transport/havaalanitransfer.webp', // Couple at airport terminal

  // Was duplicate of 12_30_31 PM (terminal inside) — now unique
  'agadir-airport-to-sidi-ifni':   '/images/transport/caption.webp',         // Couple exiting van at tarmac

  // Was duplicate of 01_32_13 PM (van hotel garden) — now unique
  'agadir-to-crocoparc':           '/images/transport/images (4).webp',      // Driver at hotel entrance, night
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

  // Verify no duplicates remain
  const { data: all } = await s.from('transport_services').select('title_en, image').eq('is_active', true).order('title_en');
  const imgCount: Record<string, number> = {};
  all?.forEach((d: any) => { imgCount[d.image] = (imgCount[d.image] || 0) + 1; });

  const dupes = Object.entries(imgCount).filter(([, c]) => c > 1);
  if (dupes.length === 0) {
    console.log('\nNo duplicate images remain!');
  } else {
    console.log(`\n${dupes.length} images still used more than once:`);
    dupes.forEach(([img, c]) => console.log(`  ${img.split('/').pop()} × ${c}`));
  }

  await s.auth.signOut();
  process.exit(0);
}

main();
