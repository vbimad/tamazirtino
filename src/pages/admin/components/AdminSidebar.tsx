import { useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  MapPin,
  Globe,
  Grid3X3,
  Landmark,
  Ticket,
  FileText,
  Mail,
  MessageSquare,
  Image,
  BarChart3,
  Settings,
  Clock,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useSettings } from '../../../contexts/SettingsContext';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout?: () => void;
}

interface NavItem {
  id: string;
  labelEn: string;
  labelAr: string;
  labelFr: string;
  icon: React.ElementType;
  count?: number;
}

interface NavSection {
  titleEn: string;
  titleAr: string;
  titleFr: string;
  items: NavItem[];
}

const sections: NavSection[] = [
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
      { id: 'analytics', labelEn: 'Analytics', labelAr: 'التحليلات', labelFr: 'Analytique', icon: BarChart3 },
      { id: 'settings', labelEn: 'Settings', labelAr: 'الإعدادات', labelFr: 'Paramètres', icon: Settings },
      { id: 'booking-settings', labelEn: 'Booking Settings', labelAr: 'إعدادات الحجز', labelFr: 'Paramètres de réservation', icon: Clock },
    ],
  },
];

export default function AdminSidebar({ activeTab, onTabChange, onLogout }: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { t, dir } = useSettings();
  const isRtl = dir === 'rtl';

  const CollapseIcon = isRtl
    ? (collapsed ? ChevronLeft : ChevronRight)
    : (collapsed ? ChevronRight : ChevronLeft);

  return (
    <aside
      dir="ltr"
      style={{
        backgroundColor: '#0F172A',
        width: collapsed ? 72 : 260,
        color: '#ffffff',
      }}
      className="flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out"
    >
      {/* Brand */}
      <div
        className="flex items-center justify-between px-4 h-16 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        {!collapsed && (
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#FF5533' }}
            >
              <span className="font-bold text-base" style={{ color: '#fff' }}>T</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-[15px] font-bold leading-tight truncate" style={{ color: '#fff' }}>
                Tamazirtino
              </h1>
              <span
                className="text-[9px] uppercase tracking-widest px-1.5 py-[1px] rounded font-semibold"
                style={{ color: '#94a3b8', backgroundColor: 'rgba(255,255,255,0.06)' }}
              >
                Admin
              </span>
            </div>
          </div>
        )}
        {collapsed && (
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto"
            style={{ backgroundColor: '#FF5533' }}
          >
            <span className="font-bold text-base" style={{ color: '#fff' }}>T</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md transition-colors shrink-0"
          style={{ color: '#94a3b8' }}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          <CollapseIcon size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {sections.map((section, sectionIdx) => (
          <div key={section.titleEn} className={sectionIdx > 0 ? 'mt-5' : ''}>
            {/* Section Header */}
            {!collapsed && (
              <div className="px-3 mb-2">
                <span
                  className="text-[10px] uppercase tracking-widest font-semibold"
                  style={{ color: '#64748b' }}
                >
                  {t(section.titleEn, section.titleAr, section.titleFr)}
                </span>
              </div>
            )}
            {collapsed && sectionIdx > 0 && (
              <div className="mx-3 mb-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />
            )}

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const label = t(item.labelEn, item.labelAr, item.labelFr);

                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    title={collapsed ? label : undefined}
                    style={{
                      backgroundColor: isActive ? '#FF5533' : 'transparent',
                      color: isActive ? '#ffffff' : '#94a3b8',
                    }}
                    className={`
                      w-full flex items-center gap-3 py-2.5 rounded-lg text-[13px] font-medium
                      transition-all duration-150 group relative
                      ${collapsed ? 'justify-center px-2' : 'px-3'}
                    `}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.05)';
                        (e.currentTarget as HTMLElement).style.color = '#ffffff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                        (e.currentTarget as HTMLElement).style.color = '#94a3b8';
                      }
                    }}
                  >
                    <Icon size={20} className="shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="truncate">{label}</span>
                        {item.count !== undefined && (
                          <span
                            className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)',
                              color: isActive ? '#ffffff' : '#64748b',
                            }}
                          >
                            {item.count}
                          </span>
                        )}
                      </>
                    )}

                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <span
                        className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-xl"
                        style={{ backgroundColor: '#1e293b', color: '#ffffff' }}
                      >
                        {label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-2 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={onLogout}
          className={`
            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium
            transition-colors
            ${collapsed ? 'justify-center px-2' : ''}
          `}
          style={{ color: '#94a3b8' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#f87171';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.05)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#94a3b8';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
          }}
          title={collapsed ? t('Logout', 'تسجيل الخروج', 'Déconnexion') : undefined}
        >
          <LogOut size={20} className="shrink-0" />
          {!collapsed && <span>{t('Logout', 'تسجيل الخروج', 'Déconnexion')}</span>}
        </button>
      </div>
    </aside>
  );
}
