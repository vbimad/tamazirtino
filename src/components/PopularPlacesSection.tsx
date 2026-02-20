import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAttractions } from '../lib/supabase';
import type { Attraction } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { WishlistButton } from './WishlistButton';

const HOMEPAGE_PLACES_LIMIT = 6;

interface PlaceCard {
  id: string | number;
  name: string;
  name_en: string;
  name_ar: string;
  image: string;
  badge?: string;
  rating: string;
  reviews: string;
  price: number;
  slug: string;
  category?: string;
}

const fallbackPlaces: PlaceCard[] = [
  {
    id: 1,
    name: 'Jemaa el-Fnaa',
    name_en: 'Jemaa el-Fnaa',
    name_ar: 'ساحة جامع الفنا',
    image: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80',
    badge: 'MUST VISIT',
    rating: '4.8',
    reviews: '1,245',
    price: 0,
    slug: 'jemaa-el-fnaa',
    category: 'Cultural Tours',
  },
  {
    id: 2,
    name: 'Hassan II Mosque',
    name_en: 'Hassan II Mosque',
    name_ar: 'مسجد الحسن الثاني',
    image: 'https://images.unsplash.com/photo-1577147443647-81856d5150a3?w=800&q=80',
    badge: 'ICONIC',
    rating: '4.9',
    reviews: '2,180',
    price: 14,
    slug: 'hassan-ii-mosque',
    category: 'Cultural Tours',
  },
  {
    id: 3,
    name: 'Majorelle Garden',
    name_en: 'Majorelle Garden',
    name_ar: 'حديقة ماجوريل',
    image: 'https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?w=800&q=80',
    badge: 'POPULAR',
    rating: '4.7',
    reviews: '986',
    price: 8,
    slug: 'majorelle-garden',
    category: 'Cultural Tours',
  },
  {
    id: 4,
    name: 'Ait Benhaddou',
    name_en: 'Ait Benhaddou',
    name_ar: 'آيت بن حدو',
    image: 'https://images.unsplash.com/photo-1548017544-09eded476d09?w=800&q=80',
    badge: 'UNESCO',
    rating: '4.8',
    reviews: '567',
    price: 10,
    slug: 'ait-benhaddou',
    category: 'Desert Adventures',
  },
  {
    id: 5,
    name: 'Bahia Palace',
    name_en: 'Bahia Palace',
    name_ar: 'قصر الباهية',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    badge: undefined,
    rating: '4.6',
    reviews: '724',
    price: 8,
    slug: 'bahia-palace',
    category: 'Cultural Tours',
  },
  {
    id: 6,
    name: 'Todgha Gorges',
    name_en: 'Todgha Gorges',
    name_ar: 'مضيق تودغا',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    badge: undefined,
    rating: '4.7',
    reviews: '298',
    price: 5,
    slug: 'todgha-gorges',
    category: 'Mountain Trekking',
  },
];

