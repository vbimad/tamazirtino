import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  MapPin,
  Star,
  X,
  MapPinned,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Home,
  Sparkles,
  Globe,
  Camera,
  Tag,
} from 'lucide-react';
import { getAttractions, getCategories, getCities } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import { WishlistButton } from '../components/WishlistButton';
import SEO from '../components/SEO';
import { fadeInUp } from '../lib/animations';
import type { Attraction, Category, City } from '../types';

const ITEMS_PER_PAGE = 9;

/* ═══════════════════════════════════════════════════════════════════════ */
/*  Grid Attraction Card — with full hover effects matching Tours        */
/* ═══════════════════════════════════════════════════════════════════════ */
function GridAttractionCard({
  attraction,
  index,
  language,
  t,
  formatPrice,
}: {
  attraction: Attraction;
  index: number;
  language: string;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const name = language === 'ar' ? attraction.name_ar : attraction.name_en;
  const location = attraction.city
    ? language === 'ar'
      ? attraction.city.name_ar
      : attraction.city.name_en
    : '';
  const categoryName = attraction.category
    ? language === 'ar'
      ? attraction.category.name_ar
      : attraction.category.name_en
    : '';

  return (
    <motion.div
      custom={index}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-30px' }}
    >
      <Link to={attraction.slug ? `/attractions/${attraction.slug}` : '#'} className="block">
        <div
          className="relative h-[420px] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-300 bg-gray-100"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <motion.img
              src={attraction.image}
              alt={name}
              loading="lazy"
              className="w-full h-full object-cover"
              animate={{
                scale: isHovered ? 1.1 : 1,
                filter: isHovered ? 'brightness(0.7)' : 'brightness(1)',
              }}
              transition={{ duration: 0.6 }}
            />
          </div>

          {/* Badge top-left */}
          {attraction.badge && (
            <div className="absolute top-4 left-4 z-30">
              <span className="inline-block bg-[#FF5533] text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg">
                {attraction.badge}
              </span>
            </div>
          )}

          {/* Category badge top-right */}
          {categoryName && (
            <div className="absolute top-4 right-4 z-30">
              <span className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full">
                <Tag className="w-3 h-3" />
                {categoryName}
              </span>
            </div>
          )}

          {/* Wishlist button */}
          <div className="absolute top-[52px] right-4 z-[45]">
            <WishlistButton
              item={{
                id: attraction.id,
                type: 'attraction',
                slug: attraction.slug,
                title_en: attraction.name_en,
                title_ar: attraction.name_ar,
                image: attraction.image ?? '',
                price: attraction.price ?? 0,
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

          {/* Default info — visible when not hovered */}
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
              {name}
            </h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-white">
                  {attraction.rating ?? 4.7}
                </span>
                {(attraction.reviews_count ?? 0) > 0 && (
                  <>
                    <span className="text-white/50">|</span>
                    <span>
                      {(attraction.reviews_count ?? 0).toLocaleString()}{' '}
                      {t('reviews', 'تقييم', 'avis')}
                    </span>
                  </>
                )}
              </div>
              <div className="text-right">
                <div className="text-[10px] text-white/60 uppercase tracking-wider">
                  {t('from', 'من', 'à partir de')}
                </div>
                <div className="text-2xl font-bold text-white">
                  {formatPrice(attraction.price ?? 0)}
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
              ease: 'easeInOut',
            }}
          >
            <motion.h3
              className="text-lg font-bold mb-2 text-center leading-tight px-2"
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0.8,
              }}
              transition={{ delay: isHovered ? 0.2 : 0, duration: 0.3 }}
            >
              {name}
            </motion.h3>

            {location && (
              <motion.div
                className="flex items-center gap-1 text-white/80 text-sm mb-6"
                animate={{ opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.25 : 0, duration: 0.3 }}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{location}</span>
              </motion.div>
            )}

            <div className="space-y-4 w-full">
              {/* Rating */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-3"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0,
                }}
                transition={{ delay: isHovered ? 0.3 : 0, duration: 0.3 }}
              >
                <span className="text-white/90">{t('Rating', 'التقييم', 'Note')}</span>
                <div className="flex items-center gap-1">
                  <motion.div
                    animate={{
                      rotate: isHovered ? [0, 360] : 0,
                      scale: isHovered ? [1, 1.3, 1.1] : 1,
                    }}
                    transition={{ delay: 0.4, duration: 0.7 }}
                  >
                    <Star className="w-5 h-5 fill-white text-white" />
                  </motion.div>
                  <motion.span
                    className="font-semibold text-lg"
                    animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  >
                    {attraction.rating ?? 4.7}
                  </motion.span>
                </div>
              </motion.div>

              {/* Reviews */}
              {(attraction.reviews_count ?? 0) > 0 && (
                <motion.div
                  className="flex justify-between items-center border-b border-white/30 pb-3"
                  animate={{
                    x: isHovered ? 0 : -50,
                    opacity: isHovered ? 1 : 0,
                  }}
                  transition={{ delay: isHovered ? 0.35 : 0, duration: 0.3 }}
                >
                  <span className="text-white/90">
                    {t('Reviews', 'التقييمات', 'Avis')}
                  </span>
                  <motion.span
                    className="font-semibold text-lg"
                    animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    {(attraction.reviews_count ?? 0).toLocaleString()}
                  </motion.span>
                </motion.div>
              )}

              {/* Category */}
              {categoryName && (
                <motion.div
                  className="flex justify-between items-center border-b border-white/30 pb-3"
                  animate={{
                    x: isHovered ? 0 : -50,
                    opacity: isHovered ? 1 : 0,
                  }}
                  transition={{ delay: isHovered ? 0.4 : 0, duration: 0.3 }}
                >
                  <span className="text-white/90">
                    {t('Category', 'الفئة', 'Catégorie')}
                  </span>
                  <motion.span
                    className="font-semibold text-xs flex items-center gap-1 whitespace-nowrap"
                    animate={{ scale: isHovered ? [1, 1.1, 1] : 1 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                  >
                    <Tag className="w-3.5 h-3.5 flex-shrink-0" />
                    {categoryName}
                  </motion.span>
                </motion.div>
              )}

              {/* Price */}
              <motion.div
                className="flex justify-between items-center pb-3"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0,
                }}
                transition={{ delay: isHovered ? 0.45 : 0, duration: 0.3 }}
              >
                <span className="text-white/90">{t('Price', 'السعر', 'Prix')}</span>
                <motion.span
                  className="font-bold text-2xl"
                  animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                >
                  {formatPrice(attraction.price ?? 0)}
                </motion.span>
              </motion.div>
            </div>

            {/* View Details button */}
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
              {t('View Details', 'عرض التفاصيل', 'Voir les détails')}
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

