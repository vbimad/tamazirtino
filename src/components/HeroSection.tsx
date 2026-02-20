import { Globe, User, Menu, X, Heart, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import tamazirtinoLogo from '@/assets/tamazirtino-logo.webp';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';
import { CurrencySelector } from './CurrencySelector';
import FluidReveal from './FluidReveal';
import AnimatedLines from './AnimatedLines';

const LANG_OPTIONS = [
  { code: 'en' as const, flag: '\u{1F1EC}\u{1F1E7}', label: 'English', abbr: 'EN' },
  { code: 'fr' as const, flag: '\u{1F1EB}\u{1F1F7}', label: 'Fran\u00e7ais', abbr: 'FR' },
  { code: 'ar' as const, flag: '\u{1F1F8}\u{1F1E6}', label: '\u0627\u0644\u0639\u0631\u0628\u064A\u0629', abbr: 'AR' },
];

/* ═══════════════════════════════════════════════════════════════════ */
/*  Main Hero Section                                                 */
/* ═══════════════════════════════════════════════════════════════════ */
export function HeroSection() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const { tk, language, setLanguage } = useSettings();
  const { user } = useAuth();
  const { wishlistCount } = useWishlist();
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const currentLang = LANG_OPTIONS.find((l) => l.code === language) || LANG_OPTIONS[0];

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

  return (
    <section className="relative h-[100vh] flex flex-col z-20 overflow-hidden">
      {/* ═══════ Fluid Reveal Background ═══════ */}
      <FluidReveal />

      {/* ═══════ Animated Lines Overlay ═══════ */}
      <AnimatedLines />

      {/* ═══════ Dark Overlay for readability ═══════ */}
      <div className="absolute inset-0 bg-black/30 z-[2] pointer-events-none" />

      {/* ══════════ Navigation Bar ══════════ */}
      <nav className="relative z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center relative">
              <img
                src={tamazirtinoLogo}
                alt="Tamazirtino"
                className="h-36 sm:h-40 lg:h-48 w-auto mt-4 sm:mt-6 logo-soft-glow"
                style={{ isolation: 'isolate', transform: 'translateX(-3cm)' }}
              />
            </Link>

            {/* Desktop right side */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                to="/wishlist"
                className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#FF5533] hover:bg-[#e84a2a] text-white transition-all duration-300 hover:scale-110 shadow-lg shadow-[#FF5533]/25"
                aria-label={tk('nav.my_wishlist')}
              >
                <Heart className="w-4 h-4" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-white text-[#FF5533] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <CurrencySelector variant="light" />
              <div className="relative" ref={langDropdownRef}>
                <motion.button
                  onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                  className="flex items-center gap-1.5 h-10 px-3 rounded-full bg-[#FF5533] hover:bg-[#e84a2a] text-white transition-colors shadow-lg shadow-[#FF5533]/25"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  aria-label="Switch language"
                  aria-expanded={isLangDropdownOpen}
                >
                  <Globe className="w-4 h-4" />
                  <span className="text-xs font-semibold">{currentLang.abbr}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
                </motion.button>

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

              {user ? (
                <Link to="/account">
                  <motion.button
                    className="flex items-center gap-2 px-5 py-2.5 bg-white/15 backdrop-blur-md border border-white/30 text-white rounded-full font-semibold shadow-lg hover:shadow-xl hover:bg-white/25 transition-colors"
                    whileHover={{ scale: 1.05, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold">
                      {user.full_name ? user.full_name[0].toUpperCase() : user.email[0].toUpperCase()}
                    </div>
                    <span className="max-w-[120px] truncate">{user.full_name || user.email.split('@')[0]}</span>
                  </motion.button>
                </Link>
              ) : (
                <Link to="/login">
                  <motion.button
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#FF5533] hover:bg-[#e84a2a] text-white rounded-full font-semibold shadow-lg shadow-[#FF5533]/25 hover:shadow-xl transition-colors"
                    whileHover={{ scale: 1.05, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <User className="w-5 h-5" />
                    <span>{tk('hero.sign_in')}</span>
                  </motion.button>
                </Link>
              )}
            </div>

            {/* Mobile wishlist + menu */}
            <div className="flex items-center gap-2 md:hidden">
              <Link
                to="/wishlist"
                className="relative flex items-center justify-center text-white hover:text-white/80 transition-colors p-2"
                aria-label={tk('nav.my_wishlist')}
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-white text-[#FF5533] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-white"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <motion.div
              className="md:hidden py-4 border-t border-white/20"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex flex-col gap-4">
                <Link to="/wishlist" className="flex items-center gap-2 text-white hover:text-white/90 text-sm">
                  <Heart className="w-4 h-4" />
                  <span>{tk('nav.my_wishlist')}</span>
                  {wishlistCount > 0 && (
                    <span className="bg-white text-[#FF5533] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center leading-none">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <CurrencySelector variant="light" />
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    onClick={() => { setLanguage(opt.code); setIsMobileMenuOpen(false); }}
                    className={`flex items-center gap-2 text-sm ${
                      language === opt.code
                        ? 'text-[#FF5533] font-semibold'
                        : 'text-white hover:text-white/90'
                    }`}
                  >
                    {language === opt.code ? (
                      <Globe className="w-4 h-4 text-[#FF5533]" />
                    ) : (
                      <span className="w-4 h-4 flex items-center justify-center text-sm">{opt.flag}</span>
                    )}
                    <span>{opt.label}</span>
                  </button>
                ))}
                {user ? (
                  <Link to="/account" className="flex items-center gap-2 text-white hover:text-white/90 text-sm">
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold">
                      {user.full_name ? user.full_name[0].toUpperCase() : user.email[0].toUpperCase()}
                    </div>
                    <span>{user.full_name || user.email.split('@')[0]}</span>
                  </Link>
                ) : (
                  <Link to="/login" className="flex items-center gap-2 text-white hover:text-white/90 text-sm">
                    <User className="w-4 h-4" />
                    <span>{tk('hero.sign_in')}</span>
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* ══════════ Hero Content — Centered ══════════ */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 px-4 sm:px-6 lg:px-8 pb-16 pt-4">
        {/* Title */}
        <motion.h1
          className="text-4xl md:text-6xl lg:text-7xl font-bold text-white text-center mb-4 leading-tight drop-shadow-2xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Best Morocco Travel Planner
        </motion.h1>

        {/* Subtitle with fire effect */}
        <motion.p
          className="text-xl md:text-2xl lg:text-3xl text-white/90 drop-shadow-lg font-light text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          Everything in <span className="font-bold white-fire-text" data-text="60 Seconds">60 Seconds</span>
        </motion.p>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0 z-[5]">
        <svg viewBox="0 0 1440 60" fill="none" className="w-full h-auto" preserveAspectRatio="none">
          <path d="M0 60V30C240 0 480 0 720 15C960 30 1200 30 1440 15V60H0Z" fill="white" />
        </svg>
      </div>
    </section>
  );
}
