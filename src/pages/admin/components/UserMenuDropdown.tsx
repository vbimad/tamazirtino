import { useState, useEffect, useRef } from 'react';
import { Settings, Eye, LogOut } from 'lucide-react';
import { useSettings } from '../../../contexts/SettingsContext';
import { adminAuth } from '../../../lib/adminAuth';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface UserMenuDropdownProps {
  onLogout: () => void;
  onNavigate: (tab: string) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function UserMenuDropdown({ onLogout, onNavigate }: UserMenuDropdownProps) {
  const { t, dir } = useSettings();
  const isRtl = dir === 'rtl';

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('admin@tamazirtino.com');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch admin email asynchronously (getSession returns a Promise)
  useEffect(() => {
    let cancelled = false;
    adminAuth.getSession().then((session) => {
      if (!cancelled && session?.email) {
        setEmail(session.email);
      }
    });
    return () => { cancelled = true; };
  }, []);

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

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar button */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#FF5533] to-[#FF7755] text-white text-sm font-bold shadow-md shadow-[#FF5533]/20 hover:shadow-lg hover:shadow-[#FF5533]/30 transition-all duration-200"
        aria-label={t('User menu', 'قائمة المستخدم', 'Menu utilisateur')}
      >
        A
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className={[
            'absolute top-full mt-2 w-64 bg-white rounded-xl shadow-xl',
            'border border-slate-200/80 overflow-hidden z-50',
            isRtl ? 'left-0' : 'right-0',
          ].join(' ')}
        >
          {/* User info header */}
          <div className="px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[#FF5533] to-[#FF7755] text-white text-sm font-bold shrink-0">
                A
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {t('Admin', 'المسؤول', 'Admin')}
                </p>
                <p className="text-xs text-slate-500 truncate">{email}</p>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <button
              onClick={() => {
                onNavigate('settings');
                setOpen(false);
              }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150"
            >
              <Settings size={16} className="text-slate-400 shrink-0" />
              <span>{t('Settings', 'الإعدادات', 'Paramètres')}</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150"
              onClick={() => setOpen(false)}
            >
              <Eye size={16} className="text-slate-400 shrink-0" />
              <span>{t('View Website', 'عرض الموقع', 'Voir le site')}</span>
            </a>
          </div>

          {/* Logout */}
          <div className="border-t border-slate-100 py-1">
            <button
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
            >
              <LogOut size={16} className="shrink-0" />
              <span>{t('Logout', 'تسجيل الخروج', 'Déconnexion')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
