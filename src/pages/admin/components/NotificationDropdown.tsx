// ============================================================================
// Tamazirtino — Admin Notification Dropdown
// Bell icon with unread badge, animated dropdown with glassmorphism,
// fallback mock data when Supabase table is unavailable.
// ============================================================================

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  ShoppingCart,
  XCircle,
  CheckCircle,
  Star,
  Info,
  CheckCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useSettings } from '../../../contexts/SettingsContext';
import {
  getAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
  deleteAdminNotification,
} from '../../../lib/supabase';
import type { AdminNotification, AdminNotificationType } from '../../../types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface NotificationDropdownProps {
  onNavigate: (tab: string) => void;
}

// ---------------------------------------------------------------------------
// No fallback mock notifications — show empty state when table is unavailable
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Icon + color mapping per notification type
// ---------------------------------------------------------------------------

const ICON_MAP: Record<AdminNotificationType, React.ElementType> = {
  new_booking: ShoppingCart,
  booking_cancelled: XCircle,
  booking_confirmed: CheckCircle,
  new_review: Star,
  system: Info,
};

const COLOR_MAP: Record<AdminNotificationType, string> = {
  new_booking: 'text-emerald-600 bg-emerald-50',
  booking_cancelled: 'text-red-500 bg-red-50',
  booking_confirmed: 'text-blue-500 bg-blue-50',
  new_review: 'text-amber-500 bg-amber-50',
  system: 'text-slate-500 bg-slate-100',
};

// ---------------------------------------------------------------------------
// Relative time helper
// ---------------------------------------------------------------------------

