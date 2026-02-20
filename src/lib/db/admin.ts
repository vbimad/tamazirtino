// ============================================================================
// Admin-specific Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';

// Booking statistics for dashboard
interface BookingStats {
  total: number;
  confirmed: number;
  pending: number;
  cancelled: number;
  revenue: number;
  todayBookings: number;
  weekBookings: number;
  monthBookings: number;
}

// GET booking stats for dashboard
// Uses targeted queries instead of fetching all booking rows
export async function getBookingStats(): Promise<BookingStats> {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).toISOString();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30).toISOString();

  // Run all count queries in parallel
  const [totalRes, confirmedRes, pendingRes, cancelledRes, revenueRes, todayRes, weekRes, monthRes] =
    await Promise.all([
      // Total count
      supabase.from('bookings').select('*', { count: 'exact', head: true }),
      // Confirmed count
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'confirmed'),
      // Pending count
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      // Cancelled count
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'cancelled'),
      // Revenue: fetch only total_price from confirmed bookings
      supabase.from('bookings').select('total_price').eq('status', 'confirmed'),
      // Today's bookings count
      supabase.from('bookings').select('*', { count: 'exact', head: true }).gte('created_at', todayStart),
      // This week's bookings count
      supabase.from('bookings').select('*', { count: 'exact', head: true }).gte('created_at', weekStart),
      // This month's bookings count
      supabase.from('bookings').select('*', { count: 'exact', head: true }).gte('created_at', monthStart),
    ]);

  // Log any errors but don't fail entirely
  const queries = { totalRes, confirmedRes, pendingRes, cancelledRes, revenueRes, todayRes, weekRes, monthRes };
  for (const [name, res] of Object.entries(queries)) {
    if (res.error) {
      console.error(`[getBookingStats] ${name}:`, res.error.message);
    }
  }

  // Sum revenue client-side (only total_price column fetched, not all columns)
  const revenue = (revenueRes.data || []).reduce((sum, b) => sum + (b.total_price || 0), 0);

  return {
    total: totalRes.count ?? 0,
    confirmed: confirmedRes.count ?? 0,
    pending: pendingRes.count ?? 0,
    cancelled: cancelledRes.count ?? 0,
    revenue,
    todayBookings: todayRes.count ?? 0,
    weekBookings: weekRes.count ?? 0,
    monthBookings: monthRes.count ?? 0,
  };
}

// GET analytics data
export async function getAnalyticsData(days = 30): Promise<{ date: string; bookings: number; revenue: number }[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('bookings')
    .select('created_at, status, total_price')
    .gte('created_at', startDate.toISOString());

  if (error) {
    console.error('[getAnalyticsData]', error.message);
    return [];
  }

  // Group by date
  const byDate: Record<string, { bookings: number; revenue: number }> = {};

  (data || []).forEach((b) => {
    const date = b.created_at.split('T')[0];
    if (!byDate[date]) {
      byDate[date] = { bookings: 0, revenue: 0 };
    }
    byDate[date].bookings++;
    if (b.status === 'confirmed') {
      byDate[date].revenue += b.total_price || 0;
    }
  });

  // Convert to array sorted by date
  return Object.entries(byDate)
    .map(([date, stats]) => ({ date, ...stats }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// GET popular tours
export async function getPopularTours(limit = 5): Promise<{ tour_id: string; count: number }[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('tour_id')
    .eq('status', 'confirmed');

  if (error) {
    console.error('[getPopularTours]', error.message);
    return [];
  }

  // Count bookings per tour
  const counts: Record<string, number> = {};
  (data || []).forEach((b) => {
    counts[b.tour_id] = (counts[b.tour_id] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([tour_id, count]) => ({ tour_id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
