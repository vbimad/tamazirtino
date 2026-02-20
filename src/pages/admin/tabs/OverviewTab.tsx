// ============================================================================
// Tamazirtino — Admin Dashboard Overview Tab
// Premium SaaS-style dashboard with Recharts, KPI cards, and analytics
// ============================================================================

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  CalendarCheck,
  DollarSign,
  MapPin,
  Clock,
  TrendingUp,
  ArrowUpRight,
  CalendarDays,
  BarChart3,
  Ticket,
  Plus,
  Eye,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  getBookingStats,
  getBookings,
  getTours,
} from '../../../lib/supabase';
import type { Booking, Tour } from '../../../types';
import { useSettings } from '../../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface OverviewTabProps {
  onNavigate?: (tab: string) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getWeekStart(d: Date): Date {
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const start = new Date(d);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  return start;
}

function getLast7Days(): { label: string; dateStr: string }[] {
  const days: { label: string; dateStr: string }[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateStr: toDateString(d),
    });
  }
  return days;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

// ---------------------------------------------------------------------------
// Custom Recharts Tooltip
// ---------------------------------------------------------------------------

interface AreaTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  formatPrice?: (v: number) => string;
}

function CustomAreaTooltip({ active, payload, label, formatPrice }: AreaTooltipProps) {
  if (!active || !payload?.length) return null;
  const format = formatPrice || ((v: number) => `${v.toLocaleString()} MAD`);
  return (
    <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-sm">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="font-bold text-base">{format(payload[0].value)}</p>
    </div>
  );
}

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
}

