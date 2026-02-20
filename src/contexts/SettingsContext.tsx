// ============================================================================
// Tamazirtino — Settings Context
// Global settings, language support (English / Arabic / French), and currency
// ============================================================================

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { getSiteSettings } from '../lib/supabase';
import type { Language } from '../types';
import { useTranslation, type TranslationKey } from '../i18n';

// ---------------------------------------------------------------------------
// Currency helpers
// ---------------------------------------------------------------------------

/** Conversion rates from EUR (base) to target currency */
const EUR_CONVERSION_RATES: Record<string, number> = {
  EUR: 1,
  MAD: 10.98,
  USD: 1.09,
  GBP: 0.87,
};

const CURRENCY_SYMBOLS: Record<string, { symbol: string; position: 'before' | 'after' }> = {
  MAD: { symbol: 'MAD', position: 'after' },
  USD: { symbol: '$', position: 'before' },
  EUR: { symbol: '\u20AC', position: 'before' },
  GBP: { symbol: '\u00A3', position: 'before' },
};

/**
 * Build a price formatter that converts from EUR (base) to the selected
 * currency, then formats with the appropriate symbol.
 * When language is Arabic and currency is MAD, uses Arabic locale.
 */
function buildFormatPrice(currencyCode: string, language: Language) {
  const rate = EUR_CONVERSION_RATES[currencyCode] ?? 1;
  return (amountInEUR: number): string => {
    const converted = amountInEUR * rate;

    // Arabic locale for MAD
    if (currencyCode === 'MAD' && language === 'ar') {
      const formatted = converted.toLocaleString('ar-MA', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
      return `${formatted} \u062F.\u0645`;
    }

    const info = CURRENCY_SYMBOLS[currencyCode] || { symbol: currencyCode, position: 'after' };
    // Use 0 decimal places for EUR (base), 2 for others
    const fractionDigits = currencyCode === 'EUR' ? 0 : 2;
    const formatted = converted.toLocaleString(undefined, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    return info.position === 'before'
      ? `${info.symbol}${formatted}`
      : `${formatted} ${info.symbol}`;
  };
}

// ---------------------------------------------------------------------------
// Context shape
// ---------------------------------------------------------------------------

export interface SettingsContextValue {
  /** Current UI language (frontend) */
  language: Language;
  /** Switch to a different language */
  setLanguage: (lang: Language) => void;
  /** Translation helper — returns the string matching the active language */
  t: (en: string, ar: string, fr?: string) => string;
  /** Key-based translation helper — looks up a dot-notated key from JSON files */
  tk: (key: TranslationKey) => string;
  /** Site settings loaded from the database (key-value map) */
  settings: Record<string, string | number | boolean>;
  /** True while the initial settings fetch is in progress */
  loading: boolean;
  /** Re-fetch settings from the database */
  refreshSettings: () => Promise<void>;
  /** Text direction derived from the current language */
  dir: 'ltr' | 'rtl';
  /** Active currency code (e.g. 'MAD', 'USD', 'EUR', 'GBP') */
  currency: string;
  /** Switch to a different currency */
  setCurrency: (code: string) => void;
  /** Format a price (in MAD) using the active currency with conversion */
  formatPrice: (amount: number) => string;
  /** Just the currency symbol/code for inline usage */
  currencySymbol: string;
}

// eslint-disable-next-line react-refresh/only-export-components
export const SettingsContext = createContext<SettingsContextValue | undefined>(
  undefined,
);

// ---------------------------------------------------------------------------
// Local-storage keys
// ---------------------------------------------------------------------------
const LANGUAGE_STORAGE_KEY = 'tamazirtino_language';
const CURRENCY_STORAGE_KEY = 'tamazirtino_currency';

const VALID_CURRENCIES = ['MAD', 'EUR', 'USD', 'GBP'];

function getPersistedLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'ar' || stored === 'en' || stored === 'fr') return stored;
  } catch {
    // SSR or storage unavailable — fall back silently
  }
  return 'en';
}

function persistLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore write failures
  }
}

function getPersistedCurrency(): string | null {
  try {
    const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (stored && VALID_CURRENCIES.includes(stored)) return stored;
  } catch {
    // fall back silently
  }
  return null;
}

