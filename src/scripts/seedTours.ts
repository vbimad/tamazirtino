/* eslint-disable no-console -- CLI script: console output is the primary interface */
// ============================================================================
// Tamazirtino — Seed Tours Script
// Seeds the tours table with data from agadirTours
// Run with: npx tsx src/scripts/seedTours.ts
// ============================================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { agadirTours } from '../data/agadirTours';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// ---------------------------------------------------------------------------
// Environment Setup (Node.js compatible)
// ---------------------------------------------------------------------------

/**
 * Simple .env file parser
 * Loads environment variables from .env file in project root
 */
function loadEnvFile(): void {
  const envPath = resolve(process.cwd(), '.env');

  if (!existsSync(envPath)) {
    console.log('No .env file found, using existing environment variables.');
    return;
  }

  try {
    const envContent = readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n');

    for (const line of lines) {
      const trimmedLine = line.trim();

      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        continue;
      }

      const equalIndex = trimmedLine.indexOf('=');
      if (equalIndex === -1) {
        continue;
      }

      const key = trimmedLine.slice(0, equalIndex).trim();
      let value = trimmedLine.slice(equalIndex + 1).trim();

      // Remove surrounding quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      // Only set if not already defined
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }

    console.log('Loaded environment variables from .env file.');
  } catch (err) {
    console.warn('Warning: Could not read .env file:', err);
  }
}

// Load .env file
loadEnvFile();

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables.');
  console.error('Please set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or VITE_SUPABASE_ANON_KEY)');
  process.exit(1);
}

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseServiceKey);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TourData {
  slug: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Main Seed Function
// ---------------------------------------------------------------------------

async function seedTours(): Promise<void> {
  console.log('========================================');
  console.log('Starting Tours Seeding Process');
  console.log('========================================\n');

  const tours = agadirTours as unknown as TourData[];

  if (!tours || tours.length === 0) {
    console.log('No tours found in agadirTours data.');
    return;
  }

  console.log(`Found ${tours.length} tours to process.\n`);

  let inserted = 0;
  let skipped = 0;
  let errors = 0;

  for (const tour of tours) {
    const slug = tour.slug;

    if (!slug) {
      console.error(`[ERROR] Tour is missing slug field:`, tour);
      errors++;
      continue;
    }

    try {
      // Check if tour with same slug already exists
      const { data: existingTour, error: checkError } = await supabase
        .from('tours')
        .select('id, slug')
        .eq('slug', slug)
        .maybeSingle();

      if (checkError) {
        console.error(`[ERROR] Failed to check existing tour "${slug}":`, checkError.message);
        errors++;
        continue;
      }

      if (existingTour) {
        console.log(`[SKIP] Tour "${slug}" already exists (id: ${existingTour.id})`);
        skipped++;
        continue;
      }

      // Insert new tour
      const { data: insertedTour, error: insertError } = await supabase
        .from('tours')
        .insert(tour)
        .select('id, slug')
        .single();

      if (insertError) {
        console.error(`[ERROR] Failed to insert tour "${slug}":`, insertError.message);
        errors++;
        continue;
      }

      console.log(`[SUCCESS] Inserted tour "${slug}" (id: ${insertedTour.id})`);
      inserted++;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error(`[ERROR] Unexpected error processing tour "${slug}":`, errorMessage);
      errors++;
    }
  }

  // Summary
  console.log('\n========================================');
  console.log('Seeding Complete');
  console.log('========================================');
  console.log(`Total tours processed: ${tours.length}`);
  console.log(`  - Inserted: ${inserted}`);
  console.log(`  - Skipped (already exists): ${skipped}`);
  console.log(`  - Errors: ${errors}`);
  console.log('========================================\n');

  if (errors > 0) {
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// Execute
// ---------------------------------------------------------------------------

seedTours()
  .then(() => {
    console.log('Script finished successfully.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Script failed with error:', err);
    process.exit(1);
  });
