// ============================================================================
// Tamazirtino — i18n Translation System
// JSON-based translations with typed key lookup
// ============================================================================

import en from './en.json';
import ar from './ar.json';
import fr from './fr.json';
import { useCallback } from 'react';
import type { Language } from '../types';

// ---------------------------------------------------------------------------
// Translation maps
// ---------------------------------------------------------------------------

export const translations = { en, ar, fr } as const;

// ---------------------------------------------------------------------------
// Deep key path type utility
// e.g. "nav.home" | "hero.title_line1" | ...
// ---------------------------------------------------------------------------

type NestedKeyOf<T, Prefix extends string = ''> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object
        ? NestedKeyOf<T[K], `${Prefix}${K}.`>
        : `${Prefix}${K}`;
    }[keyof T & string]
  : never;

export type TranslationKey = NestedKeyOf<typeof en>;

// ---------------------------------------------------------------------------
// Runtime key resolver — walks the nested object by dot-separated path
// ---------------------------------------------------------------------------

function resolve(obj: Record<string, unknown>, path: string): string {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return path;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : path;
}

// ---------------------------------------------------------------------------
// Hook: useTranslation
// Returns a `tk` function that accepts a dot-notated key and resolves from
// the JSON translation files for the given language.
// ---------------------------------------------------------------------------

export function useTranslation(language: Language) {
  const tk = useCallback(
    (key: TranslationKey): string => {
      const dict = translations[language] ?? translations.en;
      return resolve(dict as Record<string, unknown>, key);
    },
    [language],
  );

  return { tk };
}