function relativeTime(dateStr: string, isAr: boolean): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.max(0, now - then);
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (isAr) {
    if (days > 0) return `\u0645\u0646\u0630 ${days} \u064A\u0648\u0645`;
    if (hours > 0) return `\u0645\u0646\u0630 ${hours} \u0633\u0627\u0639\u0629`;
    if (minutes > 0) return `\u0645\u0646\u0630 ${minutes} \u062F\u0642\u064A\u0642\u0629`;
    return '\u0627\u0644\u0622\u0646';
  }
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function NotificationDropdown({ onNavigate }: NotificationDropdownProps) {
  const { t, language, dir } = useSettings();
  const isRtl = dir === 'rtl';
  const isAr = language === 'ar';

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const useFallbackRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // -----------------------------------------------------------------------
  // Compute unread count
  // -----------------------------------------------------------------------
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  // -----------------------------------------------------------------------
  // Fetch notifications (with fallback to mock data)
  // -----------------------------------------------------------------------

  const fetchData = useCallback(async () => {
    try {
      const items = await getAdminNotifications();
      setNotifications(items);
      useFallbackRef.current = false;
    } catch {
      // Table doesn't exist or Supabase not configured -- show empty state
      if (!useFallbackRef.current) {
        setNotifications([]);
        useFallbackRef.current = true;
      }
    }
  }, []);

  // Initial fetch (deferred) + polling every 30s
  useEffect(() => {
    const initial = setTimeout(fetchData, 0);
    const interval = setInterval(fetchData, 30_000);
    return () => { clearTimeout(initial); clearInterval(interval); };
  }, [fetchData]);

  // Close on click outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open]);

  // -----------------------------------------------------------------------
  // Actions
  // -----------------------------------------------------------------------

  const handleToggle = () => {
    setOpen((prev) => !prev);
    if (!open) fetchData();
  };

  const handleClickNotification = async (n: AdminNotification) => {
    if (!n.is_read) {
      if (useFallbackRef.current) {
        // Update local state for mock data
        setNotifications((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)),
        );
      } else {
        try {
          await markAdminNotificationRead(n.id);
          setNotifications((prev) =>
            prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)),
          );
        } catch {
          // ignore
        }
      }
    }
    // Navigate to bookings tab if it's a booking notification
    if (n.type === 'new_booking' || n.type === 'booking_confirmed' || n.type === 'booking_cancelled') {
      onNavigate('bookings');
      setOpen(false);
    }
  };

  const handleMarkAllRead = async () => {
    setLoading(true);
    if (useFallbackRef.current) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } else {
      try {
        await markAllAdminNotificationsRead();
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      } catch {
        // ignore
      }
    }
    setLoading(false);
  };

  const handleDeleteNotification = async (e: React.MouseEvent, n: AdminNotification) => {
    e.stopPropagation();
    if (useFallbackRef.current) {
      setNotifications((prev) => prev.filter((item) => item.id !== n.id));
    } else {
      try {
        await deleteAdminNotification(n.id);
        setNotifications((prev) => prev.filter((item) => item.id !== n.id));
      } catch {
        // ignore
      }
    }
  };

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell button with unread badge */}
      <button
        onClick={handleToggle}
        className={[
          'relative p-2 rounded-lg transition-all duration-200',
          open
            ? 'bg-slate-100 text-slate-700'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
        ].join(' ')}
        aria-label={t('Notifications', '\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A', 'Notifications')}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5533] text-white text-[10px] font-bold ring-2 ring-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Animated dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={[
              'absolute top-full mt-2 w-[400px] max-w-[calc(100vw-2rem)]',
              'bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl',
              'border border-slate-200/60 overflow-hidden z-50',
              isRtl ? 'left-0' : 'right-0',
            ].join(' ')}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100/80">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-semibold text-slate-800">
                  {t('Notifications', '\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A', 'Notifications')}
                </h3>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-bold bg-[#FF5533] text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    disabled={loading}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#FF5533] hover:bg-[#FF5533]/10 transition-colors disabled:opacity-50"
                    title={t('Mark all as read', '\u062A\u0639\u064A\u064A\u0646 \u0627\u0644\u0643\u0644 \u0643\u0645\u0642\u0631\u0648\u0621', 'Tout marquer comme lu')}
                  >
                    <CheckCheck size={14} />
                    <span className="hidden sm:inline">{t('Mark all read', '\u062A\u0639\u064A\u064A\u0646 \u0627\u0644\u0643\u0644 \u0643\u0645\u0642\u0631\u0648\u0621', 'Tout marquer lu')}</span>
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  aria-label={t('Close notifications', 'إغلاق الإشعارات', 'Fermer les notifications')}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-[380px] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
              {notifications.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-slate-100 mb-3">
                    <Bell size={24} className="text-slate-300" />
                  </div>
                  <p className="text-sm font-medium text-slate-400">
                    {t('No notifications yet', '\u0644\u0627 \u062A\u0648\u062C\u062F \u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0628\u0639\u062F', 'Aucune notification pour l\'instant')}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    {t('You\'re all caught up!', '\u0623\u0646\u062A \u0645\u0637\u0644\u0639 \u0639\u0644\u0649 \u0643\u0644 \u0634\u064A\u0621!', 'Vous \u00eates \u00e0 jour !')}
                  </p>
                </div>
              ) : (
                notifications.map((n, index) => {
                  const Icon = ICON_MAP[n.type] || Info;
                  const colorClass = COLOR_MAP[n.type] || 'text-slate-500 bg-slate-100';

                  return (
                    <motion.button
                      key={n.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03, duration: 0.2 }}
                      onClick={() => handleClickNotification(n)}
                      className={[
                        'group flex items-start gap-3 w-full px-5 py-3.5 text-left transition-all duration-150',
                        'hover:bg-slate-50/80',
                        !n.is_read
                          ? isRtl
                            ? 'border-r-[3px] border-r-[#FF5533] bg-[#FF5533]/[0.03]'
                            : 'border-l-[3px] border-l-[#FF5533] bg-[#FF5533]/[0.03]'
                          : isRtl
                            ? 'border-r-[3px] border-r-transparent'
                            : 'border-l-[3px] border-l-transparent',
                        index < notifications.length - 1 ? 'border-b border-b-slate-100/60' : '',
                      ].join(' ')}
                    >
                      {/* Icon */}
                      <div className={`flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${colorClass}`}>
                        <Icon size={17} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={[
                          'text-[13px] leading-tight',
                          !n.is_read ? 'font-semibold text-slate-800' : 'font-medium text-slate-600',
                        ].join(' ')}>
                          {isAr ? n.title_ar : n.title_en}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {isAr ? n.message_ar : n.message_en}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1.5">
                          {relativeTime(n.created_at, isAr)}
                        </p>
                      </div>

                      {/* Right side: unread dot + delete */}
                      <div className="flex items-center gap-1.5 shrink-0 mt-1">
                        {!n.is_read && (
                          <span className="w-2 h-2 rounded-full bg-[#FF5533]" />
                        )}
                        <button
                          onClick={(e) => handleDeleteNotification(e, n)}
                          className="p-1 rounded-md text-slate-300 opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 transition-all duration-150"
                          title={t('Delete', '\u062D\u0630\u0641', 'Supprimer')}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </motion.button>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="flex items-center justify-center px-5 py-2.5 border-t border-slate-100/80 bg-slate-50/50">
                <button
                  onClick={() => {
                    onNavigate('bookings');
                    setOpen(false);
                  }}
                  className="text-xs font-medium text-[#FF5533] hover:text-[#FF5533]/80 transition-colors"
                >
                  {t('View all bookings', '\u0639\u0631\u0636 \u062C\u0645\u064A\u0639 \u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A', 'Voir toutes les réservations')}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