export function PopularPlacesSection() {
  const [places, setPlaces] = useState<PlaceCard[]>(fallbackPlaces);
  const [loading, setLoading] = useState(true);
  const { t, formatPrice } = useSettings();

  // Store raw data for language-independent caching
  const [rawAttractions, setRawAttractions] = useState<Attraction[]>([]);

  // Fetch data only once on mount (not on language change)
  useEffect(() => {
    let cancelled = false;
    async function fetchAttractions() {
      try {
        const data = await getAttractions({ limit: 6 });
        if (!cancelled && data && data.length > 0) {
          setRawAttractions(data.filter((a) => a.is_active !== false));
        }
      } catch {
        // silently fail - supabase functions return empty arrays on error
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchAttractions();
    return () => { cancelled = true; };
  }, []); // Empty dependency - fetch only once

  // Update displayed data when language changes (uses cached raw data)
  useEffect(() => {
    if (rawAttractions.length > 0) {
      setPlaces(
        rawAttractions.map((a) => ({
          id: a.id,
          name: t(a.name_en, a.name_ar),
          name_en: a.name_en,
          name_ar: a.name_ar,
          image: a.image || '',
          badge: a.badge,
          rating: a.rating != null ? String(a.rating) : '4.7',
          reviews: a.reviews_count != null ? a.reviews_count.toLocaleString() : '0',
          price: a.price ?? 25,
          slug: a.slug,
          category: a.category
            ? t(a.category.name_en, a.category.name_ar)
            : undefined,
        }))
      );
    }
  }, [rawAttractions, t]);

  return (
    <div className="bg-gray-50 pt-0 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
          className="mb-8 flex justify-center"
        >
          <motion.h2
            className="text-3xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block pb-2"
            animate={{
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{ backgroundSize: "200% 200%" }}
          >
            {t('Most popular things to do', 'أشهر الأنشطة السياحية', 'Les activités les plus populaires')}
          </motion.h2>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="relative h-[420px] rounded-2xl overflow-hidden bg-gray-200 animate-pulse">
                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
                  <div className="h-6 bg-gray-300 rounded w-2/3" />
                  <div className="flex justify-between">
                    <div className="h-4 bg-gray-300 rounded w-1/3" />
                    <div className="h-6 bg-gray-300 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {places.slice(0, HOMEPAGE_PLACES_LIMIT).map((place, index) => {
              const rating = place.rating;
              const reviews = place.reviews;
              const price = place.price;

              const cardContent = (
                <motion.div
                  key={place.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 100
                  }}
                >
                  <motion.div
                    className="relative h-[420px] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-300 group bg-white"
                    initial="initial"
                    whileHover="hover"
                  >
                    {/* Background Image */}
                    <div className="absolute inset-0">
                      <motion.div
                        className="w-full h-full"
                        variants={{
                          hover: { scale: 1.1, filter: "brightness(0.7)" }
                        }}
                        transition={{ duration: 0.6 }}
                      >
                        <ImageWithFallback
                          src={place.image}
                          alt={place.name}
                          className="w-full h-full object-cover"
                        />
                      </motion.div>
                    </div>

                    {/* Animated Gradient on hover */}
                    <motion.div
                      className="absolute inset-0 z-10 pointer-events-none"
                      style={{
                        background: "linear-gradient(135deg, rgba(255,85,51,0.2), rgba(255,107,74,0.3))"
                      }}
                      variants={{
                        initial: { opacity: 0 },
                        hover: { opacity: 0.4 }
                      }}
                      transition={{ duration: 0.5 }}
                    />

                    {/* Shine effect */}
                    <motion.div
                      className="absolute inset-0 pointer-events-none z-30"
                      style={{
                        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)"
                      }}
                      variants={{
                        initial: { x: "-100%" },
                        hover: { x: "100%" }
                      }}
                      transition={{
                        duration: 0.8,
                        ease: "easeInOut"
                      }}
                    />

                    {/* Badge */}
                    {place.badge && (
                      <motion.div
                        className="absolute top-4 left-4 z-40 bg-[#FF5533] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg"
                        variants={{
                          hover: { scale: 1.1, y: -2 }
                        }}
                      >
                        {place.badge}
                      </motion.div>
                    )}

                    {/* Category badge - top right */}
                    {place.category && (
                      <motion.div
                        className="absolute top-4 right-4 z-40 bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded"
                        variants={{
                          hover: { scale: 1.1, y: -2 }
                        }}
                      >
                        {place.category}
                      </motion.div>
                    )}

                    {/* Wishlist button */}
                    <div className="absolute top-10 right-4 z-[55]">
                      <WishlistButton
                        item={{
                          id: String(place.id),
                          type: 'attraction',
                          slug: place.slug,
                          title_en: place.name_en,
                          title_ar: place.name_ar,
                          image: place.image,
                          price: place.price,
                        }}
                        variant="inline"
                      />
                    </div>

                    {/* City name with info - Always visible at bottom */}
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-20"
                      variants={{
                        hover: { opacity: 0, y: 20 }
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <h3 className="text-white text-2xl font-bold mb-2">
                        {place.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white/90 text-sm">
                          <svg className="w-4 h-4 fill-yellow-400 text-yellow-400" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <span>{rating}</span>
                          <span className="opacity-60">&bull;</span>
                          <span>{reviews} {t('reviews', 'تقييم', 'avis')}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-white/60 uppercase tracking-wider">{t('from', 'من', 'à partir de')}</div>
                          <div className="text-xl font-bold text-white">{formatPrice(price)}</div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Red overlay with detailed info - Pops on hover */}
                    <motion.div
                      className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white z-40"
                      style={{
                        background: "linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF5533 100%)",
                        backgroundSize: "200% 200%",
                      }}
                      variants={{
                        initial: { clipPath: "circle(0% at 50% 50%)" },
                        hover: { clipPath: "circle(150% at 50% 50%)" }
                      }}
                      transition={{
                        duration: 0.7,
                        ease: "easeInOut"
                      }}
                    >
                      <motion.h3
                        className="text-lg font-bold mb-2 text-center leading-tight px-2"
                        variants={{
                          initial: { opacity: 0, scale: 0.8 },
                          hover: { opacity: 1, scale: 1 }
                        }}
                        transition={{ delay: 0.2, duration: 0.3 }}
                      >
                        {place.name}
                      </motion.h3>

                      <div className="space-y-4 w-full">
                        {/* Rating */}
                        <motion.div
                          className="flex justify-between items-center border-b border-white/30 pb-3"
                          variants={{
                            initial: { x: -20, opacity: 0 },
                            hover: { x: 0, opacity: 1 }
                          }}
                          transition={{ delay: 0.3, duration: 0.3 }}
                        >
                          <span className="text-white/90">{t('Rating', 'التقييم', 'Note')}</span>
                          <div className="flex items-center gap-1">
                            <svg className="w-5 h-5 fill-white text-white" viewBox="0 0 24 24">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span className="font-semibold text-lg">{rating}</span>
                          </div>
                        </motion.div>

                        {/* Reviews */}
                        {reviews !== '0' && (
                          <motion.div
                            className="flex justify-between items-center border-b border-white/30 pb-3"
                            variants={{
                              initial: { x: -20, opacity: 0 },
                              hover: { x: 0, opacity: 1 }
                            }}
                            transition={{ delay: 0.35, duration: 0.3 }}
                          >
                            <span className="text-white/90">{t('Reviews', 'التقييمات', 'Avis')}</span>
                            <span className="font-semibold text-lg">{reviews}</span>
                          </motion.div>
                        )}

                        {/* Category */}
                        {place.category && (
                          <motion.div
                            className="flex justify-between items-center border-b border-white/30 pb-3"
                            variants={{
                              initial: { x: -20, opacity: 0 },
                              hover: { x: 0, opacity: 1 }
                            }}
                            transition={{ delay: 0.4, duration: 0.3 }}
                          >
                            <span className="text-white/90">{t('Category', 'الفئة', 'Catégorie')}</span>
                            <span className="font-semibold text-xs whitespace-nowrap">{place.category}</span>
                          </motion.div>
                        )}

                        {/* Price */}
                        <motion.div
                          className="flex justify-between items-center pb-3"
                          variants={{
                            initial: { x: -20, opacity: 0 },
                            hover: { x: 0, opacity: 1 }
                          }}
                          transition={{ delay: 0.45, duration: 0.3 }}
                        >
                          <span className="text-white/90">{t('Price', 'السعر', 'Prix')}</span>
                          <span className="font-bold text-2xl">{formatPrice(price)}</span>
                        </motion.div>
                      </div>

                      <motion.div
                        className="mt-6 px-8 py-3 bg-white text-[#FF5533] rounded-full font-semibold hover:bg-white/90 transition-colors text-center"
                        variants={{
                          initial: { y: 20, opacity: 0 },
                          hover: { y: 0, opacity: 1 }
                        }}
                        transition={{ delay: 0.5, duration: 0.3 }}
                      >
                        {t('Book Now', 'احجز الان', 'Réserver')}
                      </motion.div>
                    </motion.div>

                    {/* Corner glow effect */}
                    <motion.div
                      className="absolute top-0 right-0 w-32 h-32 pointer-events-none z-50"
                      style={{
                        background: "radial-gradient(circle at top right, rgba(255,255,255,0.4), transparent)"
                      }}
                      variants={{
                        initial: { opacity: 0, scale: 0.8 },
                        hover: { opacity: 1, scale: 1.2 }
                      }}
                      transition={{ duration: 0.6 }}
                    />

                    {/* Floating particles - Using variants for visibility */}
                    <motion.div
                      className="absolute inset-0 pointer-events-none z-50 overflow-hidden"
                      variants={{
                        initial: { opacity: 0 },
                        hover: { opacity: 1 }
                      }}
                    >
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-1.5 h-1.5 bg-white/40 rounded-full"
                          animate={{
                            y: [-20, 420],
                            x: [Math.random() * 320, Math.random() * 320],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 3 + Math.random() * 2,
                            repeat: Infinity,
                            delay: i * 0.5,
                            ease: "linear"
                          }}
                          style={{ top: -20 }}
                        />
                      ))}
                    </motion.div>
                  </motion.div>
                </motion.div>
              );

              return place.slug ? (
                <Link key={place.id} to={`/attractions/${place.slug}`}>
                  {cardContent}
                </Link>
              ) : (
                <div key={place.id}>{cardContent}</div>
              );
            })}
          </div>
        )}

        {/* View All Attractions Button */}
        {!loading && places.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mt-12"
          >
            <Link to="/attractions">
              <motion.button
                className="inline-flex items-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#FF5533]/20 hover:shadow-[#FF5533]/30 transition-all duration-300 group"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {t('View All Attractions', 'عرض جميع المعالم', 'Voir toutes les attractions')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
