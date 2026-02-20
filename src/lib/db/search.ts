// ============================================================================
// Search Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Tour, Attraction, Destination, City } from '../types';

interface SearchResults {
  tours: Tour[];
  attractions: Attraction[];
  destinations: Destination[];
  cities: City[];
}

// Sanitize input for use inside PostgREST .or() filter strings.
// Commas, dots, parentheses, and double-quotes have special meaning in
// PostgREST filter syntax and must be stripped / escaped to prevent
// filter injection.
function sanitizeSearchInput(raw: string): string {
  // Remove characters that act as PostgREST operators / delimiters
  return raw.replace(/[,.()"'\\]/g, '');
}

// Search across all content types
export async function searchAll(query: string): Promise<SearchResults> {
  if (!query || query.trim().length < 2) {
    return { tours: [], attractions: [], destinations: [], cities: [] };
  }

  const sanitized = sanitizeSearchInput(query.trim());
  if (sanitized.length < 2) {
    return { tours: [], attractions: [], destinations: [], cities: [] };
  }

  const searchTerm = `%${sanitized.toLowerCase()}%`;

  // Search in parallel
  const [toursResult, attractionsResult, destinationsResult, citiesResult] = await Promise.all([
    supabase
      .from('tours')
      .select('*, city:cities(*)')
      .or(`title_en.ilike.${searchTerm},title_ar.ilike.${searchTerm},description_en.ilike.${searchTerm}`)
      .eq('active', true)
      .limit(5),

    supabase
      .from('attractions')
      .select('*, city:cities(*), category:categories(*)')
      .or(`name_en.ilike.${searchTerm},name_ar.ilike.${searchTerm},description_en.ilike.${searchTerm}`)
      .limit(5),

    supabase
      .from('destinations')
      .select('*')
      .or(`name_en.ilike.${searchTerm},name_ar.ilike.${searchTerm},description_en.ilike.${searchTerm}`)
      .limit(5),

    supabase
      .from('cities')
      .select('*')
      .or(`name_en.ilike.${searchTerm},name_ar.ilike.${searchTerm},description_en.ilike.${searchTerm}`)
      .limit(5),
  ]);

  return {
    tours: toursResult.data || [],
    attractions: attractionsResult.data || [],
    destinations: destinationsResult.data || [],
    cities: citiesResult.data || [],
  };
}
