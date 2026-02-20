// ============================================================================
// Discover Items Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { DiscoverItem, PopularPlace, DiscoverSectionType } from '../types';

// ==================== DISCOVER ITEMS ====================

// GET all discover items with optional filters
export async function getDiscoverItems(options?: {
  active?: boolean;
  sectionType?: DiscoverSectionType;
}): Promise<DiscoverItem[]> {
  let query = supabase
    .from('discover_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (options?.active !== undefined) {
    query = query.eq('active', options.active);
  }

  if (options?.sectionType) {
    query = query.eq('section_type', options.sectionType);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getDiscoverItems]', error.message);
    return [];
  }
  return data || [];
}

// GET discover items by section type
export async function getDiscoverItemsBySection(
  sectionType: DiscoverSectionType,
  activeOnly: boolean = true
): Promise<DiscoverItem[]> {
  let query = supabase
    .from('discover_items')
    .select('*')
    .eq('section_type', sectionType)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (activeOnly) {
    query = query.eq('active', true);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getDiscoverItemsBySection]', error.message);
    return [];
  }
  return data || [];
}

// CREATE discover item
export async function createDiscoverItem(item: Omit<DiscoverItem, 'id' | 'created_at'>): Promise<DiscoverItem> {
  const { data, error } = await supabase
    .from('discover_items')
    .insert([item])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE discover item
export async function updateDiscoverItem(id: string, item: Partial<DiscoverItem>): Promise<DiscoverItem> {
  const { data, error } = await supabase
    .from('discover_items')
    .update(item)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE discover item
export async function deleteDiscoverItem(id: string): Promise<boolean> {
  const { error } = await supabase.from('discover_items').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// ==================== POPULAR PLACES ====================

// GET all popular places
export async function getPopularPlaces(active?: boolean): Promise<PopularPlace[]> {
  let query = supabase
    .from('popular_places')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (active !== undefined) {
    query = query.eq('active', active);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getPopularPlaces]', error.message);
    return [];
  }
  return data || [];
}

// CREATE popular place
export async function createPopularPlace(place: Omit<PopularPlace, 'id' | 'created_at'>): Promise<PopularPlace> {
  const { data, error } = await supabase
    .from('popular_places')
    .insert([place])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE popular place
export async function updatePopularPlace(id: string, place: Partial<PopularPlace>): Promise<PopularPlace> {
  const { data, error } = await supabase
    .from('popular_places')
    .update(place)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE popular place
export async function deletePopularPlace(id: string): Promise<boolean> {
  const { error } = await supabase.from('popular_places').delete().eq('id', id);
  if (error) throw error;
  return true;
}
