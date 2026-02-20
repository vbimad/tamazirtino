// ============================================================================
// Partners Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Partner } from '../types';

// GET all partners
export async function getPartners(active?: boolean): Promise<Partner[]> {
  let query = supabase
    .from('partners')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (active !== undefined) {
    query = query.eq('active', active);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getPartners]', error.message);
    return [];
  }
  return data || [];
}

// CREATE partner
export async function createPartner(partner: Omit<Partner, 'id' | 'created_at'>): Promise<Partner> {
  const { data, error } = await supabase
    .from('partners')
    .insert([partner])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE partner
export async function updatePartner(id: string, partner: Partial<Partner>): Promise<Partner> {
  const { data, error } = await supabase
    .from('partners')
    .update(partner)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE partner
export async function deletePartner(id: string): Promise<boolean> {
  const { error } = await supabase.from('partners').delete().eq('id', id);
  if (error) throw error;
  return true;
}
