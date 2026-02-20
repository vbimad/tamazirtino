// ============================================================================
// Tamazirtino — Wishlist Page
// Displays all saved tours and attractions
// ============================================================================

import { Heart, Trash2, MapPin, Compass, Home, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useWishlist } from '../contexts/WishlistContext';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, clearWishlist, wishlistCount } = useWishlist();
  const { t, formatPrice, language, dir } = useSettings();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir={dir}>
      <SEO title="Wishlist | Tamazirtino" description="View your saved tours and attractions on Tamazirtino." />
      {/* ═══════════ Professional Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        </div>

        {/* Floating icons */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div className="absolute top-8 end-[12%] text-white/10" animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
            <Heart className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div className="absolute bottom-12 start-[8%] text-white/10" animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
            <Compass className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-1.5 text-sm text-white/60 mb-6">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
              <Home className="w-3.5 h-3.5" />
              {t('Home', 'الرئيسية', 'Accueil')}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('Wishlist', 'المفضلة', 'Favoris')}</span>
          </motion.div>

          <div className="flex items-end justify-between">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                {t('My Wishlist', 'قائمة المفضلات', 'Ma liste de favoris')}
              </h1>
              <p className="text-white/70 text-sm sm:text-base max-w-lg">
                {wishlistCount > 0
                  ? t(`${wishlistCount} saved item(s)`, `${wishlistCount} عنصر محفوظ`, `${wishlistCount} élément(s) sauvegardé(s)`)
                  : t('No saved items yet', 'لا توجد عناصر محفوظة بعد', 'Aucun élément sauvegardé')}
              </p>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
            <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
          </svg>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        {wishlistCount === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-[#FF5533]/10 flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-[#FF5533]" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              {t('Your wishlist is empty', 'قائمة المفضلات فارغة', 'Votre liste de favoris est vide')}
            </h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              {t(
                'Start exploring our tours and attractions to save your favorites here.',
                'ابدأ باستكشاف جولاتنا والمعالم السياحية لحفظ المفضلات هنا.',
                'Commencez à explorer nos circuits et attractions pour sauvegarder vos favoris ici.',
              )}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <Compass className="w-5 h-5" />
              {t('Start Exploring', 'ابدأ الاستكشاف', 'Commencer l\'exploration')}
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Clear All Header */}
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-gray-900">
                {t('Saved Items', 'العناصر المحفوظة', 'Éléments sauvegardés')}
              </h2>
              <button
                onClick={clearWishlist}
                className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors font-medium"
              >
                <Trash2 className="w-4 h-4" />
                {t('Clear all', 'مسح الكل', 'Tout supprimer')}
              </button>
            </div>

            {/* Grid */}
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.08 } },
              }}
            >
              <AnimatePresence mode="popLayout">
                {wishlist.map((item) => {
                  const title = language === 'ar' ? item.title_ar : item.title_en;
                  const detailPath =
                    item.type === 'tour'
                      ? `/tours/${item.slug}`
                      : item.type === 'destination'
                        ? `/destinations/${item.slug}`
                        : `/attractions/${item.slug}`;

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      variants={{
                        hidden: { opacity: 0, y: 30 },
                        visible: { opacity: 1, y: 0 },
                      }}
                      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.25 } }}
                      transition={{ duration: 0.4, type: 'spring', stiffness: 120 }}
                    >
                      <Link
                        to={detailPath}
                        className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
                      >
                        {/* Image */}
                        <div className="relative h-52 overflow-hidden">
                          <img
                            src={item.image}
                            alt={title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                          {/* Type badge */}
                          <span className="absolute top-3 left-3 bg-[#FF5533] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                            {item.type === 'tour'
                              ? t('Tour', 'جولة', 'Circuit')
                              : item.type === 'destination'
                                ? t('Destination', 'وجهة', 'Destination')
                                : t('Attraction', 'معلم سياحي', 'Attraction')}
                          </span>

                          {/* Remove button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeFromWishlist(item.id);
                            }}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-red-500 hover:text-white text-gray-600 flex items-center justify-center transition-colors shadow"
                            aria-label={t('Remove from wishlist', 'إزالة من المفضلات', 'Retirer des favoris')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Price */}
                          <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-[#FF5533] font-bold px-3 py-1 rounded-full text-sm shadow">
                            {formatPrice(item.price)}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-5">
                          <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-[#FF5533] transition-colors line-clamp-1">
                            {title}
                          </h3>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>
                              {item.type === 'tour'
                                ? t('Tour', 'جولة', 'Circuit')
                                : item.type === 'destination'
                                  ? t('Destination', 'وجهة', 'Destination')
                                  : t('Attraction', 'معلم سياحي', 'Attraction')}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