function CustomPieTooltip({ active, payload }: PieTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-sm">
      <p className="font-semibold">{payload[0].name}</p>
      <p className="text-slate-300">{payload[0].value} bookings</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skeleton Loader
// ---------------------------------------------------------------------------

function OverviewSkeleton() {
  return (
    <div className="space-y-8">
      {/* Welcome Banner Skeleton */}
      <div className="bg-slate-200 rounded-2xl h-36 animate-pulse" />

      {/* KPI Row Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-slate-200 rounded-full" />
              <div className="w-16 h-5 bg-slate-200 rounded-full" />
            </div>
            <div className="h-9 bg-slate-200 rounded w-24 mb-2" />
            <div className="h-4 bg-slate-200 rounded w-32 mb-4" />
            <div className="h-1.5 bg-slate-200 rounded-full w-full" />
          </div>
        ))}
      </div>

      {/* Charts Row Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm animate-pulse">
          <div className="h-5 bg-slate-200 rounded w-48 mb-2" />
          <div className="h-4 bg-slate-200 rounded w-32 mb-6" />
          <div className="h-64 bg-slate-100 rounded-xl" />
        </div>
        <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm animate-pulse">
          <div className="h-5 bg-slate-200 rounded w-40 mb-6" />
          <div className="h-52 bg-slate-100 rounded-full mx-auto w-52" />
        </div>
      </div>

      {/* Quick Actions Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm animate-pulse">
            <div className="w-10 h-10 bg-slate-200 rounded-xl mb-3" />
            <div className="h-4 bg-slate-200 rounded w-24" />
          </div>
        ))}
      </div>

      {/* Bottom Row Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm animate-pulse">
          <div className="h-5 bg-slate-200 rounded w-40 mb-6" />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-3">
              <div className="w-10 h-10 bg-slate-200 rounded-full" />
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-32 mb-1" />
                <div className="h-3 bg-slate-200 rounded w-24" />
              </div>
              <div className="h-4 bg-slate-200 rounded w-16" />
              <div className="h-6 bg-slate-200 rounded-full w-20" />
            </div>
          ))}
        </div>
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm animate-pulse">
          <div className="h-5 bg-slate-200 rounded w-32 mb-6" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <div className="w-7 h-7 bg-slate-200 rounded-full" />
              <div className="flex-1 h-4 bg-slate-200 rounded" />
              <div className="w-10 h-4 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Today Summary Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border-s-4 border-slate-200 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-24 mb-2" />
            <div className="h-7 bg-slate-200 rounded w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function OverviewTab({ onNavigate }: OverviewTabProps) {
  const { language, t, dir, currency, formatPrice } = useSettings();
  const mountedRef = useRef(true);

  // ---- State ---------------------------------------------------------------
  const [stats, setStats] = useState<{
    total: number;
    pending: number;
    confirmed: number;
    cancelled?: number;
    revenue: number;
    todayBookings?: number;
    weekBookings?: number;
    monthBookings?: number;
  } | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ---- Data fetch (Simple pattern like Camel project) ----------------------
  useEffect(() => {
    async function load() {
      try {
        const [statsData, bookingsData, toursData] = await Promise.all([
          getBookingStats(),
          getBookings({ limit: 200 }),
          getTours(),
        ]);

        if (!mountedRef.current) return;

        setStats(statsData);
        setBookings(bookingsData);
        setTours(toursData);
      } catch (err: unknown) {
        if (!mountedRef.current) return;
        console.error('[OverviewTab] Error:', err instanceof Error ? err.message : String(err));
        setStats({
          total: 0,
          pending: 0,
          confirmed: 0,
          cancelled: 0,
          revenue: 0,
          todayBookings: 0,
          weekBookings: 0,
          monthBookings: 0,
        });
        setBookings([]);
        setTours([]);
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    }

    load();
  }, []);

  // ---- Derived data --------------------------------------------------------
  const today = useMemo(() => toDateString(new Date()), []);
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toDateString(d);
  }, []);
  const weekStart = useMemo(() => toDateString(getWeekStart(new Date())), []);

  const todaysBookings = useMemo(
    () => bookings.filter((b) => b.date === today),
    [bookings, today],
  );
  const todaysRevenue = useMemo(
    () =>
      todaysBookings
        .filter((b) => b.payment_status === 'paid')
        .reduce((sum, b) => sum + b.total_price, 0),
    [todaysBookings],
  );
  const tomorrowsBookings = useMemo(
    () => bookings.filter((b) => b.date === tomorrow),
    [bookings, tomorrow],
  );
  const thisWeekBookings = useMemo(
    () => bookings.filter((b) => b.date >= weekStart && b.date <= today),
    [bookings, weekStart, today],
  );

  const activeTours = useMemo(
    () => tours.filter((tour) => tour.active === true).length,
    [tours],
  );

  const confirmedCount = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed').length,
    [bookings],
  );
  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'pending').length,
    [bookings],
  );
  const cancelledCount = useMemo(
    () => bookings.filter((b) => b.status === 'cancelled').length,
    [bookings],
  );
  const completedCount = useMemo(
    () => bookings.filter((b) => b.status === 'completed').length,
    [bookings],
  );

  // Revenue per day for last 7 days (area chart data)
  const last7Days = useMemo(() => getLast7Days(), []);
  const areaChartData = useMemo(() => {
    return last7Days.map(({ label, dateStr }) => {
      const dayRevenue = bookings
        .filter((b) => b.date === dateStr && b.payment_status === 'paid')
        .reduce((sum, b) => sum + b.total_price, 0);
      return { name: label, revenue: dayRevenue };
    });
  }, [bookings, last7Days]);

  // Donut chart data
  const statusData = useMemo(
    () => [
      { name: t('Confirmed', '\u0645\u0624\u0643\u062F', 'Confirm\u00e9'), value: confirmedCount, color: '#10B981' },
      { name: t('Pending', '\u0642\u064A\u062F \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631', 'En attente'), value: pendingCount, color: '#F59E0B' },
      { name: t('Cancelled', '\u0645\u0644\u063A\u0649', 'Annul\u00e9'), value: cancelledCount, color: '#EF4444' },
      { name: t('Completed', '\u0645\u0643\u062A\u0645\u0644', 'Termin\u00e9'), value: completedCount, color: '#3B82F6' },
    ],
    [confirmedCount, pendingCount, cancelledCount, completedCount, t],
  );
  const totalStatusCount = confirmedCount + pendingCount + cancelledCount + completedCount;

  // Recent 6 bookings
  const recentBookings = useMemo(() => bookings.slice(0, 6), [bookings]);

  // Top tours by booking count
  const topTours = useMemo(() => {
    const tourBookingMap: Record<string, { tour: Tour; count: number }> = {};
    bookings.forEach((b) => {
      if (!tourBookingMap[b.tour_id]) {
        const tour = tours.find((tr) => tr.id === b.tour_id) || b.tour;
        if (tour) {
          tourBookingMap[b.tour_id] = { tour, count: 0 };
        }
      }
      if (tourBookingMap[b.tour_id]) {
        tourBookingMap[b.tour_id].count++;
      }
    });
    return Object.values(tourBookingMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [bookings, tours]);
  const maxTourBookings = topTours.length > 0 ? topTours[0].count : 1;

  // ---- Loading skeleton ----------------------------------------------------
  if (loading) {
    return <OverviewSkeleton />;
  }

  // ---- KPI Cards config ----------------------------------------------------
  const kpiCards = [
    {
      label: t('Total Bookings', 'إجمالي الحجوزات', 'Total des r\u00e9servations'),
      value: stats?.total ?? 0,
      icon: CalendarCheck,
      color: '#FF5533',
      subtitle: t('all time', 'الإجمالي', 'depuis le d\u00e9but'),
      progress: Math.min(((stats?.total ?? 0) / Math.max((stats?.total ?? 0) + 10, 1)) * 100, 100),
    },
    {
      label: t('Revenue', 'الإيرادات', 'Revenus'),
      value: formatPrice(stats?.revenue ?? 0),
      icon: DollarSign,
      color: '#10B981',
      subtitle: t('total earned', 'إجمالي المكتسب', 'total gagn\u00e9'),
      progress: Math.min(((stats?.revenue ?? 0) / Math.max((stats?.revenue ?? 0) + 5000, 1)) * 100, 100),
    },
    {
      label: t('Active Tours', 'الجولات النشطة', 'Excursions actives'),
      value: activeTours,
      icon: MapPin,
      color: '#6366F1',
      subtitle: `${tours.length} ${t('total', 'إجمالي', 'total')}`,
      progress: Math.min((activeTours / Math.max(tours.length, 1)) * 100, 100),
    },
    {
      label: t('Pending', 'قيد الانتظار', 'En attente'),
      value: stats?.pending ?? 0,
      icon: Clock,
      color: '#F59E0B',
      subtitle: t('needs review', 'تحتاج مراجعة', 'n\u00e9cessite une v\u00e9rification'),
      progress: Math.min(((stats?.pending ?? 0) / Math.max(stats?.total ?? 1, 1)) * 100, 100),
    },
  ];

  // ---- Quick actions config ------------------------------------------------
  const quickActions = [
    {
      label: t('New Booking', '\u062D\u062C\u0632 \u062C\u062F\u064A\u062F', 'Nouvelle r\u00e9servation'),
      icon: Plus,
      tab: 'bookings',
      color: '#FF5533',
      bg: 'bg-red-50',
    },
    {
      label: t('View Calendar', '\u0639\u0631\u0636 \u0627\u0644\u062A\u0642\u0648\u064A\u0645', 'Voir le calendrier'),
      icon: CalendarDays,
      tab: 'calendar',
      color: '#3B82F6',
      bg: 'bg-blue-50',
    },
    {
      label: t('Manage Tours', '\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062C\u0648\u0644\u0627\u062A', 'G\u00e9rer les excursions'),
      icon: MapPin,
      tab: 'tours',
      color: '#6366F1',
      bg: 'bg-indigo-50',
    },
    {
      label: t('View Analytics', '\u0639\u0631\u0636 \u0627\u0644\u062A\u062D\u0644\u064A\u0644\u0627\u062A', 'Voir les analyses'),
      icon: BarChart3,
      tab: 'analytics',
      color: '#10B981',
      bg: 'bg-emerald-50',
    },
  ];

  // ---- Today summary config ------------------------------------------------
  const todaySummary = [
    {
      label: t("Today's Bookings", '\u062D\u062C\u0648\u0632\u0627\u062A \u0627\u0644\u064A\u0648\u0645', "R\u00e9servations d'aujourd'hui"),
      value: todaysBookings.length,
      borderColor: '#FF5533',
    },
    {
      label: t("Today's Revenue", '\u0625\u064A\u0631\u0627\u062F\u0627\u062A \u0627\u0644\u064A\u0648\u0645', "Revenus d'aujourd'hui"),
      value: formatPrice(todaysRevenue),
      borderColor: '#10B981',
    },
    {
      label: t("Tomorrow's Bookings", '\u062D\u062C\u0648\u0632\u0627\u062A \u0627\u0644\u063A\u062F', 'R\u00e9servations de demain'),
      value: tomorrowsBookings.length,
      borderColor: '#3B82F6',
    },
    {
      label: t('This Week Total', '\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0623\u0633\u0628\u0648\u0639', 'Total de la semaine'),
      value: thisWeekBookings.length,
      borderColor: '#6366F1',
    },
  ];

  // ---- Render ---------------------------------------------------------------
  return (
    <div className="space-y-8" dir={dir}>
      {/* ================================================================== */}
      {/* Section 1: Welcome Banner                                          */}
      {/* ================================================================== */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-8">
        {/* Decorative pattern */}
        <div className="absolute inset-0 opacity-[0.07]">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-[#FF5533]/20 to-transparent rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-[#6366F1]/20 to-transparent rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />

        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {t('Welcome back, Admin', '\u0645\u0631\u062D\u0628\u064B\u0627 \u0628\u0639\u0648\u062F\u062A\u0643\u060C \u0627\u0644\u0645\u062F\u064A\u0631', 'Bon retour, Administrateur')}
            </h1>
            <p className="text-slate-400 text-sm md:text-base max-w-md">
              {t(
                "Here's what's happening with your tours today",
                '\u0625\u0644\u064A\u0643 \u0645\u0627 \u064A\u062D\u062F\u062B \u0645\u0639 \u062C\u0648\u0644\u0627\u062A\u0643 \u0627\u0644\u064A\u0648\u0645',
                "Voici ce qui se passe avec vos excursions aujourd'hui",
              )}
            </p>
          </div>
          <div className="hidden md:flex flex-col items-end gap-1">
            <p className="text-white/80 text-sm font-medium">
              {new Date().toLocaleDateString(language === 'ar' ? 'ar-MA' : 'en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <p className="text-slate-500 text-xs">
              {new Date().toLocaleTimeString(language === 'ar' ? 'ar-MA' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* Section 2: KPI Stats Row                                           */}
      {/* ================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
            >
              {/* Top row: icon */}
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${card.color}15` }}
                >
                  <Icon className="w-6 h-6" style={{ color: card.color }} />
                </div>
                <TrendingUp className="w-4 h-4 text-slate-300" />
              </div>

              {/* Value */}
              <p className="text-3xl font-bold text-slate-800 mb-1">{card.value}</p>

              {/* Label + subtitle */}
              <p className="text-sm text-slate-500 mb-1">{card.label}</p>
              <p className="text-xs text-slate-400 mb-3">{card.subtitle}</p>

              {/* Progress bar */}
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${card.progress}%`,
                    backgroundColor: card.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* Section 3: Charts Row                                              */}
      {/* ================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* ---- Area Chart: Revenue last 7 days ---- */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                {t('Revenue Overview', '\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629 \u0639\u0644\u0649 \u0627\u0644\u0625\u064A\u0631\u0627\u062F\u0627\u062A', 'Aper\u00e7u des revenus')}
              </h3>
              <p className="text-sm text-slate-500 mt-0.5">
                {t('Last 7 days revenue trend', '\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u0625\u064A\u0631\u0627\u062F\u0627\u062A \u0644\u0622\u062E\u0631 7 \u0623\u064A\u0627\u0645', 'Tendance des revenus des 7 derniers jours')}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-3 h-3 rounded-full bg-[#FF5533]" />
              {t('Revenue', '\u0627\u0644\u0625\u064A\u0631\u0627\u062F\u0627\u062A', 'Revenus')} ({currency})
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF5533" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#FF5533" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.4} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
                />
                <Tooltip content={<CustomAreaTooltip formatPrice={formatPrice} />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#FF5533"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                  dot={{ r: 4, fill: '#FF5533', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#FF5533', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ---- Donut Chart: Booking Status Distribution ---- */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">
            {t('Booking Status', '\u062D\u0627\u0644\u0629 \u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A', 'Statut des r\u00e9servations')}
          </h3>
          <div className="h-56 relative">
            {totalStatusCount > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData.filter((d) => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.filter((d) => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="w-[190px] h-[190px] rounded-full border-[30px] border-slate-100" />
              </div>
            )}
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-slate-800">{totalStatusCount}</span>
              <span className="text-xs text-slate-400">{t('Total', 'الإجمالي', 'Total')}</span>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {statusData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-slate-600 truncate">{item.name}</span>
                <span className="text-xs font-bold text-slate-800 ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* Section 4: Quick Actions                                           */}
      {/* ================================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onNavigate?.(action.tab)}
              className={`${action.bg} rounded-2xl p-5 flex flex-col items-start gap-3 hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200 group border border-transparent hover:border-slate-200`}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${action.color}20` }}
              >
                <Icon className="w-5 h-5" style={{ color: action.color }} />
              </div>
              <div className="flex items-center gap-2 w-full">
                <span className="text-sm font-semibold text-slate-700">
                  {action.label}
                </span>
                <ArrowUpRight
                  className="w-4 h-4 text-slate-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* Section 5: Bottom Row                                              */}
      {/* ================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ---- Recent Bookings Table ---- */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-800">
              {t('Recent Bookings', '\u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A \u0627\u0644\u0623\u062E\u064A\u0631\u0629', 'R\u00e9servations r\u00e9centes')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate?.('bookings')}
              className="text-sm font-medium text-[#FF5533] hover:text-[#e04425] flex items-center gap-1 transition-colors"
            >
              {t('View All', '\u0639\u0631\u0636 \u0627\u0644\u0643\u0644', 'Voir tout')}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <CalendarCheck className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium mb-1">
                {t('No bookings yet', '\u0644\u0627 \u062A\u0648\u062C\u062F \u062D\u062C\u0648\u0632\u0627\u062A \u0628\u0639\u062F', 'Aucune r\u00e9servation pour le moment')}
              </p>
              <p className="text-xs text-slate-400">
                {t(
                  'Bookings will appear here once customers start booking tours.',
                  '\u0633\u062A\u0638\u0647\u0631 \u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A \u0647\u0646\u0627 \u0628\u0645\u062C\u0631\u062F \u0623\u0646 \u064A\u0628\u062F\u0623 \u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0641\u064A \u062D\u062C\u0632 \u0627\u0644\u062C\u0648\u0644\u0627\u062A.',
                  'Les r\u00e9servations appara\u00eetront ici d\u00e8s que les clients commenceront \u00e0 r\u00e9server des excursions.',
                )}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-start text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3 px-1">
                      {t('Customer', 'العميل', 'Client')}
                    </th>
                    <th className="text-start text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3 px-1 hidden sm:table-cell">
                      {t('Tour', 'الجولة', 'Excursion')}
                    </th>
                    <th className="text-start text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3 px-1 hidden md:table-cell">
                      {t('Date', 'التاريخ', 'Date')}
                    </th>
                    <th className="text-end text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3 px-1">
                      {t('Amount', 'المبلغ', 'Montant')}
                    </th>
                    <th className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3 px-1">
                      {t('Status', '\u0627\u0644\u062D\u0627\u0644\u0629', 'Statut')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentBookings.map((booking) => {
                    const tour = booking.tour || tours.find((tr) => tr.id === booking.tour_id);
                    const tourName = tour
                      ? language === 'ar'
                        ? tour.title_ar
                        : tour.title_en
                      : t('Unknown Tour', '\u062C\u0648\u0644\u0629 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641\u0629', 'Excursion inconnue');
                    const badgeClass = statusColors[booking.status] || 'bg-slate-100 text-slate-600';
                    const statusLabel = t(
                      booking.status.charAt(0).toUpperCase() + booking.status.slice(1),
                      booking.status === 'pending'
                        ? '\u0642\u064A\u062F \u0627\u0644\u0627\u0646\u062A\u0638\u0627\u0631'
                        : booking.status === 'confirmed'
                          ? '\u0645\u0624\u0643\u062F'
                          : booking.status === 'cancelled'
                            ? '\u0645\u0644\u063A\u0649'
                            : '\u0645\u0643\u062A\u0645\u0644',
                      booking.status === 'pending'
                        ? 'En attente'
                        : booking.status === 'confirmed'
                          ? 'Confirm\u00e9'
                          : booking.status === 'cancelled'
                            ? 'Annul\u00e9'
                            : 'Termin\u00e9',
                    );

                    return (
                      <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Customer */}
                        <td className="py-3.5 px-1">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF5533] to-[#6366F1] flex items-center justify-center shrink-0">
                              <span className="text-white text-xs font-bold">
                                {booking.customer_name?.charAt(0)?.toUpperCase() || '?'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 truncate max-w-[140px]">
                                {booking.customer_name}
                              </p>
                              <p className="text-xs text-slate-400 truncate max-w-[140px]">
                                {booking.customer_email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Tour */}
                        <td className="py-3.5 px-1 hidden sm:table-cell">
                          <p className="text-sm text-slate-600 truncate max-w-[150px]">{tourName}</p>
                        </td>

                        {/* Date */}
                        <td className="py-3.5 px-1 hidden md:table-cell">
                          <p className="text-sm text-slate-500">{booking.date}</p>
                        </td>

                        {/* Amount */}
                        <td className="py-3.5 px-1 text-end">
                          <p className="text-sm font-bold text-slate-800">
                            {formatPrice(booking.total_price)}
                          </p>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-1 text-center">
                          <span
                            className={`inline-block text-[11px] font-semibold px-3 py-1 rounded-full ${badgeClass}`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ---- Top Tours Panel ---- */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-800">
              {t('Popular Tours', '\u0627\u0644\u062C\u0648\u0644\u0627\u062A \u0627\u0644\u0634\u0627\u0626\u0639\u0629', 'Excursions populaires')}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate?.('tours')}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {topTours.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Ticket className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm">{t('No tour data yet', '\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u064A\u0627\u0646\u0627\u062A \u062C\u0648\u0644\u0627\u062A \u0628\u0639\u062F', "Pas encore de donn\u00e9es d'excursions")}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topTours.map((item, idx) => {
                const tourName = language === 'ar' ? item.tour.title_ar : item.tour.title_en;
                const barWidth = (item.count / maxTourBookings) * 100;
                const rankColors = ['#FF5533', '#F59E0B', '#6366F1', '#3B82F6', '#10B981'];
                const rankColor = rankColors[idx] || '#94a3b8';

                return (
                  <div key={item.tour.id} className="group">
                    <div className="flex items-center gap-3 mb-1.5">
                      {/* Rank */}
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                        style={{ backgroundColor: rankColor }}
                      >
                        {idx + 1}
                      </div>

                      {/* Name */}
                      <p className="text-sm font-medium text-slate-700 truncate flex-1">
                        {tourName}
                      </p>

                      {/* Count */}
                      <span className="text-sm font-bold text-slate-800 shrink-0">
                        {item.count}
                      </span>
                    </div>

                    {/* Mini bar */}
                    <div className="ml-10 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: rankColor,
                          opacity: 0.7,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ================================================================== */}
      {/* Section 6: Today's Summary Strip                                   */}
      {/* ================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {todaySummary.map((item, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl p-4 shadow-sm border-s-4"
            style={{ borderInlineStartColor: item.borderColor }}
          >
            <p className="text-xs text-slate-500 mb-1">{item.label}</p>
            <p className="text-2xl font-bold text-slate-800">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
