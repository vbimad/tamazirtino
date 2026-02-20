// ============================================================================
// Attractions Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Attraction } from '../types';

interface AttractionsFilter {
  featured?: boolean;
  category_id?: string;
  city_id?: string;
  limit?: number;
}

// Simple cache for attractions
const attractionsCache: { data: Attraction[] | null; timestamp: number; key: string } = { data: null, timestamp: 0, key: '' };
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

// Clear cache (call after mutations)
export function clearAttractionsCache() {
  attractionsCache.data = null;
  attractionsCache.timestamp = 0;
  attractionsCache.key = '';
}

// GET all attractions with optional filters and pagination
export async function getAttractions(filters?: AttractionsFilter): Promise<Attraction[]> {
  const cacheKey = JSON.stringify(filters || {});

  // Return cached data if valid
  if (attractionsCache.data && attractionsCache.key === cacheKey && Date.now() - attractionsCache.timestamp < CACHE_TTL) {
    return attractionsCache.data;
  }

  let query = supabase
    .from('attractions')
    .select('*, category:categories(id, name_en, name_ar, slug)')
    .order('name_en', { ascending: true });

  if (filters?.featured !== undefined) {
    query = query.eq('featured', filters.featured);
  }
  if (filters?.category_id) {
    query = query.eq('category_id', filters.category_id);
  }
  if (filters?.city_id) {
    query = query.eq('city_id', filters.city_id);
  }
  if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getAttractions]', error.message);
    return [];
  }

  // Cache the result
  attractionsCache.data = data || [];
  attractionsCache.timestamp = Date.now();
  attractionsCache.key = cacheKey;

  return data || [];
}

// GET attraction by slug
export async function getAttractionBySlug(slug: string): Promise<Attraction | null> {
  const { data, error } = await supabase
    .from('attractions')
    .select('*, category:categories(*), city:cities(*)')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('[getAttractionBySlug]', error.message);
    return null;
  }
  return data;
}

// GET attraction by ID
export async function getAttractionById(id: string): Promise<Attraction | null> {
  const { data, error } = await supabase
    .from('attractions')
    .select('*, category:categories(*), city:cities(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getAttractionById]', error.message);
    return null;
  }
  return data;
}

// CREATE attraction
export async function createAttraction(attraction: Omit<Attraction, 'id' | 'created_at'>): Promise<Attraction> {
  const { data, error } = await supabase
    .from('attractions')
    .insert([attraction])
    .select()
    .single();

  if (error) throw error;
  clearAttractionsCache();
  return data;
}

// UPDATE attraction
export async function updateAttraction(id: string, attraction: Partial<Attraction>): Promise<Attraction> {
  const { data, error } = await supabase
    .from('attractions')
    .update(attraction)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  clearAttractionsCache();
  return data;
}

// DELETE attraction
export async function deleteAttraction(id: string): Promise<boolean> {
  const { error } = await supabase.from('attractions').delete().eq('id', id);
  if (error) throw error;
  clearAttractionsCache();
  return true;
}
