import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { TrendingUp, DollarSign, BarChart3, Calendar } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { getBookings, getTours } from '../../../lib/supabase';
import type { Booking, Tour } from '../../../types';
import { Skeleton } from '../../../components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../../components/ui/select';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const COLORS = ['#FF5533', '#10B981', '#6366F1', '#F59E0B', '#8B5CF6', '#FF8C64'];
const PRIMARY = '#FF5533';

type DateRange = 'this_month' | 'last_3_months' | 'last_6_months' | 'last_year' | 'all_time';

function getDateCutoff(range: DateRange): Date | null {
  const now = new Date();
  switch (range) {
    case 'this_month':
      return new Date(now.getFullYear(), now.getMonth(), 1);
    case 'last_3_months': {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 3);
      return d;
    }
    case 'last_6_months': {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 6);
      return d;
    }
    case 'last_year': {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 1);
      return d;
    }
    case 'all_time':
      return null;
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AnalyticsTab() {
  const { t, currency, formatPrice } = useSettings();
  const mountedRef = useRef(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>('last_6_months');

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    try {
      setLoading(true);
      setError(null);
      const [bookingsData, toursData] = await Promise.all([getBookings(), getTours()]);
      if (!mountedRef.current) return;
      setBookings(bookingsData);
      setTours(toursData);
    } catch (err: unknown) {
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
      if (!mountedRef.current) return;
      setError(e?.message || 'Failed to load analytics data');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------- filtered bookings ----------

  const filteredBookings = useMemo(() => {
    const cutoff = getDateCutoff(dateRange);
    if (!cutoff) return bookings;
    return bookings.filter((b) => new Date(b.created_at ?? '') >= cutoff);
  }, [bookings, dateRange]);

  // ---------- summary stats ----------

  const stats = useMemo(() => {
    const totalRevenue = filteredBookings
      .filter((b) => b.payment_status === 'paid')
      .reduce((sum, b) => sum + (b.total_price || 0), 0);

    const avgValue =
      filteredBookings.length > 0
        ? filteredBookings.reduce((sum, b) => sum + (b.total_price || 0), 0) / filteredBookings.length
        : 0;

    // Most popular tour
    const tourCounts: Record<string, number> = {};
    filteredBookings.forEach((b) => {
      tourCounts[b.tour_id] = (tourCounts[b.tour_id] || 0) + 1;
    });
    const topTourId = Object.entries(tourCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topTour = tours.find((t) => t.id === topTourId);

    const confirmed = filteredBookings.filter((b) => b.status === 'confirmed' || b.status === 'completed').length;
    const conversionRate =
      filteredBookings.length > 0 ? ((confirmed / filteredBookings.length) * 100).toFixed(1) : '0';

    return { totalRevenue, avgValue, topTour, conversionRate, totalBookings: filteredBookings.length };
  }, [filteredBookings, tours]);

  // ---------- monthly revenue (line chart) ----------

  const monthlyRevenue = useMemo(() => {
    const map: Record<string, number> = {};
    filteredBookings
      .filter((b) => b.payment_status === 'paid')
      .forEach((b) => {
        const d = new Date(b.created_at ?? '');
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        map[key] = (map[key] || 0) + (b.total_price || 0);
      });

    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, revenue]) => ({
        month,
        revenue: Math.round(revenue),
      }));
  }, [filteredBookings]);

  // ---------- daily bookings (bar chart) ----------

  const dailyBookings = useMemo(() => {
    const map: Record<string, number> = {};
    const now = new Date();
    // Initialize last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      map[key] = 0;
    }
    filteredBookings.forEach((b) => {
      const key = new Date(b.created_at ?? '').toISOString().split('T')[0];
      if (map[key] !== undefined) {
        map[key]++;
      }
    });

    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date: date.slice(5), // MM-DD
        count,
      }));
  }, [filteredBookings]);

  // ---------- top tours (pie chart) ----------

  const topTours = useMemo(() => {
    const tourCounts: Record<string, number> = {};
    filteredBookings.forEach((b) => {
      tourCounts[b.tour_id] = (tourCounts[b.tour_id] || 0) + 1;
    });

    return Object.entries(tourCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tourId, count]) => {
        const tour = tours.find((t) => t.id === tourId);
        return {
          name: tour?.title_en?.substring(0, 20) || 'Unknown',
          value: count,
        };
      });
  }, [filteredBookings, tours]);

  // ---------- status distribution (pie chart) ----------

  const statusDistribution = useMemo(() => {
    const map: Record<string, number> = { pending: 0, confirmed: 0, cancelled: 0, completed: 0 };
    filteredBookings.forEach((b) => {
      map[b.status] = (map[b.status] || 0) + 1;
    });
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  }, [filteredBookings]);

  // ---------- render ----------

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' }}
          className="gap-4 md:!grid-cols-none"
        >
          {/* Use inline grid for skeleton cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }} className="gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-lg" />
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }} className="gap-6">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#111827' }}>
            {t('Analytics', 'التحليلات', 'Analytique')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            {t('Overview of bookings and revenue', 'نظرة عامة على الحجوزات والإيرادات', 'Aperçu des réservations et des revenus')}
          </p>
        </div>
        <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="this_month">{t('This Month', 'هذا الشهر', 'Ce mois-ci')}</SelectItem>
            <SelectItem value="last_3_months">{t('Last 3 Months', 'آخر 3 أشهر', '3 derniers mois')}</SelectItem>
            <SelectItem value="last_6_months">{t('Last 6 Months', 'آخر 6 أشهر', '6 derniers mois')}</SelectItem>
            <SelectItem value="last_year">{t('Last Year', 'السنة الماضية', "L'année dernière")}</SelectItem>
            <SelectItem value="all_time">{t('All Time', 'كل الوقت', 'Depuis toujours')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Error */}
      {error && (
        <div
          className="px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C' }}
        >
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">
            {t('Dismiss', 'إغلاق', 'Fermer')}
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' }}
        className="gap-4"
      >
        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}
          className="gap-4"
        >
          {/* Total Revenue */}
          <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium" style={{ color: '#6B7280' }}>
                {t('Total Revenue', 'إجمالي الإيرادات', 'Revenu total')}
              </p>
              <DollarSign className="h-5 w-5" style={{ color: '#FF5533' }} />
            </div>
            <p className="text-2xl font-bold mt-2" style={{ color: '#111827' }}>
              {formatPrice(stats.totalRevenue)}
            </p>
            <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
              {stats.totalBookings} {t('bookings', 'حجوزات', 'réservations')}
            </p>
          </div>

          {/* Avg Booking Value */}
          <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium" style={{ color: '#6B7280' }}>
                {t('Avg Booking Value', 'متوسط قيمة الحجز', 'Valeur moy. réservation')}
              </p>
              <TrendingUp className="h-5 w-5" style={{ color: '#6366F1' }} />
            </div>
            <p className="text-2xl font-bold mt-2" style={{ color: '#111827' }}>
              {formatPrice(Math.round(stats.avgValue))}
            </p>
            <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
              {t('Per booking', 'لكل حجز', 'Par réservation')}
            </p>
          </div>

          {/* Most Popular Tour */}
          <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium" style={{ color: '#6B7280' }}>
                {t('Most Popular Tour', 'الجولة الأكثر شعبية', 'Circuit le plus populaire')}
              </p>
              <BarChart3 className="h-5 w-5" style={{ color: '#10B981' }} />
            </div>
            <p className="text-lg font-bold mt-2 truncate" style={{ color: '#111827' }}>
              {stats.topTour?.title_en || 'N/A'}
            </p>
            <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
              {t('By booking count', 'حسب عدد الحجوزات', 'Par nombre de réservations')}
            </p>
          </div>

          {/* Conversion Rate */}
          <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium" style={{ color: '#6B7280' }}>
                {t('Conversion Rate', 'معدل التحويل', 'Taux de conversion')}
              </p>
              <Calendar className="h-5 w-5" style={{ color: '#F59E0B' }} />
            </div>
            <p className="text-2xl font-bold mt-2" style={{ color: '#111827' }}>
              {stats.conversionRate}%
            </p>
            <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
              {t('Confirmed / Total', 'مؤكد / الإجمالي', 'Confirmé / Total')}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
        className="gap-6"
      >
        {/* Monthly Revenue */}
        <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#111827' }}>
            {t('Monthly Revenue', 'الإيرادات الشهرية', 'Revenus mensuels')}
          </h3>
          {monthlyRevenue.length === 0 ? (
            <p className="text-sm text-center py-16" style={{ color: '#9CA3AF' }}>
              {t('No revenue data', 'لا توجد بيانات إيرادات', 'Aucune donnée de revenus')}
            </p>
          ) : (
            <div dir="ltr">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => [formatPrice(value), t('Revenue', 'الإيرادات', 'Revenus')]} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke={PRIMARY}
                    strokeWidth={2}
                    dot={{ fill: PRIMARY, r: 4 }}
                    name={t(`Revenue (${currency})`, `الإيرادات (${currency})`, `Revenus (${currency})`)}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Daily Bookings */}
        <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#111827' }}>
            {t('Daily Bookings (Last 30 Days)', 'الحجوزات اليومية (آخر 30 يوم)', 'Réservations quotidiennes (30 derniers jours)')}
          </h3>
          <div dir="ltr">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyBookings}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill={PRIMARY} name={t('Bookings', 'الحجوزات', 'Réservations')} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
        className="gap-6"
      >
        {/* Top Tours */}
        <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#111827' }}>
            {t('Top Tours by Bookings', 'أفضل الجولات حسب الحجوزات', 'Meilleurs circuits par réservations')}
          </h3>
          {topTours.length === 0 ? (
            <p className="text-sm text-center py-16" style={{ color: '#9CA3AF' }}>
              {t('No booking data', 'لا توجد بيانات حجوزات', 'Aucune donnée de réservation')}
            </p>
          ) : (
            <div dir="ltr">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={topTours}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {topTours.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div className="rounded-lg p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#111827' }}>
            {t('Bookings by Status', 'الحجوزات حسب الحالة', 'Réservations par statut')}
          </h3>
          {statusDistribution.length === 0 ? (
            <p className="text-sm text-center py-16" style={{ color: '#9CA3AF' }}>
              {t('No booking data', 'لا توجد بيانات حجوزات', 'Aucune donnée de réservation')}
            </p>
          ) : (
            <div dir="ltr">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {statusDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
