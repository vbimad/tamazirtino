import { useState, useRef, useEffect, useMemo } from 'react';
import { Globe, User, Menu, X, Heart, LogOut, Calendar, ChevronDown } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../contexts/SettingsContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { CurrencySelector } from './CurrencySelector';
import logoImage from '@/assets/tamazirtino-logo.webp';

const LANG_OPTIONS = [
  { code: 'en' as const, flag: '\u{1F1EC}\u{1F1E7}', label: 'English', abbr: 'EN' },
  { code: 'fr' as const, flag: '\u{1F1EB}\u{1F1F7}', label: 'Fran\u00e7ais', abbr: 'FR' },
  { code: 'ar' as const, flag: '\u{1F1F8}\u{1F1E6}', label: '\u0627\u0644\u0639\u0631\u0628\u064A\u0629', abbr: 'AR' },
];

export function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const { t, tk, language, setLanguage, settings } = useSettings();
  const { wishlistCount } = useWishlist();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  // Check if a nav link is active (handles nested routes like /blog/some-post)
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    }
    if (isUserDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isUserDropdownOpen]);

  // Close language dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangDropdownOpen(false);
      }
    }
    if (isLangDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isLangDropdownOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleSignOut = async () => {
    setIsUserDropdownOpen(false);
    setIsMobileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  const currentLang = LANG_OPTIONS.find((l) => l.code === language) || LANG_OPTIONS[0];

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  const navLinks = useMemo(() => [
    { to: '/about', label: tk('nav.about') },
    { to: '/contact', label: tk('nav.contact') },
    { to: '/blog', label: tk('nav.blog') },
    { to: '/faq', label: tk('nav.faq') },
    { to: '/group-booking', label: tk('nav.group_booking') },
  ], [tk]);

  return (
    <>
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-[#FF5533] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
    >
      {t('Skip to main content', 'تخطي إلى المحتوى الرئيسي', 'Aller au contenu principal')}
    </a>
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link to="/">
            <motion.div
              className="flex items-center relative group"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              <img
                src={logoImage}
                alt={(settings.site_name as string) || 'Tamazirtino'}
                className="h-28 sm:h-36 w-auto transition-[filter] duration-300 drop-shadow-none group-hover:drop-shadow-[0_4px_8px_rgba(255,85,51,0.3)]"
              />
            </motion.div>
            </Link>
          </div>

          {/* Nav Links (Desktop) */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm transition-all duration-300 hover:-translate-y-0.5 ${
                    active
                      ? 'text-[#FF5533] font-semibold'
                      : 'text-gray-700 hover:text-[#FF5533] font-medium'
                  }`}
                  {...(active ? { 'aria-current': 'page' as const } : {})}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <Link
              to="/wishlist"
              className="relative hidden md:flex items-center justify-center text-gray-700 hover:text-[#FF5533] transition-all duration-300 hover:scale-110 hover:-translate-y-0.5"
              aria-label={tk('nav.my_wishlist')}
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#FF5533] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <div className="hidden md:block">
              <CurrencySelector variant="dark" />
            </div>
            {/* Language Selector (Desktop) */}
            <div className="relative hidden md:block" ref={langDropdownRef}>
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 text-gray-700 hover:text-gray-900 text-sm transition-all duration-300 hover:scale-105"
                aria-label="Switch language"
                aria-expanded={isLangDropdownOpen}
              >
                <Globe className="w-4 h-4 text-[#FF5533]" />
                <span className="font-medium">{currentLang.abbr}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isLangDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50"
                  >
                    {LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        onClick={() => { setLanguage(opt.code); setIsLangDropdownOpen(false); }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition ${
                          language === opt.code
                            ? 'text-[#FF5533] bg-orange-50/60 font-semibold'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-base">{opt.flag}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Button (Desktop) */}
            {user ? (
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 text-gray-700 hover:text-gray-900 text-sm transition-all duration-300 hover:scale-105"
                >
                  <div className="w-8 h-8 rounded-full bg-[#FF5533] flex items-center justify-center text-white text-xs font-bold">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.full_name || 'User avatar'} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <span className="max-w-[100px] truncate">{user.full_name || user.email.split('@')[0]}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isUserDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50"
                    >
                      <div className="px-3 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900 truncate">{user.full_name || user.email}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        {tk('nav.my_account')}
                      </Link>
                      <Link
                        to="/account"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                      >
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {tk('nav.my_bookings')}
                      </Link>
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full transition"
                        >
                          <LogOut className="w-4 h-4" />
                          {tk('nav.sign_out')}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:flex items-center gap-2 text-gray-700 hover:text-gray-900 text-sm transition-all duration-300 hover:scale-110 hover:-translate-y-0.5"
              >
                <User className="w-4 h-4 text-[#FF5533]" />
                <span>{tk('nav.sign_in')}</span>
              </Link>
            )}

            {/* Wishlist icon (mobile) */}
            <Link
              to="/wishlist"
              className="relative md:hidden flex items-center justify-center text-gray-700 hover:text-[#FF5533] transition-colors p-2"
              aria-label={tk('nav.my_wishlist')}
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-[#FF5533] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Full screen overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-16 bg-white z-50 overflow-y-auto animate-[fadeIn_0.2s_ease-out]">
            <div className="flex flex-col gap-1 px-4 py-6">
              {navLinks.map((link) => {
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-base py-3 px-2 min-h-[44px] flex items-center transition-colors ${
                      active
                        ? 'text-[#FF5533] font-semibold'
                        : 'text-gray-700 hover:text-[#FF5533] font-medium'
                    }`}
                    {...(active ? { 'aria-current': 'page' as const } : {})}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 text-gray-700 hover:text-[#FF5533] text-base font-medium py-3 px-2 min-h-[44px] transition-colors"
              >
                <Heart className="w-5 h-5 text-[#FF5533]" />
                <span>{tk('nav.my_wishlist')}</span>
                {wishlistCount > 0 && (
                  <span className="bg-[#FF5533] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center leading-none">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              {/* Language options (mobile) */}
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => { setLanguage(opt.code); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 text-base py-3 px-2 min-h-[44px] transition-colors ${
                    language === opt.code
                      ? 'text-[#FF5533] font-semibold'
                      : 'text-gray-700 hover:text-gray-900'
                  }`}
                >
                  {language === opt.code ? (
                    <Globe className="w-5 h-5 text-[#FF5533]" />
                  ) : (
                    <span className="w-5 h-5 flex items-center justify-center text-base">{opt.flag}</span>
                  )}
                  <span>{opt.label}</span>
                </button>
              ))}
              <div className="py-3 px-2 min-h-[44px] flex items-center">
                <CurrencySelector variant="dark" />
              </div>

              {/* Auth section (mobile) */}
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-gray-700 hover:text-[#FF5533] text-base font-medium py-3 px-2 min-h-[44px] transition-colors"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#FF5533] flex items-center justify-center text-white text-[10px] font-bold">
                      {initials}
                    </div>
                    <span>{tk('nav.my_account')}</span>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 text-red-600 hover:text-red-700 text-base py-3 px-2 min-h-[44px] transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>{tk('nav.sign_out')}</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 text-gray-700 hover:text-gray-900 text-base py-3 px-2 min-h-[44px] transition-colors"
                >
                  <User className="w-5 h-5 text-[#FF5533]" />
                  <span>{tk('nav.sign_in')}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
    </>
  );
}
