// ============================================================================
// Tamazirtino — WhatsApp Floating Button
// Bilingual floating WhatsApp contact widget with RTL support
// ============================================================================

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../contexts/SettingsContext';

export default function WhatsAppFloat() {
  const { settings, t, dir } = useSettings();
  const [hovered, setHovered] = useState(false);
  const [showPing, setShowPing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowPing(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const phone = (settings.whatsapp_number as string) || (settings.contact_phone as string) || '+212000000000';
  // Strip any non-digit characters except leading +
  const cleanPhone = phone.replace(/[^\d+]/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone.replace('+', '')}`;

  const isRTL = dir === 'rtl';

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 1 }}
      className={`fixed bottom-6 z-40 flex flex-col items-center gap-1 ${
        isRTL ? 'left-6' : 'right-6'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="absolute -top-12 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-medium text-white shadow-lg"
          >
            {t('Chat on WhatsApp', 'تواصل عبر واتساب', 'Discuter sur WhatsApp')}
            {/* Tooltip arrow */}
            <div className="absolute left-1/2 -bottom-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('Chat on WhatsApp', 'تواصل عبر واتساب', 'Discuter sur WhatsApp')}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#FF5533] text-white shadow-lg transition-shadow hover:shadow-xl hover:shadow-[#FF5533]/25"
      >
        {/* Pulse ring — stops after 5 seconds */}
        {showPing && (
          <span className="absolute inset-0 animate-ping rounded-full bg-[#FF5533] opacity-20" />
        )}

        {/* WhatsApp SVG icon */}
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="relative h-7 w-7"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>

      {/* Label */}
      <span className="text-[10px] font-semibold text-gray-600 select-none">
        WhatsApp
      </span>
    </motion.div>
  );
}
