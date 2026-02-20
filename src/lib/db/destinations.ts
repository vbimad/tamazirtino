// ============================================================================
// Destinations Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Destination } from '../types';

// Simple cache for destinations
let destinationsCache: { data: Destination[] | null; timestamp: number; key: string } = { data: null, timestamp: 0, key: '' };
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes (destinations change less frequently)

// Clear cache (useful for admin operations or auth changes)
export function clearDestinationsCache() {
  destinationsCache = { data: null, timestamp: 0, key: '' };
}

// Auto-clear cache on auth sign-out
if (typeof window !== 'undefined') {
  window.addEventListener('tamazirtino:clear-cache', clearDestinationsCache);
}

interface DestinationsFilter {
  featured?: boolean;
  limit?: number;
}

// GET all destinations with optional filters and pagination
export async function getDestinations(filters?: DestinationsFilter | boolean): Promise<Destination[]> {
  // Handle legacy boolean parameter
  const normalizedFilters: DestinationsFilter = typeof filters === 'boolean'
    ? { featured: filters }
    : (filters || {});

  const cacheKey = JSON.stringify(normalizedFilters);

  // Return cached data if valid
  if (destinationsCache.data && destinationsCache.key === cacheKey && Date.now() - destinationsCache.timestamp < CACHE_TTL) {
    return destinationsCache.data;
  }

  let query = supabase
    .from('destinations')
    .select('*')
    .order('name_en', { ascending: true });

  if (normalizedFilters.featured !== undefined) {
    query = query.eq('featured', normalizedFilters.featured);
  }
  if (normalizedFilters.limit) {
    query = query.limit(normalizedFilters.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getDestinations] Error:', error.message);
    return [];
  }

  // Cache the result
  destinationsCache.data = data || [];
  destinationsCache.timestamp = Date.now();
  destinationsCache.key = cacheKey;

  return data || [];
}

// GET destination by slug
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('[getDestinationBySlug]', error.message);
    return null;
  }
  return data;
}

// GET destination by ID
export async function getDestinationById(id: string): Promise<Destination | null> {
  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getDestinationById]', error.message);
    return null;
  }
  return data;
}

// CREATE destination
export async function createDestination(destination: Omit<Destination, 'id' | 'created_at'>): Promise<Destination> {
  const { data, error } = await supabase
    .from('destinations')
    .insert([destination])
    .select()
    .single();

  if (error) throw error;
  clearDestinationsCache();
  return data;
}

// UPDATE destination
export async function updateDestination(id: string, destination: Partial<Destination>): Promise<Destination> {
  const { data, error } = await supabase
    .from('destinations')
    .update(destination)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  clearDestinationsCache();
  return data;
}

// DELETE destination
export async function deleteDestination(id: string): Promise<boolean> {
  const { error } = await supabase.from('destinations').delete().eq('id', id);
  if (error) throw error;
  clearDestinationsCache();
  return true;
}
