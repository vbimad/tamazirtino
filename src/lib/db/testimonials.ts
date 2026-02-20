// ============================================================================
// Testimonials Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Testimonial } from '../types';

// GET all testimonials
export async function getTestimonials(approved?: boolean): Promise<Testimonial[]> {
  let query = supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  if (approved !== undefined) {
    query = query.eq('approved', approved);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getTestimonials]', error.message);
    return [];
  }
  return data || [];
}

// GET featured testimonials
export async function getFeaturedTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('approved', true)
    .eq('featured', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getFeaturedTestimonials]', error.message);
    return [];
  }
  return data || [];
}

// CREATE testimonial
export async function createTestimonial(testimonial: Omit<Testimonial, 'id' | 'created_at'>): Promise<Testimonial> {
  const { data, error } = await supabase
    .from('testimonials')
    .insert([testimonial])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE testimonial
export async function updateTestimonial(id: string, testimonial: Partial<Testimonial>): Promise<Testimonial> {
  const { data, error } = await supabase
    .from('testimonials')
    .update(testimonial)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE testimonial
export async function deleteTestimonial(id: string): Promise<boolean> {
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) throw error;
  return true;
}
