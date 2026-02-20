// ============================================================================
// Categories Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Category } from '../types';

// GET all categories
export async function getCategories(featured?: boolean): Promise<Category[]> {
  let query = supabase
    .from('categories')
    .select('*')
    .order('name_en', { ascending: true });

  if (featured !== undefined) {
    query = query.eq('featured', featured);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getCategories]', error.message);
    return [];
  }
  return data || [];
}

// GET category by slug
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('[getCategoryBySlug]', error.message);
    return null;
  }
  return data;
}

// GET category by ID
export async function getCategoryById(id: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getCategoryById]', error.message);
    return null;
  }
  return data;
}

// CREATE category
export async function createCategory(category: Omit<Category, 'id' | 'created_at'>): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert([category])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE category
export async function updateCategory(id: string, category: Partial<Category>): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(category)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE category
export async function deleteCategory(id: string): Promise<boolean> {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
  return true;
}
