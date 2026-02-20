/**
 * Update Transport Service Images
 * Run: npx tsx scripts/update-transport-images.ts
 *
 * Assigns local images from /images/transport/ to each transport service.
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

// Image paths (relative to public/)
const IMG = {
  airportToHotel:    '/images/transport/Agadir Airport to Hotel.webp',
  hotelToAirport:    '/images/transport/Hotel to Agadir Airport.webp',
  marrakechFleet:    '/images/transport/Agadir to Marrakech Airport.webp',
  terminalInside:    '/images/transport/ChatGPT Image Feb 10, 2026, 12_30_31 PM.webp',
  renaultSide:       '/images/transport/ChatGPT Image Feb 10, 2026, 12_34_10 PM.webp',
  renaultFront:      '/images/transport/ChatGPT Image Feb 10, 2026, 12_35_14 PM.webp',
  fiatMinibus:       '/images/transport/ChatGPT Image Feb 10, 2026, 12_36_35 PM.webp',
  vanAtAirport:      '/images/transport/ChatGPT Image Feb 10, 2026, 12_38_39 PM.webp',
  mercedesAirport:   '/images/transport/ChatGPT Image Feb 10, 2026, 12_40_07 PM.webp',
  essaouiraAirport:  '/images/transport/ChatGPT Image Feb 10, 2026, 01_30_22 PM.webp',
  vanHotelGarden:    '/images/transport/ChatGPT Image Feb 10, 2026, 01_32_13 PM.webp',
};

// Slug → image mapping
const assignments: Record<string, string> = {
  // === 3 original services ===
  'agadir-airport-to-hotel':       IMG.airportToHotel,      // White Fiat van at airport
  'hotel-to-agadir-airport':       IMG.hotelToAirport,      // Black Mercedes, luxury hotel pickup
  'agadir-to-marrakech-airport':   IMG.marrakechFleet,      // Fleet of black Tamazirtino vehicles

  // === 12 airport transfer routes ===
  'agadir-airport-to-aourir':      IMG.vanAtAirport,        // Silver van at airport terminal
  'agadir-airport-to-tamraght':    IMG.renaultFront,        // Silver Renault van front angle
  'agadir-airport-to-taghazout':   IMG.mercedesAirport,     // Black Mercedes at AEROPORT MOHAMMED
  'agadir-airport-to-imi-ouaddar': IMG.renaultSide,         // Silver Renault van side view
  'agadir-airport-to-paradise-valley': IMG.terminalInside,  // Airport terminal interior
  'agadir-airport-to-taroudant':   IMG.renaultFront,        // Silver Renault van front
  'agadir-airport-to-imsouane':    IMG.vanAtAirport,        // Silver van at airport
  'agadir-airport-to-tiznit':      IMG.mercedesAirport,     // Black Mercedes at airport
  'agadir-airport-to-mirleft':     IMG.renaultSide,         // Silver Renault van side
  'agadir-airport-to-sidi-ifni':   IMG.terminalInside,      // Airport terminal
  'agadir-airport-to-sidi-kaouki': IMG.vanAtAirport,        // Silver van at airport
  'agadir-airport-to-essaouira':   IMG.essaouiraAirport,    // Mercedes at ESSAOUIRA MOGADOR airport

  // === 8 city-to-city routes ===
  'agadir-to-taghazout':           IMG.vanHotelGarden,      // Gray van in hotel/garden setting
  'agadir-to-tamraght':            IMG.fiatMinibus,          // White Fiat minibus
  'agadir-to-crocoparc':           IMG.vanHotelGarden,      // Gray van in garden setting
  'agadir-to-marrakech':           IMG.marrakechFleet,       // Fleet of black vehicles
  'taghazout-to-tamraght':         IMG.renaultSide,          // Silver Renault van
  'taghazout-to-souk-elhad':       IMG.fiatMinibus,          // White Fiat minibus
  'taghazout-to-imsouane':         IMG.renaultFront,         // Silver Renault van front
  'tamraght-to-imsouane':          IMG.vanHotelGarden,       // Gray van
};

async function main() {
  // Login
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
  if (authErr) {
    console.error('Login failed:', authErr.message);
    process.exit(1);
  }
  console.log('Logged in.\n');

  let updated = 0;
  let failed = 0;
  let notFound = 0;

  for (const [slug, image] of Object.entries(assignments)) {
    // Check service exists
    const { data: svc } = await s
      .from('transport_services')
      .select('id, title_en')
      .eq('slug', slug)
      .maybeSingle();

    if (!svc) {
      console.log(`NOT FOUND: ${slug}`);
      notFound++;
      continue;
    }

    // Update image
    const { error } = await s
      .from('transport_services')
      .update({ image })
      .eq('id', svc.id);

    if (error) {
      console.error(`FAIL: ${svc.title_en} — ${error.message}`);
      failed++;
    } else {
      console.log(`OK: ${svc.title_en} → ${image.split('/').pop()}`);
      updated++;
    }
  }

  console.log(`\nDone! Updated: ${updated}, Failed: ${failed}, Not found: ${notFound}`);

  // Verify
  const { data: all } = await s
    .from('transport_services')
    .select('title_en, image')
    .eq('is_active', true)
    .order('title_en');

  console.log(`\nAll active services and their images:`);
  all?.forEach((d: any) => {
    const img = d.image?.startsWith('/images/') ? d.image.split('/').pop() : '(unsplash placeholder)';
    console.log(`  ${d.title_en} → ${img}`);
  });

  await s.auth.signOut();
  process.exit(0);
}

main();
