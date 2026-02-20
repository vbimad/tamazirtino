// ============================================================================
// CurrencySelector — compact dropdown for multi-currency switching
// ============================================================================

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Banknote } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface CurrencyOption {
  code: string;
  flag: string;
  label: string;
}

const CURRENCIES: CurrencyOption[] = [
  { code: 'MAD', flag: '\uD83C\uDDF2\uD83C\uDDE6', label: 'MAD' },
  { code: 'EUR', flag: '\uD83C\uDDEA\uD83C\uDDFA', label: 'EUR' },
  { code: 'USD', flag: '\uD83C\uDDFA\uD83C\uDDF8', label: 'USD' },
  { code: 'GBP', flag: '\uD83C\uDDEC\uD83C\uDDE7', label: 'GBP' },
];

interface CurrencySelectorProps {
  /** Use light text for dark backgrounds (e.g. hero section) */
  variant?: 'light' | 'dark';
}

export const CurrencySelector = React.memo(function CurrencySelector({ variant = 'dark' }: CurrencySelectorProps) {
  const { currency, setCurrency, t } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const isLight = variant === 'light';

  return (
    <div className="relative" ref={ref}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors shadow-lg ${
          isLight
            ? 'bg-[#FF5533] hover:bg-[#e84a2a] text-white shadow-[#FF5533]/25'
            : 'bg-[#FF5533] hover:bg-[#e84a2a] text-white shadow-[#FF5533]/25'
        }`}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        aria-label={t('Select currency', '\u0627\u062E\u062A\u064A\u0627\u0631 \u0627\u0644\u0639\u0645\u0644\u0629', 'Choisir la devise')}
        title={selected.label}
      >
        <Banknote className="w-4 h-4" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.15, type: 'spring', stiffness: 500, damping: 30 }}
            className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 overflow-hidden"
          >
            {/* Top accent */}
            <motion.div
              className="h-[2px] bg-gradient-to-r from-transparent via-[#FF5533] to-transparent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.3 }}
            />
            {CURRENCIES.map((option) => {
              const isActive = option.code === currency;
              return (
                <motion.button
                  key={option.code}
                  onClick={() => {
                    setCurrency(option.code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#FF5533]/5 text-[#FF5533] font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.1 }}
                >
                  <span className="text-base leading-none">{option.flag}</span>
                  <span>{option.label}</span>
                  {isActive && (
                    <motion.div
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-[#FF5533]"
                      layoutId="currency-active-dot"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
