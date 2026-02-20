import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Users,
  Check,
  X,
  Star,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Calendar,
  Shield,
  Share2,
  Expand,
} from 'lucide-react';
import { getTourBySlug, getTours } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { WishlistButton } from '../components/WishlistButton';
import { Footer } from '../components/Footer';
import ShareButtons from '../components/ShareButtons';
import TourItinerary from '../components/tour/TourItinerary';
import TourReviews from '../components/tour/TourReviews';
import TourFAQ from '../components/tour/TourFAQ';
import SEO from '../components/SEO';
import { fadeIn } from '../lib/animations';
import type { Tour } from '../types';

// ---------------------------------------------------------------------------
// Star Rating Component
// ---------------------------------------------------------------------------
function StarRating({ rating, reviewsCount, size = 'md' }: { rating: number; reviewsCount?: number; size?: 'sm' | 'md' | 'lg' }) {
  const { t } = useSettings();
  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };
  const textClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`${sizeClasses[size]} ${
              i < Math.round(rating)
                ? 'fill-yellow-400 text-yellow-400'
                : i < rating
                ? 'fill-yellow-400/50 text-yellow-400'
                : 'text-gray-200 fill-gray-200'
            }`}
          />
        ))}
      </div>
      <span className={`${textClasses[size]} font-medium text-gray-700`}>{rating.toFixed(1)}</span>
      {reviewsCount !== undefined && (
        <span className={`${textClasses[size]} text-gray-400`}>({reviewsCount} {t('reviews', 'تقييمات', 'avis')})</span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function TourDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, dir, formatPrice } = useSettings();

  const [tour, setTour] = useState<Tour | null>(null);
  const [relatedTours, setRelatedTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  // liked state removed — now using WishlistButton

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setNotFound(false);
      try {
        if (!slug) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = await getTourBySlug(slug);
        if (cancelled) return;
        if (!data) {
          setNotFound(true);
          return;
        }
        setTour(data);
        setSelectedImage(data.image ?? null);

        // Fetch related tours from same city (limit to 4 so we have 3 after excluding current)
        const allTours = await getTours({ city_id: data.city_id, active: true, limit: 4 });
        if (!cancelled) setRelatedTours(allTours.filter((t) => t.id !== data.id).slice(0, 3));
      } catch (err: unknown) {
        const e = err instanceof Error ? err : null;
        if (cancelled || e?.name === 'AbortError' || e?.message?.includes('abort')) return;
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => { cancelled = true; };
  }, [slug]);

  const allImages = useMemo(
    () => (tour ? [tour.image, ...(tour.gallery || [])].filter(Boolean) : []),
    [tour],
  );

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setShowLightbox(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setShowLightbox(false);
  }, []);

  const nextImage = useCallback(() => {
    setLightboxIndex((prev) => (prev + 1) % allImages.length);
  }, [allImages.length]);

  const prevImage = useCallback(() => {
    setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  }, [allImages.length]);

  // Handle keyboard navigation in lightbox
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (!showLightbox) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showLightbox, closeLightbox, nextImage, prevImage]);

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-8">
            <div className="h-8 w-32 bg-gray-200 rounded" />
            <div className="h-[400px] bg-gray-200 rounded-2xl" />
            <div className="flex gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-24 h-24 bg-gray-200 rounded-lg" />
              ))}
            </div>
            <div className="h-10 w-2/3 bg-gray-200 rounded" />
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
              <div className="h-4 bg-gray-200 rounded w-4/6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 404
  if (notFound || !tour) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="text-8xl font-bold text-gray-200">404</div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('Tour Not Found', 'الجولة غير موجودة', 'Excursion introuvable')}
            </h1>
            <p className="text-gray-500 max-w-md mx-auto">
              {t(
                'The tour you are looking for does not exist or has been removed.',
                'الجولة التي تبحث عنها غير موجودة أو تمت إزالتها.',
                'L\'excursion que vous recherchez n\'existe pas ou a été supprimée.',
              )}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const title = language === 'ar' ? tour.title_ar : tour.title_en;
  const description = language === 'ar' ? tour.description_ar : tour.description_en;
  const cityName = tour.city
    ? language === 'ar'
      ? tour.city.name_ar
      : tour.city.name_en
    : '';

  return (
    <div dir={dir} className="min-h-screen bg-gray-50 flex flex-col">
      <SEO
        title={`${title} | Tamazirtino`}
        description={description?.slice(0, 160) || `Explore ${title} with Tamazirtino.`}
        image={tour.image}
        type="article"
      />
      {/* ============ Lightbox ============ */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              aria-label="Close"
              className="absolute top-4 end-4 z-10 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Counter */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/10 text-white text-sm font-medium backdrop-blur-sm">
              {lightboxIndex + 1} / {allImages.length}
            </div>

            {/* Navigation */}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  aria-label="Previous image"
                  className="absolute start-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                  aria-label="Next image"
                  className="absolute end-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            {/* Image */}
            <motion.img
              key={lightboxIndex}
              src={allImages[lightboxIndex]}
              alt={title}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            />

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 px-4"
                onClick={(e) => e.stopPropagation()}
              >
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setLightboxIndex(idx)}
                    className={`h-14 w-20 rounded-lg overflow-hidden transition-all flex-shrink-0 ${
                      idx === lightboxIndex
                        ? 'ring-2 ring-white opacity-100 scale-105'
                        : 'opacity-50 hover:opacity-80'
                    }`}
                  >
                    <img src={img} alt={`${title} ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Back button */}
        <motion.div variants={fadeIn} initial="hidden" animate="visible">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-[#FF5533] transition-colors mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
          </Link>
        </motion.div>

        {/* ============ Hero Image Section ============ */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="relative rounded-2xl overflow-hidden mb-4"
        >
          <img
            src={selectedImage || tour.image}
            alt={title}
            className="w-full h-[300px] sm:h-[400px] lg:h-[500px] object-cover cursor-pointer"
            onClick={() => openLightbox(allImages.indexOf(selectedImage || tour.image))}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Overlay content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-3 mb-3">
              {tour.badge && (
                <span className="bg-[#FF5533] text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">
                  {tour.badge}
                </span>
              )}
              {cityName && (
                <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {cityName}
                </span>
              )}
              {tour.duration && (
                <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {tour.duration} {t(tour.duration_unit ?? 'hours', tour.duration_unit === 'hours' ? 'ساعات' : 'أيام', tour.duration_unit === 'hours' ? 'heures' : 'jours')}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white drop-shadow-lg mb-3">
              {title}
            </h1>

            {/* Rating */}
            {tour.rating && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.round(tour.rating || 0)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-white/30 fill-white/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-white font-medium">{tour.rating.toFixed(1)}</span>
                {tour.reviews_count && (
                  <span className="text-white/60 text-sm">
                    ({tour.reviews_count} {t('reviews', 'تقييمات', 'avis')})
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Action buttons on hero */}
          <div className="absolute top-4 end-4 flex items-center gap-2">
            <WishlistButton
              item={{
                id: tour.id,
                type: 'tour',
                slug: tour.slug || '',
                title_en: tour.title_en,
                title_ar: tour.title_ar,
                image: tour.image ?? '',
                price: tour.price,
              }}
              variant="inline"
            />
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title, url: window.location.href });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                }
              }}
              aria-label="Share"
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-all"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => openLightbox(allImages.indexOf(selectedImage || tour.image))}
              aria-label="View fullscreen"
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-all"
            >
              <Expand className="w-5 h-5" />
            </button>
          </div>

          {/* Image count */}
          {allImages.length > 1 && (
            <div className="absolute bottom-4 end-4 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-sm font-medium">
              {allImages.indexOf(selectedImage || tour.image) + 1} / {allImages.length}
            </div>
          )}
        </motion.div>

        {/* ============ Thumbnail Gallery ============ */}
        {allImages.length > 1 && (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="flex gap-2 sm:gap-3 overflow-x-auto pb-4 mb-8 scrollbar-thin"
          >
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedImage(img ?? null);
                }}
                onDoubleClick={() => openLightbox(idx)}
                className={`flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 transition-all ${
                  selectedImage === img
                    ? 'border-[#FF5533] ring-2 ring-[#FF5533]/20 scale-105'
                    : 'border-transparent hover:border-gray-300 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`${title} ${idx + 1}`} loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
          </motion.div>
        )}

        {/* ============ Social Share ============ */}
        <motion.div variants={fadeIn} initial="hidden" animate="visible" className="mb-6">
          <ShareButtons
            url={typeof window !== 'undefined' ? window.location.href : ''}
            title={title}
            description={description}
            image={tour.image}
          />
        </motion.div>

        {/* ============ Main Content Grid ============ */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Left: Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {t('About This Tour', 'حول هذه الجولة', 'À propos de cette excursion')}
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{description}</p>
            </motion.div>

            {/* Includes / Excludes */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid sm:grid-cols-2 gap-6"
            >
              {/* Includes */}
              {tour.includes && tour.includes.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    {t("What's Included", 'ما هو مشمول', 'Ce qui est inclus')}
                  </h3>
                  <ul className="space-y-3">
                    {tour.includes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-600">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-green-600" />
                        </div>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Excludes */}
              {tour.excludes && tour.excludes.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <X className="w-4 h-4 text-red-600" />
                    </div>
                    {t("What's Not Included", 'ما هو غير مشمول', 'Ce qui n\'est pas inclus')}
                  </h3>
                  <ul className="space-y-3">
                    {tour.excludes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-600">
                        <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <X className="w-3 h-3 text-red-500" />
                        </div>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>

            {/* Key highlights */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {t('Tour Highlights', 'أبرز مميزات الجولة', 'Points forts de l\'excursion')}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-[#FF5533]/5 rounded-xl">
                  <Clock className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">
                    {tour.duration} {t(tour.duration_unit ?? 'hours', tour.duration_unit === 'hours' ? 'ساعات' : 'أيام', tour.duration_unit === 'hours' ? 'heures' : 'jours')}
                  </p>
                  <p className="text-xs text-gray-500">{t('Duration', 'المدة', 'Durée')}</p>
                </div>
                <div className="text-center p-4 bg-[#FF5533]/5 rounded-xl">
                  <Users className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">
                    {t('Max', 'الحد الأقصى', 'Max')} {tour.max_capacity}
                  </p>
                  <p className="text-xs text-gray-500">{t('Group Size', 'حجم المجموعة', 'Taille du groupe')}</p>
                </div>
                <div className="text-center p-4 bg-[#FF5533]/5 rounded-xl">
                  <Calendar className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">
                    {t('Daily', 'يوميا', 'Quotidien')}
                  </p>
                  <p className="text-xs text-gray-500">{t('Availability', 'التوفر', 'Disponibilité')}</p>
                </div>
                <div className="text-center p-4 bg-[#FF5533]/5 rounded-xl">
                  <Shield className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">
                    {t('Free', 'مجاني', 'Gratuite')}
                  </p>
                  <p className="text-xs text-gray-500">{t('Cancellation', 'الإلغاء', 'Annulation')}</p>
                </div>
              </div>
            </motion.div>

            {/* Tour Highlights (from highlights_en / highlights_ar) */}
            {((tour.highlights_en && tour.highlights_en.length > 0) ||
              (tour.highlights_ar && tour.highlights_ar.length > 0)) && (
              <motion.div
                variants={fadeIn}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {t('Tour Highlights', 'أبرز مميزات الجولة', 'Points forts de l\'excursion')}
                </h2>
                <ul className="space-y-3">
                  {(language === 'ar'
                    ? tour.highlights_ar || tour.highlights_en || []
                    : tour.highlights_en || tour.highlights_ar || []
                  ).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-600">
                      <div className="w-5 h-5 rounded-full bg-[#FF5533]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-[#FF5533]" />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Tour Itinerary */}
            <TourItinerary itinerary={tour.itinerary} />
          </div>

          {/* ============ Right Sidebar ============ */}
          <div className="space-y-6">
            {/* Sticky booking card */}
            <motion.div
              variants={fadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden sticky top-6"
            >
              {/* Price header */}
              <div className="bg-gradient-to-r from-[#FF5533] to-[#e64a2e] p-6 text-white">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{formatPrice(tour.price)}</span>
                  <span className="text-white/70">/ {t('person', 'شخص', 'personne')}</span>
                </div>
                {tour.original_price && tour.original_price > tour.price && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="line-through text-white/50 text-lg">
                      {formatPrice(tour.original_price)}
                    </span>
                    <span className="bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {Math.round(((tour.original_price - tour.price) / tour.original_price) * 100)}% {t('OFF', 'خصم', 'DE RÉDUCTION')}
                    </span>
                  </div>
                )}
                <p className="text-white/60 text-sm mt-1">
                  {t('Children 50% off', 'الأطفال خصم 50%', 'Enfants -50%')}
                </p>
              </div>

              {/* Info items */}
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-[#FF5533]/10 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-[#FF5533]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{t('Duration', 'المدة', 'Durée')}</p>
                    <p className="font-bold text-gray-900">
                      {tour.duration} {t(tour.duration_unit ?? 'hours', tour.duration_unit === 'hours' ? 'ساعات' : 'أيام', tour.duration_unit === 'hours' ? 'heures' : 'jours')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-[#FF5533]/10 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#FF5533]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{t('Max Capacity', 'السعة القصوى', 'Capacité maximale')}</p>
                    <p className="font-bold text-gray-900">
                      {tour.max_capacity} {t('people', 'أشخاص', 'personnes')}
                    </p>
                  </div>
                </div>

                {tour.rating && (
                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                    <div className="w-10 h-10 bg-[#FF5533]/10 rounded-lg flex items-center justify-center">
                      <Star className="w-5 h-5 text-[#FF5533]" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">{t('Rating', 'التقييم', 'Note')}</p>
                      <StarRating rating={tour.rating} reviewsCount={tour.reviews_count} size="sm" />
                    </div>
                  </div>
                )}

                {/* Book Now CTA */}
                <Link
                  to={`/booking/${tour.slug}`}
                  className="block w-full bg-[#FF5533] hover:bg-[#e64a2e] text-white text-center font-bold py-4 rounded-xl transition-all text-lg shadow-lg shadow-[#FF5533]/20 hover:shadow-xl hover:shadow-[#FF5533]/30 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Calendar className="w-5 h-5" />
                    {t('Book Now', 'احجز الآن', 'Réserver')}
                  </span>
                </Link>

                <p className="text-center text-xs text-gray-400">
                  {t('Free cancellation up to 48 hours before', 'إلغاء مجاني حتى 48 ساعة قبل الموعد', 'Annulation gratuite jusqu\'à 48 heures avant')}
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ============ Reviews Section ============ */}
        <div className="mb-12">
          <TourReviews reviews={tour.reviews} />
        </div>

        {/* ============ FAQ Section ============ */}
        <div className="mb-12">
          <TourFAQ faq={tour.faq} />
        </div>

        {/* ============ Mobile Sticky Book Now ============ */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40 shadow-2xl">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-gray-900">{formatPrice(tour.price)}</span>
                <span className="text-sm text-gray-500">/ {t('person', 'شخص', 'personne')}</span>
              </div>
              {tour.rating && (
                <div className="flex items-center gap-1 mt-0.5">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-gray-500">{tour.rating}</span>
                </div>
              )}
            </div>
            <Link
              to={`/booking/${tour.slug}`}
              className="bg-[#FF5533] hover:bg-[#e64a2e] text-white font-bold px-8 py-3 rounded-xl transition-colors flex items-center gap-2"
            >
              {t('Book Now', 'احجز الآن', 'Réserver')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* ============ Related Tours ============ */}
        {relatedTours.length > 0 && (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-12 lg:mb-16"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {t('You May Also Like', 'قد يعجبك أيضا', 'Vous aimerez aussi')}
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedTours.map((rt) => {
                const rtTitle = language === 'ar' ? rt.title_ar : rt.title_en;
                const rtCity = rt.city
                  ? language === 'ar'
                    ? rt.city.name_ar
                    : rt.city.name_en
                  : '';
                return (
                  <Link
                    key={rt.id}
                    to={`/tours/${rt.slug}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={rt.image}
                        alt={rtTitle}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      {rt.badge && (
                        <span className="absolute top-3 start-3 bg-[#FF5533] text-white text-xs font-bold px-3 py-1 rounded-full">
                          {rt.badge}
                        </span>
                      )}
                      <div className="absolute bottom-3 end-3 bg-white/90 backdrop-blur-sm text-[#FF5533] font-bold px-3 py-1 rounded-full text-sm">
                        {formatPrice(rt.price)}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-gray-900 group-hover:text-[#FF5533] transition-colors mb-2 line-clamp-1">
                        {rtTitle}
                      </h3>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {rt.duration} {rt.duration_unit}
                        </span>
                        {rtCity && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {rtCity}
                          </span>
                        )}
                      </div>
                      {rt.rating && (
                        <div className="mt-2">
                          <StarRating rating={rt.rating} size="sm" />
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Add bottom padding for mobile sticky bar */}
        <div className="lg:hidden h-20" />
      </div>

      <Footer />
    </div>
  );
}
