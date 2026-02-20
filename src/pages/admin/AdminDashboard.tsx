// ============================================================================
// Tamazirtino — Admin Dashboard
// Professional SaaS-grade bilingual (EN/AR) admin panel with collapsible
// sidebar, glassmorphism top bar, and lazy tab rendering.
// ============================================================================

import { useState, useCallback, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { useNavigate, useLocation, Routes, Route, Navigate } from 'react-router-dom';
import { adminAuth } from '../../lib/adminAuth';
import { useSettings, SettingsContext } from '../../contexts/SettingsContext';
import ErrorBoundary from '../../components/ErrorBoundary';
import type { Language } from '../../types';

// Lazy load all tab components for better performance
const OverviewTab = lazy(() => import('./tabs/OverviewTab'));
const BookingsTab = lazy(() => import('./tabs/BookingsTab'));
const CalendarTab = lazy(() => import('./tabs/CalendarTab'));
const ToursTab = lazy(() => import('./tabs/ToursTab'));
const DestinationsTab = lazy(() => import('./tabs/DestinationsTab'));
const CategoriesTab = lazy(() => import('./tabs/CategoriesTab'));
const AttractionsTab = lazy(() => import('./tabs/AttractionsTab'));
const CouponsTab = lazy(() => import('./tabs/CouponsTab'));
const BlogTab = lazy(() => import('./tabs/BlogTab'));
const NewsletterTab = lazy(() => import('./tabs/NewsletterTab'));
const TestimonialsTab = lazy(() => import('./tabs/TestimonialsTab'));
const GalleryTab = lazy(() => import('./tabs/GalleryTab'));
const AnalyticsTab = lazy(() => import('./tabs/AnalyticsTab'));
const SettingsTab = lazy(() => import('./tabs/SettingsTab'));
const BookingSettingsTab = lazy(() => import('./tabs/BookingSettingsTab'));
const ChatBotTab = lazy(() => import('./tabs/ChatBotTab'));
const TransportTab = lazy(() => import('./tabs/TransportTab'));
const TransportBookingsTab = lazy(() => import('./tabs/TransportBookingsTab'));
const ReportsTab = lazy(() => import('./tabs/ReportsTab'));
const DiscoverTab = lazy(() => import('./tabs/DiscoverTab'));

// Loading fallback component
const TabLoader = () => (
  <div className="flex items-center justify-center h-64">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-3 border-[#FF5533]/30 border-t-[#FF5533] rounded-full animate-spin" />
      <span className="text-sm text-slate-500">Loading...</span>
    </div>
  </div>
);

// Error fallback for individual admin tabs
const TabErrorFallback = (
  <div className="flex items-center justify-center h-64">
    <div className="text-center p-8 max-w-md">
      <h2 className="text-xl font-bold text-gray-800 mb-3">
        This section encountered an error
      </h2>
      <p className="text-gray-600 mb-5">
        Something went wrong loading this tab. Other tabs should still work.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-5 py-2 bg-[#FF5533] text-white rounded-lg hover:bg-[#e64a2e] transition-colors"
      >
        Reload Page
      </button>
    </div>
  </div>
);

// Header dropdown components
import NotificationDropdown from './components/NotificationDropdown';
import UserMenuDropdown from './components/UserMenuDropdown';

// Icons
import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  Globe,
  MapPin,
  Grid3X3,
  Landmark,
  Ticket,
  FileText,
  Mail,
  MessageSquare,
  Image,
  BarChart3,
  PieChart,
  Settings,
  Clock,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  Menu,
  X,
  Activity,
  Bot,
  Bus,
  Car,
  Sparkles,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface NavItem {
  id: string;
  labelEn: string;
  labelAr: string;
  labelFr: string;
  icon: React.ElementType;
}

interface NavSection {
  titleEn: string;
  titleAr: string;
  titleFr: string;
  items: NavItem[];
}

// ---------------------------------------------------------------------------
// Admin language persistence (separate from frontend)
// ---------------------------------------------------------------------------
const ADMIN_LANG_KEY = 'tamazirtino_admin_language';

function getAdminLanguage(): Language {
  try {
    const stored = localStorage.getItem(ADMIN_LANG_KEY);
    if (stored === 'ar' || stored === 'en' || stored === 'fr') return stored;
  } catch { /* ignore */ }
  return 'en';
}

function persistAdminLanguage(lang: Language): void {
  try { localStorage.setItem(ADMIN_LANG_KEY, lang); } catch { /* ignore */ }
}

// ---------------------------------------------------------------------------
// Navigation configuration
// ---------------------------------------------------------------------------

const NAV_SECTIONS: NavSection[] = [
  {
    titleEn: 'MAIN',
    titleAr: 'الرئيسية',
    titleFr: 'PRINCIPAL',
    items: [
      { id: 'overview', labelEn: 'Overview', labelAr: 'نظرة عامة', labelFr: 'Vue d\'ensemble', icon: LayoutDashboard },
      { id: 'bookings', labelEn: 'Bookings', labelAr: 'الحجوزات', labelFr: 'Réservations', icon: CalendarDays },
      { id: 'calendar', labelEn: 'Calendar', labelAr: 'التقويم', labelFr: 'Calendrier', icon: Calendar },
    ],
  },
  {
    titleEn: 'CONTENT',
    titleAr: 'المحتوى',
    titleFr: 'CONTENU',
    items: [
      { id: 'tours', labelEn: 'Tours', labelAr: 'الجولات', labelFr: 'Circuits', icon: Globe },
      { id: 'destinations', labelEn: 'Destinations', labelAr: 'الوجهات', labelFr: 'Destinations', icon: MapPin },
      { id: 'categories', labelEn: 'Categories', labelAr: 'التصنيفات', labelFr: 'Catégories', icon: Grid3X3 },
      { id: 'attractions', labelEn: 'Attractions', labelAr: 'الأماكن', labelFr: 'Attractions', icon: Landmark },
      { id: 'transport', labelEn: 'Transport', labelAr: 'النقل', labelFr: 'Transport', icon: Bus },
      { id: 'transport-bookings', labelEn: 'Transport Bookings', labelAr: 'حجوزات النقل', labelFr: 'Réservations transport', icon: Car },
      { id: 'discover', labelEn: 'Discover Section', labelAr: 'قسم اكتشف', labelFr: 'Section découverte', icon: Sparkles },
    ],
  },
  {
    titleEn: 'MARKETING',
    titleAr: 'التسويق',
    titleFr: 'MARKETING',
    items: [
      { id: 'coupons', labelEn: 'Coupons', labelAr: 'القسائم', labelFr: 'Coupons', icon: Ticket },
      { id: 'blog', labelEn: 'Blog', labelAr: 'المدونة', labelFr: 'Blog', icon: FileText },
      { id: 'newsletter', labelEn: 'Newsletter', labelAr: 'النشرة', labelFr: 'Newsletter', icon: Mail },
      { id: 'testimonials', labelEn: 'Testimonials', labelAr: 'الآراء', labelFr: 'Témoignages', icon: MessageSquare },
      { id: 'gallery', labelEn: 'Gallery', labelAr: 'المعرض', labelFr: 'Galerie', icon: Image },
    ],
  },
  {
    titleEn: 'SYSTEM',
    titleAr: 'النظام',
    titleFr: 'SYSTÈME',
    items: [
      { id: 'reports', labelEn: 'Reports', labelAr: 'التقارير', labelFr: 'Rapports', icon: PieChart },
      { id: 'analytics', labelEn: 'Analytics', labelAr: 'التحليلات', labelFr: 'Analytique', icon: BarChart3 },
      { id: 'settings', labelEn: 'Settings', labelAr: 'الإعدادات', labelFr: 'Paramètres', icon: Settings },
      { id: 'booking-settings', labelEn: 'Booking Settings', labelAr: 'إعدادات الحجز', labelFr: 'Paramètres de réservation', icon: Clock },
      { id: 'chatbot', labelEn: 'Chat Bot', labelAr: 'الشات بوت', labelFr: 'Chatbot', icon: Bot },
    ],
  },
];

// Flat lookup for resolving page title from active tab
const ALL_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AdminDashboard() {
  const navigate = useNavigate();
  const parentSettings = useSettings();

  // Admin-specific language (separate from frontend)
  const [adminLang, setAdminLangState] = useState<Language>(getAdminLanguage);

  const setAdminLang = useCallback((lang: Language) => {
    setAdminLangState(lang);
    persistAdminLanguage(lang);
  }, []);

  const adminDir: 'ltr' | 'rtl' = adminLang === 'ar' ? 'rtl' : 'ltr';
  const t = useCallback(
    (en: string, ar: string, fr?: string): string => (adminLang === 'ar' ? ar : adminLang === 'fr' ? (fr ?? en) : en),
    [adminLang],
  );

  // Override SettingsContext for all admin children — admin tabs use admin language
  // while frontend pages keep their own language unaffected
  const adminContextValue = useMemo(
    () => ({
      ...parentSettings,
      language: adminLang,
      setLanguage: setAdminLang,
      t,
      dir: adminDir,
    }),
    [parentSettings, adminLang, setAdminLang, t, adminDir],
  );

  // Derive active tab from URL instead of component state
  const location = useLocation();
  const activeTab = useMemo(() => {
    // pathname is e.g. "/admin/bookings" → extract "bookings"
    const segments = location.pathname.replace(/\/+$/, '').split('/');
    // segments: ["", "admin", "bookings"] or ["", "admin"]
    const tabSegment = segments.length > 2 ? segments.slice(2).join('/') : 'overview';
    // Validate against known nav items, fallback to 'overview'
    const isKnown = ALL_ITEMS.some((item) => item.id === tabSegment);
    return isKnown ? tabSegment : tabSegment === '' ? 'overview' : tabSegment;
  }, [location.pathname]);

  // State
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isRtl = adminDir === 'rtl';

  // Close mobile menu on window resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-focus search input when opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Close search on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSearchQuery('');
      }
    };
    if (searchOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [searchOpen]);

  // Update document.title when active tab changes
  useEffect(() => {
    const item = ALL_ITEMS.find((i) => i.id === activeTab);
    const label = item ? item.labelEn : 'Overview';
    document.title = `${label} — Admin | Tamazirtino`;
  }, [activeTab]);

  // -----------------------------------------------------------------------
  // Handlers
  // -----------------------------------------------------------------------

  /** Navigate to an admin tab by its id (e.g. 'bookings' → /admin/bookings) */
  const navigateToTab = useCallback((id: string) => {
    navigate(`/admin/${id}`);
  }, [navigate]);

  const handleLogout = useCallback(async () => {
    await adminAuth.logout();
    navigate('/admin/login');
  }, [navigate]);

  const handleNavClick = useCallback((id: string) => {
    navigate(`/admin/${id}`);
    setMobileMenuOpen(false);
  }, [navigate]);

  const handleSearchNav = useCallback((id: string) => {
    navigate(`/admin/${id}`);
    setSearchOpen(false);
    setSearchQuery('');
  }, [navigate]);

  // -----------------------------------------------------------------------
  // Active tab rendering via nested Routes (URL-driven, lazy-loaded)
  // -----------------------------------------------------------------------

  const renderTabRoutes = () => (
    <Routes>
      <Route index element={<Navigate to="overview" replace />} />
      <Route path="overview" element={<OverviewTab onNavigate={navigateToTab} />} />
      <Route path="bookings" element={<BookingsTab />} />
      <Route path="calendar" element={<CalendarTab />} />
      <Route path="tours" element={<ToursTab />} />
      <Route path="destinations" element={<DestinationsTab />} />
      <Route path="categories" element={<CategoriesTab />} />
      <Route path="attractions" element={<AttractionsTab />} />
      <Route path="transport" element={<TransportTab />} />
      <Route path="transport-bookings" element={<TransportBookingsTab />} />
      <Route path="discover" element={<DiscoverTab />} />
      <Route path="coupons" element={<CouponsTab />} />
      <Route path="blog" element={<BlogTab />} />
      <Route path="newsletter" element={<NewsletterTab />} />
      <Route path="testimonials" element={<TestimonialsTab />} />
      <Route path="gallery" element={<GalleryTab />} />
      <Route path="reports" element={<ReportsTab />} />
      <Route path="analytics" element={<AnalyticsTab />} />
      <Route path="settings" element={<SettingsTab />} />
      <Route path="booking-settings" element={<BookingSettingsTab />} />
      <Route path="chatbot" element={<ChatBotTab />} />
      {/* Catch-all: redirect unknown admin sub-paths to overview */}
      <Route path="*" element={<Navigate to="overview" replace />} />
    </Routes>
  );

  // -----------------------------------------------------------------------
  // Derived values
  // -----------------------------------------------------------------------

  const currentItem = ALL_ITEMS.find((i) => i.id === activeTab);
  const pageTitle = currentItem
    ? t(currentItem.labelEn, currentItem.labelAr, currentItem.labelFr)
    : t('Overview', 'نظرة عامة', 'Vue d\'ensemble');

  // Filter nav items for search
  const filteredItems = searchQuery.trim()
    ? ALL_ITEMS.filter((item) => {
        const query = searchQuery.toLowerCase();
        return (
          item.labelEn.toLowerCase().includes(query) ||
          item.labelAr.includes(searchQuery)
        );
      })
    : [];

  // -----------------------------------------------------------------------
  // Sidebar content renderer (single definition, used in both contexts)
  // -----------------------------------------------------------------------

  const renderSidebarContent = (isMobile: boolean) => {
    const showLabels = !sidebarCollapsed || isMobile;

    return (
      <div className="flex flex-col h-full" dir="ltr">
        {/* -- Brand -------------------------------------------------------- */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF5533] to-[#FF7755] text-white font-bold text-lg shrink-0 shadow-lg shadow-[#FF5533]/20">
            T
          </div>
          {showLabels && (
            <div className="flex items-center gap-2.5 min-w-0 overflow-hidden">
              <span className="text-white font-semibold text-[15px] tracking-tight truncate">
                Tamazirtino
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest bg-gradient-to-r from-[#FF5533]/20 to-[#FF7755]/20 text-[#FF7755] border border-[#FF5533]/20">
                PRO
              </span>
            </div>
          )}
          {isMobile && (
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200"
              aria-label={t('Close menu', 'إغلاق القائمة', 'Fermer le menu')}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* -- Navigation sections ------------------------------------------ */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6 [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {NAV_SECTIONS.map((section) => (
            <div key={section.titleEn}>
              {showLabels && (
                <p className="px-3 mb-2.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500 select-none">
                  {t(section.titleEn, section.titleAr, section.titleFr)}
                </p>
              )}
              {!showLabels && (
                <div className="mx-auto mb-2.5 w-8 border-t border-white/[0.06]" />
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => handleNavClick(item.id)}
                        title={!showLabels ? t(item.labelEn, item.labelAr, item.labelFr) : undefined}
                        className={[
                          'group relative flex items-center gap-3 w-full rounded-lg text-[13px] font-medium',
                          'transition-all duration-300 ease-in-out',
                          showLabels ? 'px-3 py-2.5' : 'justify-center px-2 py-2.5',
                          isActive
                            ? 'bg-white/10 text-white'
                            : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200',
                        ].join(' ')}
                      >
                        {/* Active indicator bar */}
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#FF5533] transition-all duration-300" />
                        )}
                        <Icon
                          size={19}
                          className={[
                            'shrink-0 transition-colors duration-200',
                            isActive ? 'text-[#FF5533]' : 'text-slate-500 group-hover:text-slate-300',
                          ].join(' ')}
                        />
                        {showLabels && (
                          <span className="truncate">{t(item.labelEn, item.labelAr, item.labelFr)}</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* -- Sidebar footer ----------------------------------------------- */}
        <div className="border-t border-white/[0.06] p-3 shrink-0 space-y-1">
          {/* User info */}
          <div className={[
            'flex items-center gap-3 px-3 py-2.5 mb-1',
            showLabels ? '' : 'justify-center',
          ].join(' ')}>
            <div className="relative shrink-0">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-[#FF5533] to-[#FF7755] text-white text-xs font-bold shadow-md">
                A
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
            </div>
            {showLabels && (
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">Admin</p>
                <p className="text-[11px] text-emerald-400/80 flex items-center gap-1">
                  <Activity size={10} className="shrink-0" />
                  {t('Online', 'متصل', 'En ligne')}
                </p>
              </div>
            )}
          </div>

          {/* Collapse toggle -- desktop only */}
          {!isMobile && (
            <button
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className={[
                'flex items-center gap-3 w-full rounded-lg text-[13px] font-medium',
                'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200 transition-all duration-300 ease-in-out',
                showLabels ? 'px-3 py-2' : 'justify-center px-2 py-2',
              ].join(' ')}
            >
              {sidebarCollapsed ? (
                <ChevronRight size={18} className="shrink-0" />
              ) : (
                <ChevronLeft size={18} className="shrink-0" />
              )}
              {showLabels && <span>{t('Collapse', 'طي', 'Réduire')}</span>}
            </button>
          )}

          {/* View website */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title={!showLabels ? t('View Website', 'عرض الموقع', 'Voir le site') : undefined}
            className={[
              'flex items-center gap-3 w-full rounded-lg text-[13px] font-medium',
              'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200 transition-all duration-300 ease-in-out',
              showLabels ? 'px-3 py-2' : 'justify-center px-2 py-2',
            ].join(' ')}
          >
            <Eye size={18} className="shrink-0" />
            {showLabels && <span>{t('View Website', 'عرض الموقع', 'Voir le site')}</span>}
          </a>

          {/* Logout */}
          <button
            onClick={handleLogout}
            title={!showLabels ? t('Logout', 'تسجيل الخروج', 'Déconnexion') : undefined}
            className={[
              'flex items-center gap-3 w-full rounded-lg text-[13px] font-medium',
              'text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300 ease-in-out',
              showLabels ? 'px-3 py-2' : 'justify-center px-2 py-2',
            ].join(' ')}
          >
            <LogOut size={18} className="shrink-0" />
            {showLabels && <span>{t('Logout', 'تسجيل الخروج', 'Déconnexion')}</span>}
          </button>
        </div>
      </div>
    );
  };

  // -----------------------------------------------------------------------
  // Sidebar width and main offset computations
  // -----------------------------------------------------------------------

  const sidebarWidthClass = sidebarCollapsed ? 'w-20' : 'w-[280px]';
  const mainOffsetLtr = sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-[280px]';
  const mainOffsetRtl = sidebarCollapsed ? 'lg:pr-20' : 'lg:pr-[280px]';

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <SettingsContext.Provider value={adminContextValue}>
      <div className="min-h-screen bg-slate-50" dir={adminDir}>
        {/* == Mobile overlay backdrop ======================================= */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* == Mobile sidebar drawer (lg:hidden) ============================= */}
        <aside
          className={[
            'fixed top-0 z-50 h-full w-[280px] lg:hidden',
            'bg-gradient-to-b from-slate-900 to-slate-950',
            'transition-transform duration-300 ease-in-out',
            'shadow-2xl shadow-black/40',
            isRtl ? 'right-0' : 'left-0',
            mobileMenuOpen
              ? 'translate-x-0'
              : isRtl
                ? 'translate-x-full'
                : '-translate-x-full',
          ].join(' ')}
        >
          {renderSidebarContent(true)}
        </aside>

        {/* == Desktop sidebar (hidden lg:flex) ============================== */}
        <aside
          className={[
            'fixed top-0 h-full z-30',
            'hidden lg:flex flex-col',
            'bg-gradient-to-b from-slate-900 to-slate-950',
            'transition-all duration-300 ease-in-out',
            'border-slate-800/50',
            sidebarWidthClass,
            isRtl ? 'right-0 border-l' : 'left-0 border-r',
          ].join(' ')}
        >
          {renderSidebarContent(false)}
        </aside>

        {/* == Main content wrapper ========================================== */}
        <div
          className={[
            'min-h-screen flex flex-col',
            'transition-all duration-300 ease-in-out',
            isRtl ? mainOffsetRtl : mainOffsetLtr,
          ].join(' ')}
        >
          {/* -- Top header bar (sticky, glassmorphism) ---------------------- */}
          <header className="sticky top-0 z-20 h-16 backdrop-blur-xl bg-white/80 border-b border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between h-full px-4 lg:px-6">
              {/* Left: hamburger + breadcrumb */}
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-all duration-200 lg:hidden"
                  aria-label={t('Open menu', 'فتح القائمة', 'Ouvrir le menu')}
                >
                  <Menu size={20} />
                </button>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm text-slate-400 hidden sm:inline">
                    {t('Dashboard', 'لوحة التحكم', 'Tableau de bord')}
                  </span>
                  <span className="text-slate-300 hidden sm:inline">/</span>
                  <h1 className="text-sm lg:text-base font-semibold text-slate-800 truncate">
                    {pageTitle}
                  </h1>
                </div>
              </div>

              {/* Right: search, language, notifications, avatar */}
              <div className="flex items-center gap-1 sm:gap-2">
                {/* Search button + dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setSearchOpen((prev) => !prev);
                      if (searchOpen) setSearchQuery('');
                    }}
                    className={[
                      'p-2 rounded-lg transition-all duration-200',
                      searchOpen
                        ? 'bg-slate-100 text-slate-700'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
                    ].join(' ')}
                    aria-label={t('Search', 'بحث', 'Rechercher')}
                  >
                    {searchOpen ? <X size={18} /> : <Search size={18} />}
                  </button>

                  {/* Command-palette style search */}
                  {searchOpen && (
                    <div
                      className={[
                        'absolute top-full mt-2 w-80 bg-white rounded-xl shadow-xl',
                        'border border-slate-200/80 overflow-hidden z-50',
                        'transition-all duration-200',
                        isRtl ? 'left-0' : 'right-0',
                      ].join(' ')}
                    >
                      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
                        <Search size={16} className="text-slate-400 shrink-0" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={t('Search pages...', '...البحث في الصفحات', 'Rechercher des pages...')}
                          className="w-full text-sm placeholder:text-slate-400 focus:outline-none bg-transparent"
                        />
                        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-400 bg-slate-100 border border-slate-200">
                          ESC
                        </kbd>
                      </div>
                      {searchQuery.trim() && (
                        <div className="max-h-64 overflow-y-auto py-1">
                          {filteredItems.length > 0 ? (
                            filteredItems.map((item) => {
                              const Icon = item.icon;
                              return (
                                <button
                                  key={item.id}
                                  onClick={() => handleSearchNav(item.id)}
                                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150"
                                >
                                  <Icon size={16} className="text-slate-400 shrink-0" />
                                  <span>{t(item.labelEn, item.labelAr, item.labelFr)}</span>
                                </button>
                              );
                            })
                          ) : (
                            <div className="px-4 py-6 text-center text-sm text-slate-400">
                              {t('No results found', 'لا توجد نتائج', 'Aucun résultat trouvé')}
                            </div>
                          )}
                        </div>
                      )}
                      {!searchQuery.trim() && (
                        <div className="px-4 py-6 text-center text-sm text-slate-400">
                          {t('Type to search...', '...اكتب للبحث', 'Tapez pour rechercher...')}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Language toggle pill (admin-only) */}
                <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
                  <button
                    onClick={() => setAdminLang('en')}
                    className={[
                      'px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-200',
                      adminLang === 'en'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700',
                    ].join(' ')}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => setAdminLang('ar')}
                    className={[
                      'px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-200',
                      adminLang === 'ar'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700',
                    ].join(' ')}
                  >
                    AR
                  </button>
                  <button
                    onClick={() => setAdminLang('fr')}
                    className={[
                      'px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-200',
                      adminLang === 'fr'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700',
                    ].join(' ')}
                  >
                    FR
                  </button>
                </div>

                {/* Notification bell dropdown */}
                <NotificationDropdown onNavigate={handleNavClick} />

                {/* User avatar dropdown */}
                <UserMenuDropdown onLogout={handleLogout} onNavigate={handleNavClick} />
              </div>
            </div>
          </header>

          {/* -- Tab content area (URL-routed) --- */}
          <main className="flex-1 p-6 lg:p-8">
            <div className="transition-all duration-300 ease-in-out">
              <ErrorBoundary key={activeTab} fallback={TabErrorFallback}>
                <Suspense fallback={<TabLoader />}>
                  {renderTabRoutes()}
                </Suspense>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </SettingsContext.Provider>
  );
}
