// ============================================================================
// Group Bookings Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { GroupBooking } from '../types';

// GET all group bookings
export async function getGroupBookings(): Promise<GroupBooking[]> {
  const { data, error } = await supabase
    .from('group_bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getGroupBookings]', error.message);
    return [];
  }
  return data || [];
}

// GET group booking by ID
export async function getGroupBookingById(id: string): Promise<GroupBooking | null> {
  const { data, error } = await supabase
    .from('group_bookings')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getGroupBookingById]', error.message);
    return null;
  }
  return data;
}

// CREATE group booking
export async function createGroupBooking(booking: Omit<GroupBooking, 'id' | 'created_at'>): Promise<GroupBooking> {
  const { data, error } = await supabase
    .from('group_bookings')
    .insert([booking])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE group booking status
export async function updateGroupBookingStatus(id: string, status: string): Promise<GroupBooking> {
  const { data, error } = await supabase
    .from('group_bookings')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE group booking
export async function deleteGroupBooking(id: string): Promise<boolean> {
  const { error } = await supabase.from('group_bookings').delete().eq('id', id);
  if (error) throw error;
  return true;
}
