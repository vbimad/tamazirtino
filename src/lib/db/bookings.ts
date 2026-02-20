// ============================================================================
// Bookings Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Booking, BookingStatus } from '../types';

interface BookingsFilter {
  status?: string;
  customer_email?: string;
  tour_id?: string;
  limit?: number;
  date_from?: string;
  date_to?: string;
}

// Simple cache for bookings
const bookingsCache: { data: Booking[] | null; timestamp: number; key: string } = { data: null, timestamp: 0, key: '' };
const CACHE_TTL = 1 * 60 * 1000; // 1 minute (bookings change frequently)

// Clear cache (call after mutations or auth changes)
export function clearBookingsCache() {
  bookingsCache.data = null;
  bookingsCache.timestamp = 0;
  bookingsCache.key = '';
}

// Auto-clear cache on auth sign-out
if (typeof window !== 'undefined') {
  window.addEventListener('tamazirtino:clear-cache', clearBookingsCache);
}

// GET all bookings
export async function getBookings(filters?: BookingsFilter): Promise<Booking[]> {
  const cacheKey = JSON.stringify(filters || {});

  // Return cached data if valid
  if (bookingsCache.data && bookingsCache.key === cacheKey && Date.now() - bookingsCache.timestamp < CACHE_TTL) {
    return bookingsCache.data;
  }

  let query = supabase
    .from('bookings')
    .select('*, tour:tours(id, title_en, title_ar, max_capacity)')
    .order('created_at', { ascending: false });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.customer_email) {
    query = query.eq('customer_email', filters.customer_email);
  }
  if (filters?.tour_id) {
    query = query.eq('tour_id', filters.tour_id);
  }
  if (filters?.date_from) {
    query = query.gte('date', filters.date_from);
  }
  if (filters?.date_to) {
    query = query.lte('date', filters.date_to);
  }
  if (filters?.limit != null && filters.limit > 0) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getBookings]', error.message);
    return [];
  }

  // Cache the result
  bookingsCache.data = data || [];
  bookingsCache.timestamp = Date.now();
  bookingsCache.key = cacheKey;

  return data || [];
}

// GET booking by ID
export async function getBookingById(id: string): Promise<Booking | null> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, tour:tours(id, title_en, title_ar, max_capacity)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getBookingById]', error.message);
    return null;
  }
  return data;
}

// CREATE booking
export async function createBooking(booking: Omit<Booking, 'id' | 'created_at'>): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert([booking])
    .select()
    .single();

  if (error) throw error;
  clearBookingsCache();
  return data;
}

// UPDATE booking
export async function updateBooking(id: string, booking: Partial<Booking>): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ ...booking, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  clearBookingsCache();
  return data;
}

// UPDATE booking status
export async function updateBookingStatus(id: string, status: BookingStatus, adminNotes?: string): Promise<Booking> {
  const updates: Partial<Booking> = { status };
  if (adminNotes !== undefined) {
    updates.admin_notes = adminNotes;
  }
  return updateBooking(id, updates);
}

// DELETE booking
export async function deleteBooking(id: string): Promise<boolean> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
  clearBookingsCache();
  return true;
}

// GET bookings count by status
export async function getBookingsCountByStatus(): Promise<Record<string, number>> {
  const statuses = ['pending', 'confirmed', 'cancelled', 'completed'];
  const counts: Record<string, number> = {};

  await Promise.all(
    statuses.map(async (status) => {
      const { count, error } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('status', status);
      if (!error) {
        counts[status] = count || 0;
      }
    })
  );

  return counts;
}

// GET recent bookings
export async function getRecentBookings(limit = 5): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, tour:tours(id, title_en, title_ar, max_capacity)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[getRecentBookings]', error.message);
    return [];
  }
  return data || [];
}

// GET user bookings by email
export async function getUserBookings(email: string): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, tour:tours(id, title_en, title_ar, max_capacity)')
    .eq('customer_email', email)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getUserBookings]', error.message);
    return [];
  }
  return data || [];
}
