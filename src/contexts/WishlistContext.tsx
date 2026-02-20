// ============================================================================
// Tamazirtino — Wishlist Context
// Manages a localStorage-persisted wishlist of tours & attractions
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
import { toast } from 'sonner';
import { useSettings } from './SettingsContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WishlistItem {
  id: string;
  type: 'tour' | 'attraction' | 'destination';
  slug: string;
  title_en: string;
  title_ar: string;
  image: string;
  price: number;
  addedAt: number;
}

interface WishlistContextValue {
  wishlist: WishlistItem[];
  wishlistCount: number;
  addToWishlist: (item: Omit<WishlistItem, 'addedAt'>) => void;
  removeFromWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  toggleWishlist: (item: Omit<WishlistItem, 'addedAt'>) => void;
  clearWishlist: () => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'tamazirtino_wishlist';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function loadWishlist(): WishlistItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}

function saveWishlist(items: WishlistItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore write failures
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface WishlistProviderProps {
  children: ReactNode;
}

export function WishlistProvider({ children }: WishlistProviderProps) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>(loadWishlist);
  const { t } = useSettings();

  // Persist whenever wishlist changes
  useEffect(() => {
    saveWishlist(wishlist);
  }, [wishlist]);

  const addToWishlist = useCallback(
    (item: Omit<WishlistItem, 'addedAt'>) => {
      setWishlist((prev) => {
        if (prev.some((w) => w.id === item.id)) return prev;
        return [...prev, { ...item, addedAt: Date.now() }];
      });
      toast.success(t('Added to wishlist', 'تمت الإضافة إلى المفضلات', 'Ajout\u00e9 aux favoris'));
    },
    [t],
  );

  const removeFromWishlist = useCallback(
    (id: string) => {
      setWishlist((prev) => prev.filter((w) => w.id !== id));
      toast.success(t('Removed from wishlist', 'تمت الإزالة من المفضلات', 'Retir\u00e9 des favoris'));
    },
    [t],
  );

  const isInWishlist = useCallback(
    (id: string) => wishlist.some((w) => w.id === id),
    [wishlist],
  );

  const toggleWishlist = useCallback(
    (item: Omit<WishlistItem, 'addedAt'>) => {
      if (wishlist.some((w) => w.id === item.id)) {
        removeFromWishlist(item.id);
      } else {
        addToWishlist(item);
      }
    },
    [wishlist, addToWishlist, removeFromWishlist],
  );

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    toast.success(t('Wishlist cleared', 'تم مسح المفضلات', 'Favoris effac\u00e9s'));
  }, [t]);

  const value: WishlistContextValue = useMemo(
    () => ({
      wishlist,
      wishlistCount: wishlist.length,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      toggleWishlist,
      clearWishlist,
    }),
    [wishlist, addToWishlist, removeFromWishlist, isInWishlist, toggleWishlist, clearWishlist],
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a <WishlistProvider>.');
  }
  return context;
}