/* ═══════════════════════════════════════════════════════════════════════ */
/*  List Attraction Card — horizontal layout                             */
/* ═══════════════════════════════════════════════════════════════════════ */
function ListAttractionCard({
  attraction,
  index,
  language,
  t,
  formatPrice,
}: {
  attraction: Attraction;
  index: number;
  language: string;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
}) {
  const name = language === 'ar' ? attraction.name_ar : attraction.name_en;
  const description =
    language === 'ar' ? attraction.description_ar : attraction.description_en;
  const location = attraction.city
    ? language === 'ar'
      ? attraction.city.name_ar
      : attraction.city.name_en
    : '';
  const categoryName = attraction.category
    ? language === 'ar'
      ? attraction.category.name_ar
      : attraction.category.name_en
    : '';

  return (
    <motion.div
      custom={index}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-30px' }}
    >
      <Link to={attraction.slug ? `/attractions/${attraction.slug}` : '#'} className="block group">
        <div className="flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
          {/* Image */}
          <div className="relative w-full sm:w-72 h-52 sm:h-auto sm:min-h-[240px] flex-shrink-0 overflow-hidden">
            <img
              src={attraction.image}
              alt={name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Badge */}
            {attraction.badge && (
              <div className="absolute top-3 left-3">
                <span className="inline-block bg-[#FF5533] text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-lg">
                  {attraction.badge}
                </span>
              </div>
            )}
            {/* Wishlist */}
            <div className="absolute top-3 right-3 z-[45]">
              <WishlistButton
                item={{
                  id: attraction.id,
                  type: 'attraction',
                  slug: attraction.slug,
                  title_en: attraction.name_en,
                  title_ar: attraction.name_ar,
                  image: attraction.image ?? '',
                  price: attraction.price ?? 0,
                }}
                variant="inline"
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
            <div>
              {/* Location & Category row */}
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-2 flex-wrap">
                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {location}
                  </span>
                )}
                {categoryName && (
                  <span className="inline-flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    {categoryName}
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#FF5533] transition-colors line-clamp-1">
                {name}
              </h3>

              {/* Description */}
              {description && (
                <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                  {description}
                </p>
              )}
            </div>

            {/* Bottom row: Rating + Price + View Details */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 text-sm">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-gray-900">
                  {attraction.rating ?? 4.7}
                </span>
                {(attraction.reviews_count ?? 0) > 0 && (
                  <span className="text-gray-400">
                    ({(attraction.reviews_count ?? 0).toLocaleString()})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xl font-bold text-gray-900">
                    {formatPrice(attraction.price ?? 0)}
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center px-5 py-2 bg-[#FF5533] text-white rounded-xl font-semibold text-sm hover:bg-[#e84a2a] transition-colors shadow-md shadow-[#FF5533]/20">
                  {t('View Details', 'عرض التفاصيل', 'Voir les détails')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════ */
/*  Main Page                                                            */
/* ═══════════════════════════════════════════════════════════════════════ */
export default function AttractionsListingPage() {
  const { t, language, formatPrice, dir } = useSettings();

  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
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
        const [attractionsData, categoriesData, citiesData] = await Promise.all([
          getAttractions(),
          getCategories(),
          getCities(),
        ]);
        if (!cancelled) {
          setAttractions(attractionsData.filter((a) => a.is_active !== false));
          setCategories(categoriesData);
          setCities(citiesData);
        }
      } catch (err: unknown) {
        const e = err instanceof Error ? err : null;
        if (cancelled || e?.name === 'AbortError' || e?.message?.includes('abort')) return;
        console.error('Error loading attractions:', err);
        if (!cancelled) setError(t('Failed to load attractions. Please try again.', 'فشل تحميل المعالم السياحية. يرجى المحاولة مرة أخرى.', 'Échec du chargement des attractions. Veuillez réessayer.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only fetch; `t` only used for error message
  }, []);

  // Filter and sort
  const filteredAttractions = useMemo(() => {
    let result = [...attractions];

    // Search filter (name + description)
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((a) => {
        const name = language === 'ar' ? a.name_ar : a.name_en;
        const desc = language === 'ar' ? a.description_ar : a.description_en;
        return name.toLowerCase().includes(q) || (desc && desc.toLowerCase().includes(q));
      });
    }

    // Category filter
    if (selectedCategory) {
      result = result.filter((a) => a.category_id === selectedCategory);
    }

    // City filter
    if (selectedCity) {
      result = result.filter((a) => a.city_id === selectedCity);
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
            new Date(b.created_at ?? '').getTime() - new Date(a.created_at ?? '').getTime(),
        );
        break;
      case 'popular':
        result.sort((a, b) => (b.reviews_count ?? 0) - (a.reviews_count ?? 0));
        break;
    }

    return result;
  }, [attractions, search, selectedCategory, selectedCity, sortBy, language]);

  // Pagination
  const totalPages = Math.ceil(filteredAttractions.length / ITEMS_PER_PAGE);
  const paginatedAttractions = filteredAttractions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const showingFrom = filteredAttractions.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const showingTo = Math.min(currentPage * ITEMS_PER_PAGE, filteredAttractions.length);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, selectedCity, sortBy]);

  // Active filter chips
  const activeFilters: { key: string; label: string; clear: () => void }[] = [];
  if (search) {
    activeFilters.push({
      key: 'search',
      label: `"${search}"`,
      clear: () => setSearch(''),
    });
  }
  if (selectedCategory) {
    const cat = categories.find((c) => c.id === selectedCategory);
    activeFilters.push({
      key: 'category',
      label: cat
        ? language === 'ar'
          ? cat.name_ar
          : cat.name_en
        : selectedCategory,
      clear: () => setSelectedCategory(''),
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
    setSelectedCategory('');
    setSelectedCity('');
    setSortBy('');
  };

  // Generate page numbers
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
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
          placeholder={t('Search attractions...', 'ابحث عن المعالم...', 'Rechercher des attractions...')}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-900 placeholder-gray-400"
        />
      </div>

      {/* Category */}
      <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700 min-w-[140px]"
      >
        <option value="">{t('All Categories', 'جميع الفئات', 'Toutes les catégories')}</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {language === 'ar' ? cat.name_ar : cat.name_en}
          </option>
        ))}
      </select>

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
      <SEO title="Attractions | Tamazirtino" description="Explore the top attractions and landmarks across Morocco with Tamazirtino." />
      {/* ═══════════ Professional Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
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
            <MapPinned className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div
            className="absolute bottom-12 start-[8%] text-white/10"
            animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <Star className="w-14 h-14 sm:w-16 sm:h-16" />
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
              {t('Attractions', 'المعالم السياحية', 'Attractions')}
            </span>
          </motion.div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2 flex items-center gap-3">
                {t('Explore Attractions', 'استكشف المعالم السياحية', 'Explorer les attractions')}
                <motion.span
                  animate={{ rotate: [0, 15, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                >
                  <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-yellow-300" />
                </motion.span>
              </h1>
              <p className="text-white/70 text-sm sm:text-base max-w-lg">
                {t(
                  'Discover the most iconic places and hidden gems across Morocco.',
                  'اكتشف أشهر الأماكن والجواهر المخفية في جميع أنحاء المغرب.',
                  'Découvrez les lieux les plus emblématiques et les trésors cachés à travers le Maroc.',
                )}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="flex items-center gap-3"
            >
              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2.5 rounded-xl text-white text-sm font-medium">
                <MapPinned className="w-4 h-4 text-yellow-300" />
                <span>{filteredAttractions.length} {t('Attractions', 'معلم', 'Attractions')}</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2.5 rounded-xl text-white text-sm font-medium">
                <Compass className="w-4 h-4 text-yellow-300" />
                <span>{categories.length} {t('Categories', 'فئات', 'Catégories')}</span>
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
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">{t('All Categories', 'جميع الفئات', 'Toutes les catégories')}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {language === 'ar' ? cat.name_ar : cat.name_en}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">{t('All Cities', 'جميع المدن', 'Toutes les villes')}</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {language === 'ar' ? city.name_ar : city.name_en}
                      </option>
                    ))}
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">{t('Sort By', 'ترتيب حسب', 'Trier par')}</option>
                    <option value="popular">{t('Popular', 'الأكثر شعبية', 'Populaire')}</option>
                    <option value="price-asc">{t('Price: Low to High', 'السعر: من الأقل للأعلى', 'Prix : croissant')}</option>
                    <option value="price-desc">{t('Price: High to Low', 'السعر: من الأعلى للأقل', 'Prix : décroissant')}</option>
                    <option value="rating">{t('Rating', 'التقييم', 'Note')}</option>
                    <option value="newest">{t('Newest', 'الأحدث', 'Plus récent')}</option>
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
            `Showing ${showingFrom}-${showingTo} of ${filteredAttractions.length} attractions`,
            `عرض ${showingFrom}-${showingTo} من ${filteredAttractions.length} معلم سياحي`,
            `Affichage ${showingFrom}-${showingTo} sur ${filteredAttractions.length} attractions`,
          )}
        </motion.p>

        {/* Attractions Grid / List */}
        <AnimatePresence mode="wait">
          {filteredAttractions.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-20"
            >
              <MapPinned className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                {t('No attractions match your filters.', 'لا توجد معالم تطابق الفلاتر.', 'Aucune attraction ne correspond à vos filtres.')}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-[#FF5533] hover:text-[#e84a2a] font-medium text-sm mt-2"
                >
                  {t('Clear all filters', 'مسح جميع الفلاتر', 'Effacer tous les filtres')}
                </button>
              )}
            </motion.div>
          ) : viewMode === 'grid' ? (
            <motion.div
              key={`grid-${selectedCategory}-${selectedCity}-${sortBy}-${search}-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {paginatedAttractions.map((attraction, index) => (
                <GridAttractionCard
                  key={attraction.id}
                  attraction={attraction}
                  index={index}
                  language={language}
                  t={t}
                  formatPrice={formatPrice}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`list-${selectedCategory}-${selectedCity}-${sortBy}-${search}-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4"
            >
              {paginatedAttractions.map((attraction, index) => (
                <ListAttractionCard
                  key={attraction.id}
                  attraction={attraction}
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
                `Showing ${showingFrom}-${showingTo} of ${filteredAttractions.length} attractions`,
                `عرض ${showingFrom}-${showingTo} من ${filteredAttractions.length} معلم سياحي`,
              )}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-[#FF5533] hover:text-white hover:border-[#FF5533] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-200 transition-all duration-200 shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {getPageNumbers().map((page, idx) =>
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

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-[#FF5533] hover:text-white hover:border-[#FF5533] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-200 transition-all duration-200 shadow-sm"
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
