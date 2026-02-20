import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  MapPin,
  Star,
  Clock,
  X,
  Compass,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Users,
  Home,
  Mountain,
  Sparkles,
  Globe,
  Camera,
} from 'lucide-react';
import { getTours, getCities } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import { WishlistButton } from '../components/WishlistButton';
import SEO from '../components/SEO';
import { fadeInUp } from '../lib/animations';
import type { Tour, City } from '../types';

const TOURS_PER_PAGE = 9;

// Duration filter options
type DurationFilter = '' | 'short' | 'half' | 'full' | 'multi';

function getDurationLabel(
  filter: DurationFilter,
  t: (en: string, ar: string, fr?: string) => string,
): string {
  switch (filter) {
    case 'short':
      return t('1-3 Hours', '١-٣ ساعات', '1-3 Heures');
    case 'half':
      return t('Half Day', 'نصف يوم', 'Demi-journée');
    case 'full':
      return t('Full Day', 'يوم كامل', 'Journée complète');
    case 'multi':
      return t('Multi-Day', 'عدة أيام', 'Plusieurs jours');
    default:
      return t('Any Duration', 'أي مدة', 'Toute durée');
  }
}

function matchesDurationFilter(tour: Tour, filter: DurationFilter): boolean {
  if (!filter) return true;
  const dur = Number(tour.duration) || 0;
  const hours =
    tour.duration_unit === 'days' ? dur * 24 : dur;
  switch (filter) {
    case 'short':
      return hours <= 3;
    case 'half':
      return hours > 3 && hours <= 5;
    case 'full':
      return hours > 5 && hours <= 24;
    case 'multi':
      return hours > 24;
    default:
      return true;
  }
}

