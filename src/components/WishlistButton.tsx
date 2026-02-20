// ============================================================================
// Tamazirtino — Wishlist Heart Button
// Reusable heart toggle for tour/attraction cards and detail pages
// ============================================================================

import { Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { useWishlist, type WishlistItem } from '../contexts/WishlistContext';

interface WishlistButtonProps {
  item: Omit<WishlistItem, 'addedAt'>;
  variant?: 'overlay' | 'inline';
}

export function WishlistButton({ item, variant = 'overlay' }: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const active = isInWishlist(item.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(item);
  };

  if (variant === 'overlay') {
    return (
      <motion.button
        onClick={handleClick}
        className={`absolute top-4 right-4 z-[45] w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow-lg ${
          active
            ? 'bg-red-500 text-white'
            : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/40'
        }`}
        whileTap={{ scale: 0.85 }}
        aria-label="Toggle wishlist"
      >
        <motion.div
          animate={active ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Heart className={`w-4.5 h-4.5 ${active ? 'fill-current' : ''}`} />
        </motion.div>
      </motion.button>
    );
  }

  // inline variant
  return (
    <motion.button
      onClick={handleClick}
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
        active
          ? 'bg-red-500 text-white'
          : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
      }`}
      whileTap={{ scale: 0.85 }}
      aria-label="Toggle wishlist"
    >
      <motion.div
        animate={active ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Heart className={`w-5 h-5 ${active ? 'fill-current' : ''}`} />
      </motion.div>
    </motion.button>
  );
}
