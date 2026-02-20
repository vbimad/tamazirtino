// ============================================================================
// Tours Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Tour } from '../types';

interface ToursFilter {
  city_id?: string;
  featured?: boolean;
  active?: boolean;
  limit?: number;
}

// Simple cache for tours
const toursCache: { data: Tour[] | null; timestamp: number; key: string } = { data: null, timestamp: 0, key: '' };
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

// Clear cache (call after mutations or auth changes)
export function clearToursCache() {
  toursCache.data = null;
  toursCache.timestamp = 0;
  toursCache.key = '';
}

// Auto-clear cache on auth failure
if (typeof window !== 'undefined') {
  window.addEventListener('tamazirtino:clear-cache', clearToursCache);
}

// GET all tours with optional filters and pagination
export async function getTours(filters?: ToursFilter): Promise<Tour[]> {
  const cacheKey = JSON.stringify(filters || {});

  // Return cached data if valid
  if (toursCache.data && toursCache.key === cacheKey && Date.now() - toursCache.timestamp < CACHE_TTL) {
    return toursCache.data;
  }

  let query = supabase
    .from('tours')
    .select('*, city:cities(id, name_en, name_ar, slug, image)')
    .order('created_at', { ascending: false });

  if (filters?.city_id) {
    query = query.eq('city_id', filters.city_id);
  }
  if (filters?.featured !== undefined) {
    query = query.eq('featured', filters.featured);
  }
  if (filters?.active !== undefined) {
    query = query.eq('active', filters.active);
  }
  if (filters?.limit) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getTours] Error:', error.message);
    return [];
  }

  // Cache the result
  toursCache.data = data || [];
  toursCache.timestamp = Date.now();
  toursCache.key = cacheKey;

  return data || [];
}

// GET tour by slug
export async function getTourBySlug(slug: string): Promise<Tour | null> {
  const { data, error } = await supabase
    .from('tours')
    .select('*, city:cities(*)')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('[getTourBySlug]', error.message);
    return null;
  }
  return data;
}

// GET tour by ID
export async function getTourById(id: string): Promise<Tour | null> {
  const { data, error } = await supabase
    .from('tours')
    .select('*, city:cities(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getTourById]', error.message);
    return null;
  }
  return data;
}

// CREATE tour
export async function createTour(tour: Omit<Tour, 'id' | 'created_at'>): Promise<Tour> {
  const { data, error } = await supabase
    .from('tours')
    .insert([tour])
    .select()
    .single();

  if (error) throw error;
  clearToursCache();
  return data;
}

// UPDATE tour
export async function updateTour(id: string, tour: Partial<Tour>): Promise<Tour> {
  const { data, error } = await supabase
    .from('tours')
    .update({ ...tour, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  clearToursCache();
  return data;
}

// DELETE tour
export async function deleteTour(id: string): Promise<boolean> {
  const { error } = await supabase.from('tours').delete().eq('id', id);
  if (error) throw error;
  clearToursCache();
  return true;
}

// GET tour availability for an entire month
// Returns Record<string, number> mapping date strings (YYYY-MM-DD) to spots remaining
export async function getTourAvailability(tourId: string, month: number, year: number): Promise<Record<string, number>> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const { data, error } = await supabase
    .from('tour_availability')
    .select('*')
    .eq('tour_id', tourId)
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) {
    console.error('[getTourAvailability]', error.message);
    return {};
  }

  if (!data || data.length === 0) {
    return {};
  }

  const result: Record<string, number> = {};
  for (const row of data) {
    result[row.date] = row.available === false ? 0 : (row.spots_remaining ?? 0);
  }
  return result;
}

// GET tours with error info (for admin). Uses order_index if column exists, else created_at.
export async function getToursWithError(): Promise<{ data: Tour[]; error: string | null }> {
  const { data, error } = await supabase
    .from('tours')
    .select('*, city:cities(*)')
    .order('order_index', { ascending: true, nullsFirst: true })
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }
  return { data: data || [], error: null };
}

// Update tours order (for drag-drop reordering)
export async function updateToursOrder(updates: { id: string; order_index: number }[]): Promise<boolean> {
  const results = await Promise.all(
    updates.map(update =>
      supabase
        .from('tours')
        .update({ order_index: update.order_index })
        .eq('id', update.id)
    )
  );
  const error = results.find(r => r.error)?.error;
  if (error) throw error;
  clearToursCache();
  return true;
}