// Grid tour card with full hover effects matching DestinationsSection
function GridTourCard({
  tour,
  index,
  language,
  t,
  formatPrice,
}: {
  tour: Tour;
  index: number;
  language: string;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const title = language === 'ar' ? tour.title_ar : tour.title_en;
  const location = tour.city
    ? language === 'ar'
      ? tour.city.name_ar
      : tour.city.name_en
    : '';
  const discountPercent =
    tour.original_price && tour.original_price > tour.price
      ? Math.round(
          ((tour.original_price - tour.price) / tour.original_price) * 100,
        )
      : 0;
  const comboDiscount =
    tour.is_combo && tour.combo_original_value && tour.combo_original_value > tour.price
      ? Math.round(
          ((tour.combo_original_value - tour.price) / tour.combo_original_value) * 100,
        )
      : 0;

  return (
    <motion.div
      custom={index}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-30px' }}
    >
      <Link to={tour.slug ? `/tours/${tour.slug}` : '#'} className="block">
        <div
          className="relative h-[420px] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-300 bg-gray-100"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <motion.img
              src={tour.image}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover"
              animate={{
                scale: isHovered ? 1.1 : 1,
                filter: isHovered ? 'brightness(0.7)' : 'brightness(1)',
              }}
              transition={{ duration: 0.6 }}
            />
          </div>

          {/* Badges top-left */}
          {(tour.badge || tour.is_combo) && (
            <div className="absolute top-4 left-4 z-30 flex gap-2">
              {tour.is_combo && (
                <span className="inline-block bg-purple-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg">
                  {t('COMBO', 'باقة', 'COMBO')}
                </span>
              )}
              {comboDiscount > 0 && (
                <span className="inline-block bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg">
                  {t('Save', 'وفر', 'Économisez')} {comboDiscount}%
                </span>
              )}
              {!tour.is_combo && discountPercent > 0 && (
                <span className="inline-block bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg">
                  -{discountPercent}%
                </span>
              )}
              {tour.badge && (
                <span className="inline-block bg-[#FF5533] text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg">
                  {tour.badge}
                </span>
              )}
            </div>
          )}
          {!tour.badge && !tour.is_combo && discountPercent > 0 && (
            <div className="absolute top-4 left-4 z-30">
              <span className="inline-block bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg">
                -{discountPercent}%
              </span>
            </div>
          )}

          {/* Duration badge top-right */}
          <div className="absolute top-4 right-4 z-30">
            <span className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full">
              <Clock className="w-3 h-3" />
              {tour.duration} {tour.duration_unit}
            </span>
          </div>

          {/* Wishlist button */}
          <div className="absolute top-[52px] right-4 z-[45]">
            <WishlistButton
              item={{
                id: tour.id,
                type: 'tour',
                slug: tour.slug,
                title_en: tour.title_en,
                title_ar: tour.title_ar,
                image: tour.image ?? '',
                price: tour.price,
              }}
              variant="inline"
            />
          </div>

          {/* Animated Gradient on hover */}
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,85,51,0.2), rgba(255,107,74,0.3))',
            }}
            animate={{ opacity: isHovered ? 0.4 : 0 }}
            transition={{ duration: 0.5 }}
          />

          {/* Shine effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
            }}
            animate={{ x: isHovered ? ['0%', '100%'] : '0%' }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          />

          {/* Default info - visible when not hovered */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"
            animate={{ opacity: isHovered ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            {location && (
              <div className="flex items-center gap-1 text-white/70 text-sm mb-1">
                <MapPin className="w-3 h-3" />
                <span>{location}</span>
              </div>
            )}
            <h3 className="text-white text-xl font-bold mb-3 line-clamp-2">
              {title}
            </h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-white">
                  {tour.rating ?? 4.5}
                </span>
                {(tour.reviews_count ?? 0) > 0 && (
                  <>
                    <span className="text-white/50">|</span>
                    <span>
                      {(tour.reviews_count ?? 0).toLocaleString()}{' '}
                      {t('reviews', 'تقييم', 'avis')}
                    </span>
                  </>
                )}
              </div>
              <div className="text-right">
                {tour.original_price && tour.original_price > tour.price && (
                  <div className="text-sm text-white/50 line-through">
                    {formatPrice(tour.original_price)}
                  </div>
                )}
                <div className="text-2xl font-bold text-white">
                  {formatPrice(tour.price)}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Orange circular reveal overlay with detailed info */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white z-20"
            style={{
              background:
                'linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF5533 100%)',
              backgroundSize: '200% 200%',
            }}
            animate={{
              clipPath: isHovered
                ? 'circle(150% at 50% 50%)'
                : 'circle(0% at 50% 50%)',
            }}
            transition={{
              duration: 0.7,
              ease: [0.68, -0.55, 0.265, 1.55],
            }}
          >
            <motion.h3
              className="text-base sm:text-lg font-bold mb-2 text-center leading-tight px-2"
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0.8,
              }}
              transition={{ delay: isHovered ? 0.2 : 0, duration: 0.3 }}
            >
              {title}
            </motion.h3>

            {location && (
              <motion.div
                className="flex items-center gap-1 text-white/80 text-sm mb-4"
                animate={{ opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.25 : 0, duration: 0.3 }}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{location}</span>
              </motion.div>
            )}

            <div className="space-y-3 w-full">
              {/* Rating */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0,
                }}
                transition={{ delay: isHovered ? 0.3 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('Rating', 'التقييم', 'Note')}</span>
                <div className="flex items-center gap-1">
                  <motion.div
                    animate={{
                      rotate: isHovered ? [0, 360] : 0,
                      scale: isHovered ? [1, 1.3, 1.1] : 1,
                    }}
                    transition={{ delay: 0.4, duration: 0.7 }}
                  >
                    <Star className="w-4 h-4 fill-white text-white" />
                  </motion.div>
                  <motion.span
                    className="font-semibold"
                    animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  >
                    {tour.rating ?? 4.5}
                  </motion.span>
                </div>
              </motion.div>

              {/* Reviews */}
              {(tour.reviews_count ?? 0) > 0 && (
                <motion.div
                  className="flex justify-between items-center border-b border-white/30 pb-2"
                  animate={{
                    x: isHovered ? 0 : -50,
                    opacity: isHovered ? 1 : 0,
                  }}
                  transition={{ delay: isHovered ? 0.35 : 0, duration: 0.3 }}
                >
                  <span className="text-white/90 text-sm">
                    {t('Reviews', 'التقييمات', 'Avis')}
                  </span>
                  <motion.span
                    className="font-semibold"
                    animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    {(tour.reviews_count ?? 0).toLocaleString()}
                  </motion.span>
                </motion.div>
              )}

              {/* Duration */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0,
                }}
                transition={{ delay: isHovered ? 0.4 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">
                  {t('Duration', 'المدة', 'Durée')}
                </span>
                <motion.span
                  className="font-semibold flex items-center gap-1"
                  animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                >
                  <Clock className="w-4 h-4" />
                  {tour.duration} {tour.duration_unit}
                </motion.span>
              </motion.div>

              {/* Price */}
              <motion.div
                className="flex justify-between items-center pb-2"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0,
                }}
                transition={{ delay: isHovered ? 0.45 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('Price', 'السعر', 'Prix')}</span>
                <motion.div
                  className="text-right"
                  animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                >
                  {tour.original_price &&
                    tour.original_price > tour.price && (
                      <div className="text-xs text-white/60 line-through">
                        {formatPrice(tour.original_price)}
                      </div>
                    )}
                  <span className="font-bold text-xl">
                    {formatPrice(tour.price)}
                  </span>
                </motion.div>
              </motion.div>
            </div>

            {/* Book Now button */}
            <motion.div
              className="mt-6 px-8 py-3 bg-white text-[#FF5533] rounded-full font-semibold hover:bg-white/90 transition-colors text-center"
              animate={{
                y: isHovered ? 0 : 50,
                opacity: isHovered ? 1 : 0,
              }}
              transition={{ delay: isHovered ? 0.5 : 0, duration: 0.3 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('Book Now', 'احجز الان', 'Réserver')}
            </motion.div>

            {/* Floating particles - reduced to 2 for performance */}
            {isHovered && (
              <>
                {[...Array(2)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-white rounded-full"
                    initial={{
                      x: 50 + i * 200,
                      y: 100 + i * 200,
                      scale: 0,
                    }}
                    animate={{
                      y: [null, -100 - i * 50],
                      x: [null, (i - 0.5) * 60],
                      scale: [0, 1, 0],
                      opacity: [0, 0.8, 0],
                    }}
                    transition={{
                      duration: 2.5,
                      delay: i * 0.15,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </>
            )}
          </motion.div>

          {/* Corner glow effect */}
          <motion.div
            className="absolute top-0 right-0 w-32 h-32 pointer-events-none rounded-2xl z-30"
            style={{
              background:
                'radial-gradient(circle at top right, rgba(255,85,51,0.5), transparent)',
            }}
            animate={{
              opacity: isHovered ? 1 : 0,
              scale: isHovered ? 1.5 : 1,
            }}
            transition={{ duration: 0.6 }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

// List view card - horizontal layout
function ListTourCard({
  tour,
  index,
  language,
  t,
  formatPrice,
}: {
  tour: Tour;
  index: number;
  language: string;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
}) {
  const title = language === 'ar' ? tour.title_ar : tour.title_en;
  const description =
    language === 'ar' ? tour.description_ar : tour.description_en;
  const location = tour.city
    ? language === 'ar'
      ? tour.city.name_ar
      : tour.city.name_en
    : '';
  const discountPercent =
    tour.original_price && tour.original_price > tour.price
      ? Math.round(
          ((tour.original_price - tour.price) / tour.original_price) * 100,
        )
      : 0;
  const comboDiscount =
    tour.is_combo && tour.combo_original_value && tour.combo_original_value > tour.price
      ? Math.round(
          ((tour.combo_original_value - tour.price) / tour.combo_original_value) * 100,
        )
      : 0;

  return (
    <motion.div
      custom={index}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-30px' }}
    >
      <Link to={tour.slug ? `/tours/${tour.slug}` : '#'} className="block group">
        <div className="flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
          {/* Image */}
          <div className="relative w-full sm:w-72 h-52 sm:h-auto sm:min-h-[240px] flex-shrink-0 overflow-hidden">
            <img
              src={tour.image}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Badges */}
            <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
              {tour.is_combo && (
                <span className="inline-block bg-purple-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-lg">
                  {t('COMBO', 'باقة', 'COMBO')}
                </span>
              )}
              {comboDiscount > 0 && (
                <span className="inline-block bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-lg">
                  {t('Save', 'وفر', 'Économisez')} {comboDiscount}%
                </span>
              )}
              {!tour.is_combo && discountPercent > 0 && (
                <span className="inline-block bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-lg">
                  -{discountPercent}%
                </span>
              )}
              {tour.badge && (
                <span className="inline-block bg-[#FF5533] text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-lg">
                  {tour.badge}
                </span>
              )}
            </div>
            {/* Wishlist */}
            <div className="absolute top-3 right-3 z-[45]">
              <WishlistButton
                item={{
                  id: tour.id,
                  type: 'tour',
                  slug: tour.slug,
                  title_en: tour.title_en,
                  title_ar: tour.title_ar,
                  image: tour.image ?? '',
                  price: tour.price,
                }}
                variant="inline"
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
            <div>
              {/* Location & Duration row */}
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-2 flex-wrap">
                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {tour.duration} {tour.duration_unit}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {t('Max', 'الحد الأقصى', 'Max')} {tour.max_capacity}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#FF5533] transition-colors line-clamp-1">
                {title}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                {description}
              </p>
            </div>

            {/* Bottom row: Rating + Price + Book Now */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 text-sm">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-gray-900">
                  {tour.rating ?? 4.5}
                </span>
                {(tour.reviews_count ?? 0) > 0 && (
                  <span className="text-gray-400">
                    ({(tour.reviews_count ?? 0).toLocaleString()})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  {tour.original_price && tour.original_price > tour.price && (
                    <div className="text-xs text-gray-400 line-through">
                      {formatPrice(tour.original_price)}
                    </div>
                  )}
                  <div className="text-xl font-bold text-gray-900">
                    {formatPrice(tour.price)}
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center px-5 py-2 bg-[#FF5533] text-white rounded-xl font-semibold text-sm hover:bg-[#e84a2a] transition-colors shadow-md shadow-[#FF5533]/20">
                  {t('Book Now', 'احجز الان', 'Réserver')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function ToursListingPage() {
  const { t, language, formatPrice, dir } = useSettings();

  const [tours, setTours] = useState<Tour[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('');
  const [sortBy, setSortBy] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [toursData, citiesData] = await Promise.all([
          getTours({ active: true }),
          getCities(),
        ]);
        if (!cancelled) {
          setTours(toursData);
          setCities(citiesData);
        }
      } catch (err: unknown) {
        // Ignore abort errors (React unmount, navigation, etc.)
        const e = err instanceof Error ? err : null;
        if (cancelled || e?.name === 'AbortError' || e?.message?.includes('abort')) return;
        console.error('Error loading tours:', err);
        if (!cancelled) {
          setError(
            t(
              'Failed to load tours. Please try again.',
              'فشل تحميل الجولات. يرجى المحاولة مرة أخرى.',
              'Échec du chargement des excursions. Veuillez réessayer.',
            ),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only fetch; `t` only used for error message
  }, []);

  // Filter and sort tours
  const filteredTours = useMemo(() => {
    let result = [...tours];

    // Search filter (title + description)
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((tour) => {
        const title = language === 'ar' ? tour.title_ar : tour.title_en;
        const desc = language === 'ar' ? tour.description_ar : tour.description_en;
        return (
          title.toLowerCase().includes(q) || (desc ?? '').toLowerCase().includes(q)
        );
      });
    }

    // City filter
    if (selectedCity) {
      result = result.filter((tour) => tour.city_id === selectedCity);
    }

    // Duration filter
    if (durationFilter) {
      result = result.filter((tour) =>
        matchesDurationFilter(tour, durationFilter),
      );
    }

    // Sort
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case 'price-desc':
        result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case 'rating':
        result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case 'newest':
        result.sort(
          (a, b) =>
            new Date(b.created_at ?? '').getTime() -
            new Date(a.created_at ?? '').getTime(),
        );
        break;
      case 'popular':
        result.sort(
          (a, b) => (b.reviews_count ?? 0) - (a.reviews_count ?? 0),
        );
        break;
    }

    return result;
  }, [tours, search, selectedCity, durationFilter, sortBy, language]);

  // Pagination
  const totalPages = Math.ceil(filteredTours.length / TOURS_PER_PAGE);
  const paginatedTours = filteredTours.slice(
    (currentPage - 1) * TOURS_PER_PAGE,
    currentPage * TOURS_PER_PAGE,
  );

  const showingFrom =
    filteredTours.length === 0
      ? 0
      : (currentPage - 1) * TOURS_PER_PAGE + 1;
  const showingTo = Math.min(
    currentPage * TOURS_PER_PAGE,
    filteredTours.length,
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCity, durationFilter, sortBy]);

  // Active filter chips
  const activeFilters: { key: string; label: string; clear: () => void }[] = [];
  if (search) {
    activeFilters.push({
      key: 'search',
      label: `"${search}"`,
      clear: () => setSearch(''),
    });
  }
  if (selectedCity) {
    const city = cities.find((c) => c.id === selectedCity);
    activeFilters.push({
      key: 'city',
      label: city
        ? language === 'ar'
          ? city.name_ar
          : city.name_en
        : selectedCity,
      clear: () => setSelectedCity(''),
    });
  }
  if (durationFilter) {
    activeFilters.push({
      key: 'duration',
      label: getDurationLabel(durationFilter, t),
      clear: () => setDurationFilter(''),
    });
  }
  if (sortBy) {
    const sortLabels: Record<string, string> = {
      popular: t('Popular', 'الأكثر شعبية', 'Populaire'),
      'price-asc': t('Price ↑', 'السعر ↑', 'Prix ↑'),
      'price-desc': t('Price ↓', 'السعر ↓', 'Prix ↓'),
      rating: t('Rating', 'التقييم', 'Note'),
      newest: t('Newest', 'الأحدث', 'Plus récent'),
    };
    activeFilters.push({
      key: 'sort',
      label: sortLabels[sortBy] || sortBy,
      clear: () => setSortBy(''),
    });
  }

  const hasActiveFilters = activeFilters.length > 0;

  const clearFilters = () => {
    setSearch('');
    setSelectedCity('');
    setDurationFilter('');
    setSortBy('');
  };

  // Generate page numbers - simplified on mobile
  const getPageNumbers = (compact = false) => {
    const pages: (number | string)[] = [];
    const maxVisible = compact ? 3 : 7;
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (compact) {
      // Mobile: show current page and neighbors only
      pages.push(1);
      if (currentPage > 2) pages.push('...');
      if (currentPage !== 1 && currentPage !== totalPages) pages.push(currentPage);
      if (currentPage < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      ) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  // Filter controls (shared between desktop and mobile)
  const filterControls = (
    <>
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('Search tours...', 'ابحث عن جولات...', 'Rechercher des excursions...')}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-900 placeholder-gray-400"
        />
      </div>

      {/* City */}
      <select
        value={selectedCity}
        onChange={(e) => setSelectedCity(e.target.value)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700 min-w-[140px]"
      >
        <option value="">{t('All Cities', 'جميع المدن', 'Toutes les villes')}</option>
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {language === 'ar' ? city.name_ar : city.name_en}
          </option>
        ))}
      </select>

      {/* Duration */}
      <select
        value={durationFilter}
        onChange={(e) => setDurationFilter(e.target.value as DurationFilter)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700 min-w-[140px]"
      >
        <option value="">{t('Any Duration', 'أي مدة', 'Toute durée')}</option>
        <option value="short">{t('1-3 Hours', '١-٣ ساعات', '1-3 Heures')}</option>
        <option value="half">{t('Half Day', 'نصف يوم', 'Demi-journée')}</option>
        <option value="full">{t('Full Day', 'يوم كامل', 'Journée complète')}</option>
        <option value="multi">{t('Multi-Day', 'عدة أيام', 'Plusieurs jours')}</option>
      </select>

      {/* Sort */}
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700 min-w-[140px]"
      >
        <option value="">{t('Sort By', 'ترتيب حسب', 'Trier par')}</option>
        <option value="popular">{t('Popular', 'الأكثر شعبية', 'Populaire')}</option>
        <option value="price-asc">
          {t('Price: Low to High', 'السعر: من الأقل للأعلى', 'Prix : croissant')}
        </option>
        <option value="price-desc">
          {t('Price: High to Low', 'السعر: من الأعلى للأقل', 'Prix : décroissant')}
        </option>
        <option value="rating">{t('Rating', 'التقييم', 'Note')}</option>
        <option value="newest">{t('Newest', 'الأحدث', 'Plus récent')}</option>
      </select>
    </>
  );

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
          <div className="h-44 sm:h-52" />
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
              <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
            </svg>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="flex gap-4 flex-wrap">
              <div className="h-10 bg-gray-200 rounded-lg flex-1 max-w-md" />
              <div className="h-10 w-36 bg-gray-200 rounded-lg" />
              <div className="h-10 w-36 bg-gray-200 rounded-lg" />
              <div className="h-10 w-36 bg-gray-200 rounded-lg" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                <div key={i} className="h-[420px] bg-gray-200 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir={dir}>
      <SEO title="Tours | Tamazirtino" description="Browse and book the best tours across Morocco with Tamazirtino." />
      {/* ═══════════ Professional Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          {/* Dot pattern */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        {/* Floating travel icons */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute top-8 end-[12%] text-white/10"
            animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Mountain className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div
            className="absolute bottom-12 start-[8%] text-white/10"
            animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <Compass className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
          <motion.div
            className="absolute top-14 start-[20%] text-white/[0.07]"
            animate={{ y: [0, -8, 0], x: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          >
            <Globe className="w-10 h-10 sm:w-14 sm:h-14" />
          </motion.div>
          <motion.div
            className="absolute bottom-16 end-[18%] text-white/[0.07]"
            animate={{ y: [0, 8, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          >
            <Camera className="w-10 h-10 sm:w-12 sm:h-12" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-1.5 text-sm text-white/60 mb-6"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              {t('Home', 'الرئيسية', 'Accueil')}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">
              {t('Tours', 'الجولات', 'Excursions')}
            </span>
          </motion.div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            {/* Left: Title & subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2 flex items-center gap-3">
                {t('Explore Our Tours', 'استكشف جولاتنا', 'Explorez nos excursions')}
                <motion.span
                  animate={{ rotate: [0, 15, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                >
                  <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-yellow-300" />
                </motion.span>
              </h1>
              <p className="text-white/70 text-sm sm:text-base max-w-lg">
                {t(
                  'Discover handcrafted experiences across the most beautiful destinations in Morocco.',
                  'اكتشف تجارب مصممة بعناية عبر أجمل الوجهات في المغرب.',
                  'Découvrez des expériences uniques à travers les plus belles destinations du Maroc.',
                )}
              </p>
            </motion.div>

            {/* Right: Stats badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="flex items-center gap-3"
            >
              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2.5 rounded-xl text-white text-sm font-medium">
                <Compass className="w-4 h-4 text-yellow-300" />
                <span>{filteredTours.length} {t('Tours', 'جولة', 'Excursions')}</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2.5 rounded-xl text-white text-sm font-medium">
                <MapPin className="w-4 h-4 text-yellow-300" />
                <span>{cities.length} {t('Cities', 'مدن', 'Villes')}</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
            <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
          </svg>
        </div>
      </div>

      {/* Sticky Filter Bar */}
      <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          {/* Desktop filters */}
          <div className="hidden md:flex items-center gap-3 flex-wrap">
            {filterControls}

            {/* Grid/List toggle */}
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden ms-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#FF5533] text-white'
                    : 'bg-gray-50 text-gray-500 hover:text-gray-700'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#FF5533] text-white'
                    : 'bg-gray-50 text-gray-500 hover:text-gray-700'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile: search + filters button + view toggle */}
          <div className="md:hidden flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Search...', 'ابحث...', 'Rechercher...')}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-900 placeholder-gray-400"
              />
            </div>
            <button
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
                mobileFiltersOpen
                  ? 'bg-[#FF5533] text-white border-[#FF5533]'
                  : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {t('Filters', 'فلاتر', 'Filtres')}
              {hasActiveFilters && (
                <span className="w-5 h-5 bg-white text-[#FF5533] rounded-full text-xs font-bold flex items-center justify-center">
                  {activeFilters.length}
                </span>
              )}
            </button>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#FF5533] text-white'
                    : 'bg-gray-50 text-gray-500'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#FF5533] text-white'
                    : 'bg-gray-50 text-gray-500'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile collapsible filter panel */}
          <AnimatePresence>
            {mobileFiltersOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="md:hidden overflow-hidden"
              >
                <div className="pt-3 flex flex-col gap-3">
                  {/* City */}
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">
                      {t('All Cities', 'جميع المدن', 'Toutes les villes')}
                    </option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {language === 'ar' ? city.name_ar : city.name_en}
                      </option>
                    ))}
                  </select>

                  {/* Duration */}
                  <select
                    value={durationFilter}
                    onChange={(e) =>
                      setDurationFilter(e.target.value as DurationFilter)
                    }
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">
                      {t('Any Duration', 'أي مدة', 'Toute durée')}
                    </option>
                    <option value="short">
                      {t('1-3 Hours', '١-٣ ساعات', '1-3 Heures')}
                    </option>
                    <option value="half">
                      {t('Half Day', 'نصف يوم', 'Demi-journée')}
                    </option>
                    <option value="full">
                      {t('Full Day', 'يوم كامل', 'Journée complète')}
                    </option>
                    <option value="multi">
                      {t('Multi-Day', 'عدة أيام', 'Plusieurs jours')}
                    </option>
                  </select>

                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">
                      {t('Sort By', 'ترتيب حسب', 'Trier par')}
                    </option>
                    <option value="popular">
                      {t('Popular', 'الأكثر شعبية', 'Populaire')}
                    </option>
                    <option value="price-asc">
                      {t('Price: Low to High', 'السعر: من الأقل للأعلى', 'Prix : croissant')}
                    </option>
                    <option value="price-desc">
                      {t('Price: High to Low', 'السعر: من الأعلى للأقل', 'Prix : décroissant')}
                    </option>
                    <option value="rating">
                      {t('Rating', 'التقييم', 'Note')}
                    </option>
                    <option value="newest">
                      {t('Newest', 'الأحدث', 'Plus récent')}
                    </option>
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {activeFilters.map((filter) => (
                <motion.span
                  key={filter.key}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex items-center gap-1.5 bg-[#FF5533]/10 text-[#FF5533] px-3 py-1 rounded-full text-xs font-medium"
                >
                  {filter.label}
                  <button
                    onClick={filter.clear}
                    className="hover:bg-[#FF5533]/20 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              ))}
              <button
                onClick={clearFilters}
                className="text-xs text-gray-500 hover:text-[#FF5533] font-medium transition-colors"
              >
                {t('Clear all', 'مسح الكل', 'Tout effacer')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Error Banner */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 p-6 bg-red-50 border border-red-100 rounded-2xl text-center">
            <p className="text-red-600 font-medium mb-3">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
            >
              {t('Try Again', 'حاول مرة أخرى', 'Réessayer')}
            </button>
          </div>
        )}

        {/* Results info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-gray-500 mb-6"
        >
          {t(
            `Showing ${showingFrom}-${showingTo} of ${filteredTours.length} tours`,
            `عرض ${showingFrom}-${showingTo} من ${filteredTours.length} جولة`,
            `Affichage ${showingFrom}-${showingTo} sur ${filteredTours.length} excursions`,
          )}
        </motion.p>

        {/* Tours Grid / List */}
        <AnimatePresence mode="wait">
          {filteredTours.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-20"
            >
              <Compass className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              {tours.length === 0 ? (
                <>
                  <p className="text-gray-500 text-lg mb-2">
                    {t(
                      'No tours available yet.',
                      'لا توجد جولات متاحة حالياً.',
                      'Aucune excursion disponible pour le moment.',
                    )}
                  </p>
                  <p className="text-gray-400 text-sm max-w-md mx-auto mb-4">
                    {t(
                      'Tours will appear here once they are added and published in the admin panel, or after running the Supabase seed script.',
                      'ستظهر الجولات هنا عند إضافتها ونشرها من لوحة التحكم، أو بعد تشغيل سكربت البيانات الأولية في Supabase.',
                      'Les excursions apparaîtront ici une fois ajoutées et publiées depuis le panneau d\'administration, ou après l\'exécution du script de données Supabase.',
                    )}
                  </p>
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF5533] text-white rounded-xl font-medium hover:bg-[#e84a2a] transition-colors"
                  >
                <Home className="w-4 h-4" />
                    {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-gray-500 text-lg mb-2">
                    {t(
                      'No tours match your filters.',
                      'لا توجد جولات تطابق الفلاتر.',
                      'Aucune excursion ne correspond à vos filtres.',
                    )}
                  </p>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-[#FF5533] hover:text-[#e84a2a] font-medium text-sm mt-2"
                    >
                      {t('Clear all filters', 'مسح جميع الفلاتر', 'Effacer tous les filtres')}
                    </button>
                  )}
                </>
              )}
            </motion.div>
          ) : viewMode === 'grid' ? (
            <motion.div
              key={`grid-${selectedCity}-${sortBy}-${durationFilter}-${search}-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {paginatedTours.map((tour, index) => (
                <GridTourCard
                  key={tour.id}
                  tour={tour}
                  index={index}
                  language={language}
                  t={t}
                  formatPrice={formatPrice}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`list-${selectedCity}-${sortBy}-${durationFilter}-${search}-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4"
            >
              {paginatedTours.map((tour, index) => (
                <ListTourCard
                  key={tour.id}
                  tour={tour}
                  index={index}
                  language={language}
                  t={t}
                  formatPrice={formatPrice}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <p className="text-sm text-gray-500">
              {t(
                `Showing ${showingFrom}-${showingTo} of ${filteredTours.length} tours`,
                `عرض ${showingFrom}-${showingTo} من ${filteredTours.length} جولة`,
              )}
            </p>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 sm:p-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-[#FF5533] hover:text-white hover:border-[#FF5533] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-200 transition-all duration-200 shadow-sm min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Desktop pagination */}
              <div className="hidden sm:flex items-center gap-2">
                {getPageNumbers(false).map((page, idx) =>
                  page === '...' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page as number)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all duration-200 shadow-sm ${
                        currentPage === page
                          ? 'bg-[#FF5533] text-white shadow-lg shadow-[#FF5533]/25'
                          : 'bg-white text-gray-600 border border-gray-200 hover:border-[#FF5533] hover:text-[#FF5533]'
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              {/* Mobile pagination - simplified */}
              <div className="flex sm:hidden items-center gap-1">
                {getPageNumbers(true).map((page, idx) =>
                  page === '...' ? (
                    <span key={`ellipsis-m-${idx}`} className="px-1 text-gray-400 text-sm">
                      ...
                    </span>
                  ) : (
                    <button
                      key={`m-${page}`}
                      onClick={() => setCurrentPage(page as number)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
                        currentPage === page
                          ? 'bg-[#FF5533] text-white shadow-md shadow-[#FF5533]/25'
                          : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="p-2 sm:p-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-[#FF5533] hover:text-white hover:border-[#FF5533] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-200 transition-all duration-200 shadow-sm min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
