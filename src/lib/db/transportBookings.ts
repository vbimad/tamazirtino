// ============================================================================
// Transport Bookings Database Operations
// ============================================================================

import { supabase } from '../client';
import type { TransportBooking } from '../types';

// Generate a unique booking reference like "TB-XXXXXX"
function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = 'TB-';
  for (let i = 0; i < 6; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

interface TransportBookingsFilter {
  status?: string;
  customer_email?: string;
  transport_service_id?: string;
  limit?: number;
  from_date?: string;
  to_date?: string;
}

// GET all transport bookings
export async function getTransportBookings(filters?: TransportBookingsFilter): Promise<TransportBooking[]> {
  let query = supabase
    .from('transport_bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.customer_email) {
    query = query.eq('customer_email', filters.customer_email);
  }
  if (filters?.transport_service_id) {
    query = query.eq('transport_service_id', filters.transport_service_id);
  }
  if (filters?.from_date) {
    query = query.gte('pickup_date', filters.from_date);
  }
  if (filters?.to_date) {
    query = query.lte('pickup_date', filters.to_date);
  }
  if (filters?.limit != null && filters.limit > 0) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getTransportBookings]', error.message);
    return [];
  }
  return data || [];
}

// GET transport booking by ID
export async function getTransportBookingById(id: string): Promise<TransportBooking | null> {
  const { data, error } = await supabase
    .from('transport_bookings')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getTransportBookingById]', error.message);
    return null;
  }
  return data;
}

// GET transport booking by reference
export async function getTransportBookingByReference(reference: string): Promise<TransportBooking | null> {
  const { data, error } = await supabase
    .from('transport_bookings')
    .select('*')
    .eq('booking_reference', reference)
    .maybeSingle();

  if (error) {
    console.error('[getTransportBookingByReference]', error.message);
    return null;
  }
  return data;
}

// CREATE transport booking
export async function createTransportBooking(
  booking: Omit<TransportBooking, 'id' | 'booking_reference' | 'created_at' | 'updated_at'>
): Promise<TransportBooking> {
  const bookingWithRef = {
    ...booking,
    booking_reference: generateBookingReference(),
  };

  const { data, error } = await supabase
    .from('transport_bookings')
    .insert([bookingWithRef])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE transport booking
export async function updateTransportBooking(
  id: string,
  booking: Partial<TransportBooking>
): Promise<TransportBooking> {
  const { data, error } = await supabase
    .from('transport_bookings')
    .update({ ...booking, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE transport booking status
export async function updateTransportBookingStatus(
  id: string,
  status: TransportBooking['status']
): Promise<TransportBooking> {
  return updateTransportBooking(id, { status });
}

// DELETE transport booking
export async function deleteTransportBooking(id: string): Promise<boolean> {
  const { error } = await supabase.from('transport_bookings').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// GET transport bookings count by status
export async function getTransportBookingsCountByStatus(): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from('transport_bookings')
    .select('*');

  if (error) {
    console.error('[getTransportBookingsCountByStatus]', error.message);
    return {};
  }

  const counts: Record<string, number> = {};
  (data || []).forEach((b) => {
    counts[b.status] = (counts[b.status] || 0) + 1;
  });
  return counts;
}

// GET recent transport bookings
export async function getRecentTransportBookings(limit = 5): Promise<TransportBooking[]> {
  const { data, error } = await supabase
    .from('transport_bookings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[getRecentTransportBookings]', error.message);
    return [];
  }
  return data || [];
}

// GET user transport bookings by email
export async function getUserTransportBookings(email: string): Promise<TransportBooking[]> {
  const { data, error } = await supabase
    .from('transport_bookings')
    .select('*')
    .eq('customer_email', email)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getUserTransportBookings]', error.message);
    return [];
  }
  return data || [];
}

// GET upcoming transport bookings (for today and future)
export async function getUpcomingTransportBookings(): Promise<TransportBooking[]> {
  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('transport_bookings')
    .select('*')
    .gte('pickup_date', today)
    .in('status', ['pending', 'confirmed'])
    .order('pickup_date', { ascending: true })
    .order('pickup_time', { ascending: true });

  if (error) {
    console.error('[getUpcomingTransportBookings]', error.message);
    return [];
  }
  return data || [];
}
