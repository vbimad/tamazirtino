// ============================================================================
// Tamazirtino — Promotional Popup
// Reads promo settings from the admin dashboard and displays a timed modal
// Display modes: always, once_per_session, once_per_visitor
// ============================================================================

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Gift, Copy, Check } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { setPromoPopupVisible } from '../lib/popupState';

const SESSION_KEY = 'tamazirtino_promo_shown';
const VISITOR_KEY = 'tamazirtino_promo_shown_visitor';

export default function PromoPopup() {
  const { settings, t, dir } = useSettings();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const isRTL = dir === 'rtl';

  const isActive = settings.promo_active === 'true' || settings.promo_active === true;
  const delaySeconds = Number(settings.promo_show_delay) || 5;
  const displayMode = (settings.promo_display_mode as string) || 'once_per_session';

  useEffect(() => {
    if (!isActive) return;

    // Check if popup should be blocked based on display mode
    if (displayMode === 'once_per_session') {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } else if (displayMode === 'once_per_visitor') {
      if (localStorage.getItem(VISITOR_KEY)) return;
    }
    // 'always' → no blocking, show every page load

    const timer = setTimeout(() => {
      setVisible(true);

      // Mark as shown based on mode
      if (displayMode === 'once_per_session') {
        sessionStorage.setItem(SESSION_KEY, '1');
      } else if (displayMode === 'once_per_visitor') {
        localStorage.setItem(VISITOR_KEY, '1');
      }
    }, delaySeconds * 1000);

    return () => clearTimeout(timer);
  }, [isActive, delaySeconds, displayMode]);

  // Track visibility so GroupBookingPopup can avoid stacking
  useEffect(() => {
    setPromoPopupVisible(visible);
    return () => { setPromoPopupVisible(false); };
  }, [visible]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVisible(false);
    };
    if (visible) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [visible]);

  const close = useCallback(() => setVisible(false), []);

  const handleOverlayClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) close();
    },
    [close],
  );

  const handleCopy = useCallback(() => {
    const code = (settings.promo_discount_code as string) || '';
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }, [settings.promo_discount_code]);

  // Read bilingual content
  const title = t(
    (settings.promo_title_en as string) || 'Special Offer!',
    (settings.promo_title_ar as string) || 'عرض خاص!',
  );
  const description = t(
    (settings.promo_description_en as string) || '',
    (settings.promo_description_ar as string) || '',
  );
  const discountCode = (settings.promo_discount_code as string) || '';

  // Don't render anything when promo is not active
  if (!isActive) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="promo-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={handleOverlayClick}
          dir={dir}
        >
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 30 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden"
          >
            {/* Top decorative bar */}
            <div className="h-2 w-full bg-gradient-to-r from-[#FF5533] to-[#FF8866]" />

            {/* Close button */}
            <button
              onClick={close}
              className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700`}
              aria-label={t('Close', 'إغلاق', 'Fermer')}
            >
              <X size={18} />
            </button>

            {/* Body */}
            <div className="px-6 pb-6 pt-5 text-center">
              {/* Icon */}
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF5533]/10">
                <Gift size={32} className="text-[#FF5533]" />
              </div>

              {/* Title */}
              <h2 className="mb-2 text-2xl font-bold text-gray-900">{title}</h2>

              {/* Description */}
              {description && (
                <p className="mb-5 text-sm leading-relaxed text-gray-600">{description}</p>
              )}

              {/* Discount code */}
              {discountCode && (
                <div className="mb-5">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                    {t('Your discount code', 'رمز الخصم الخاص بك', 'Votre code de réduction')}
                  </p>
                  <div className="mx-auto flex max-w-xs items-center gap-2 rounded-xl border-2 border-dashed border-[#FF5533]/30 bg-[#FF5533]/5 px-4 py-3">
                    <span className="flex-1 text-center font-mono text-lg font-bold tracking-widest text-[#FF5533]">
                      {discountCode}
                    </span>
                    <button
                      onClick={handleCopy}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF5533] text-white transition-colors hover:bg-[#E6442A]"
                      aria-label={t('Copy code', 'نسخ الرمز', 'Copier le code')}
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                  {copied && (
                    <p className="mt-2 text-xs font-medium text-green-600">
                      {t('Copied!', 'تم النسخ!', 'Copié !')}
                    </p>
                  )}
                </div>
              )}

              {/* CTA → navigate to tours */}
              <button
                onClick={() => {
                  close();
                  navigate('/tours');
                }}
                className="w-full rounded-xl bg-[#FF5533] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E6442A]"
              >
                {t('Book Now & Save', 'احجز الآن ووفّر', 'Réservez et économisez')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
