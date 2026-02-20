import { useState } from 'react';
import { Search, Bell, Menu, User, Globe, X } from 'lucide-react';
import { useSettings } from '../../../contexts/SettingsContext';

interface AdminHeaderProps {
  title: string;
  onMenuToggle: () => void;
}

export default function AdminHeader({ title, onMenuToggle }: AdminHeaderProps) {
  const { language, setLanguage, t } = useSettings();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header
      className="sticky top-0 z-30 shrink-0"
      style={{
        height: 64,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
      }}
    >
      <div
        className="h-full"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 24,
          paddingRight: 24,
        }}
      >
        {/* Left side - Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <button
            onClick={onMenuToggle}
            className="lg:hidden"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            aria-label={t('Toggle menu', 'القائمة', 'Basculer le menu')}
          >
            <Menu size={20} style={{ color: '#6b7280' }} />
          </button>
          <h1
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: '#111827',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </h1>
        </div>

        {/* Right side actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {/* Search */}
          {searchOpen ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9ca3af',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('Search...', 'بحث...', 'Rechercher...')}
                  autoFocus
                  dir="ltr"
                  style={{
                    width: 220,
                    paddingLeft: 36,
                    paddingRight: 12,
                    paddingTop: 8,
                    paddingBottom: 8,
                    borderRadius: 8,
                    border: '1px solid #e5e7eb',
                    backgroundColor: '#f9fafb',
                    fontSize: 14,
                    color: '#374151',
                    outline: 'none',
                  }}
                />
              </div>
              <button
                onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  color: '#9ca3af',
                }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
              }}
              aria-label={t('Search', 'بحث', 'Rechercher')}
            >
              <Search size={20} style={{ color: '#6b7280' }} />
            </button>
          )}

          {/* Separator */}
          <div style={{ width: 1, height: 24, backgroundColor: '#e5e7eb', marginLeft: 4, marginRight: 4 }} />

          {/* Language toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              height: 36,
              paddingLeft: 12,
              paddingRight: 12,
              borderRadius: 8,
              border: '1px solid #e5e7eb',
              backgroundColor: '#f9fafb',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 700,
              color: '#4b5563',
              flexShrink: 0,
            }}
            aria-label={t('Switch language', 'تغيير اللغة', 'Changer la langue')}
          >
            <Globe size={14} />
            <span>{language === 'en' ? 'AR' : 'EN'}</span>
          </button>

          {/* Separator */}
          <div style={{ width: 1, height: 24, backgroundColor: '#e5e7eb', marginLeft: 4, marginRight: 4 }} />

          {/* Notifications bell */}
          <button
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            aria-label={t('Notifications', 'الإشعارات', 'Notifications')}
          >
            <Bell size={20} style={{ color: '#6b7280' }} />
            <span
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 8,
                height: 8,
                backgroundColor: '#FF5533',
                borderRadius: '50%',
                border: '2px solid #ffffff',
              }}
            />
          </button>

          {/* Separator */}
          <div style={{ width: 1, height: 24, backgroundColor: '#e5e7eb', marginLeft: 4, marginRight: 4 }} />

          {/* Admin avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: 'rgba(255,85,51,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <User size={18} style={{ color: '#FF5533' }} />
            </div>
            <div className="hidden lg:block">
              <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0, lineHeight: 1.3 }}>
                {t('Admin', 'المسؤول', 'Admin')}
              </p>
              <p style={{ fontSize: 11, color: '#9ca3af', margin: 0, lineHeight: 1.3 }}>
                admin@tamazirtino.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