function persistCurrency(code: string): void {
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
  } catch {
    // Ignore write failures
  }
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface SettingsProviderProps {
  children: ReactNode;
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [language, setLanguageState] = useState<Language>(getPersistedLanguage);
  const [settings, setSettings] = useState<Record<string, string | number | boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);

  // Derived direction
  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';

  // Translation helper (inline en/ar — backward compatible)
  const t = useCallback(
    (en: string, ar: string, fr?: string): string => {
      if (language === 'ar') return ar;
      if (language === 'fr') return fr ?? en;
      return en;
    },
    [language],
  );

  // Key-based translation helper (JSON files)
  const { tk } = useTranslation(language);

  // Language setter that also persists
  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    persistLanguage(lang);
  }, []);

  // Fetch settings from DB (simple direct call — getSiteSettings has its own cache)
  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSiteSettings();
      setSettings(data as Record<string, string | number | boolean>);
    } catch (err: unknown) {
      // Ignore abort errors (happens on React StrictMode double-mount or navigation)
      const e = err instanceof Error ? err : null;
      if (e?.name === 'AbortError' || e?.message?.includes('aborted') || e?.message?.includes('AbortError')) return;
      console.error('[SettingsContext] Failed to load site settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Apply default_frontend_language from DB when no user preference exists
  useEffect(() => {
    if (loading) return;
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    const dbLang = settings?.default_frontend_language;
    if (!stored && dbLang) {
      setLanguage(dbLang as Language);
    }
  }, [loading, settings, setLanguage]);

  // Keep <html> attributes in sync with language
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('lang', language);
    html.setAttribute('dir', dir);
  }, [language, dir]);

  // Keep document <head> meta tags in sync with settings
  useEffect(() => {
    // Helper to safely read a setting as string
    const str = (key: string): string | undefined => {
      const v = settings[key];
      return typeof v === 'string' ? v : undefined;
    };

    // --- Title ---
    const title = str('default_meta_title') || str('site_name');
    if (title) {
      document.title = title;
    }

    // Helper: update or create a <meta> tag
    const setMeta = (attr: string, key: string, content: string | undefined) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // --- Description ---
    const description = str('default_meta_description') || str('site_description');
    setMeta('name', 'description', description);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:description', description);

    // --- Keywords ---
    if (settings.default_meta_keywords) {
      const keywords = Array.isArray(settings.default_meta_keywords)
        ? (settings.default_meta_keywords as string[]).join(', ')
        : String(settings.default_meta_keywords);
      setMeta('name', 'keywords', keywords);
    }

    // --- OG Title ---
    setMeta('property', 'og:title', title);
    setMeta('name', 'twitter:title', title);

    // --- OG Image ---
    if (settings.og_image) {
      setMeta('property', 'og:image', str('og_image'));
      setMeta('name', 'twitter:image', str('og_image'));
    }

    // --- OG Site Name ---
    if (settings.site_name) {
      setMeta('property', 'og:site_name', str('site_name'));
    }

    // --- OG URL (set to current page) ---
    setMeta('property', 'og:url', window.location.href);
  }, [settings]);

  // Currency — user-selectable, persisted in localStorage, falls back to DB default
  const [currencyState, setCurrencyState] = useState<string>(
    () => getPersistedCurrency() || 'EUR',
  );

  // Once settings load, apply DB default if user hasn't chosen yet
  useEffect(() => {
    if (loading) return;
    const persisted = getPersistedCurrency();
    const dbCurrency = settings?.default_currency as string | undefined;
    if (!persisted && dbCurrency && VALID_CURRENCIES.includes(dbCurrency)) {
      setCurrencyState(dbCurrency);
    }
  }, [loading, settings]);

  const setCurrency = useCallback((code: string) => {
    if (VALID_CURRENCIES.includes(code)) {
      setCurrencyState(code);
      persistCurrency(code);
    }
  }, []);

  const currency = currencyState;
  const formatPrice = useMemo(() => buildFormatPrice(currency, language), [currency, language]);
  const currencyInfo = CURRENCY_SYMBOLS[currency] || { symbol: currency, position: 'after' };
  const currencySymbol = currencyInfo.symbol;

  const value: SettingsContextValue = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      tk,
      settings,
      loading,
      refreshSettings,
      dir,
      currency,
      setCurrency,
      formatPrice,
      currencySymbol,
    }),
    [
      language,
      setLanguage,
      t,
      tk,
      settings,
      loading,
      refreshSettings,
      dir,
      currency,
      setCurrency,
      formatPrice,
      currencySymbol,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a <SettingsProvider>.');
  }
  return context;
}
