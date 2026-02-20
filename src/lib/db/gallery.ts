// ============================================================================
// Gallery Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { GalleryItem } from '../types';

// GET all gallery items
export async function getGalleryItems(active?: boolean): Promise<GalleryItem[]> {
  let query = supabase
    .from('gallery_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (active !== undefined) {
    query = query.eq('active', active);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getGalleryItems]', error.message);
    return [];
  }
  return data || [];
}

// GET gallery item by ID
export async function getGalleryItemById(id: string): Promise<GalleryItem | null> {
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getGalleryItemById]', error.message);
    return null;
  }
  return data;
}

// CREATE gallery item
export async function createGalleryItem(item: Omit<GalleryItem, 'id' | 'created_at'>): Promise<GalleryItem> {
  const { data, error } = await supabase
    .from('gallery_items')
    .insert([item])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE gallery item
export async function updateGalleryItem(id: string, item: Partial<GalleryItem>): Promise<GalleryItem> {
  const { data, error } = await supabase
    .from('gallery_items')
    .update(item)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE gallery item
export async function deleteGalleryItem(id: string): Promise<boolean> {
  const { error } = await supabase.from('gallery_items').delete().eq('id', id);
  if (error) throw error;
  return true;
}
