// ============================================================================
// Cities Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { City } from '../types';

// GET all cities
export async function getCities(): Promise<City[]> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .order('name_en', { ascending: true });

  if (error) {
    console.error('[getCities]', error.message);
    return [];
  }
  return data || [];
}

// GET city by slug
export async function getCityBySlug(slug: string): Promise<City | null> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('[getCityBySlug]', error.message);
    return null;
  }
  return data;
}

// GET city by ID
export async function getCityById(id: string): Promise<City | null> {
  const { data, error } = await supabase
    .from('cities')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getCityById]', error.message);
    return null;
  }
  return data;
}

// CREATE city
export async function createCity(city: Omit<City, 'id' | 'created_at'>): Promise<City> {
  const { data, error } = await supabase
    .from('cities')
    .insert([city])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE city
export async function updateCity(id: string, city: Partial<City>): Promise<City> {
  const { data, error } = await supabase
    .from('cities')
    .update(city)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE city
export async function deleteCity(id: string): Promise<boolean> {
  const { error } = await supabase.from('cities').delete().eq('id', id);
  if (error) throw error;
  return true;
}
