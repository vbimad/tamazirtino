import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Star, MapPin, Tag, Users, ChevronRight, Home, Calendar } from 'lucide-react';
import { getAttractionBySlug, getAttractions, getTours } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { WishlistButton } from '../components/WishlistButton';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Footer } from '../components/Footer';
import type { Attraction, Tour } from '../types';

import { fadeUp, fadeIn } from '../lib/animations';
import { AttractionJourneyMap } from '../components/tour/AttractionJourneyMap';

// ---------------------------------------------------------------------------
// Star rating component
// ---------------------------------------------------------------------------

function StarRating({ rating, size = 20 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rating >= star;
        const half = !filled && rating >= star - 0.5;
        return (
          <svg
            key={star}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            className={filled || half ? 'text-yellow-400' : 'text-gray-300'}
          >
            {filled ? (
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill="currentColor"
              />
            ) : half ? (
              <>
                <defs>
                  <linearGradient id={`half-${star}`}>
                    <stop offset="50%" stopColor="currentColor" />
                    <stop offset="50%" stopColor="#D1D5DB" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  fill={`url(#half-${star})`}
                />
              </>
            ) : (
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill="currentColor"
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function AttractionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { t, formatPrice } = useSettings();

  const [attraction, setAttraction] = useState<Attraction | null>(null);
  const [related, setRelated] = useState<Attraction[]>([]);
  const [relatedTours, setRelatedTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        setLoading(true);
        setNotFound(false);
        const found = await getAttractionBySlug(slug!);
        if (cancelled) return;

        if (!found) {
          setNotFound(true);
          return;
        }

        setAttraction(found);

        // Related: same category, different attraction, max 3
        const all = await getAttractions();
        if (cancelled) return;
        const relatedItems = (all || [])
          .filter((a) => a.category_id === found.category_id && a.id !== found.id && a.is_active !== false)
          .slice(0, 3);
        setRelated(relatedItems);

        // Fetch related tours in the same city (for booking)
        if (found.city_id) {
          const tours = await getTours({ city_id: found.city_id, active: true });
          if (cancelled) return;
          setRelatedTours(tours || []);
        }
      } catch {
        setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, [slug]);

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // ---------- Loading state ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Hero skeleton */}
        <div className="relative h-[50vh] md:h-[60vh] bg-gray-200 animate-pulse" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
          <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse" />
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full animate-pulse" />
              <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse" />
              <div className="h-4 bg-gray-200 rounded w-4/6 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Not found ----------
  if (notFound || !attraction) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-24 h-24 rounded-full bg-[#FF5533]/10 flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-12 h-12 text-[#FF5533]" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">{t('Attraction Not Found', 'المعلم غير موجود', 'Attraction introuvable')}</h1>
            <p className="text-gray-500 mb-8 max-w-md">
              {t(
                'The attraction you are looking for does not exist or may have been removed.',
                'المعلم الذي تبحث عنه غير موجود أو ربما تمت إزالته.',
                'L\'attraction que vous recherchez n\'existe pas ou a peut-être été supprimée.',
              )}
            </p>
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <Home className="w-5 h-5" />
              {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
            </button>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  const name = t(attraction.name_en, attraction.name_ar);
  const description = t(attraction.description_en ?? '', attraction.description_ar ?? '');
  const categoryName = attraction.category
    ? t(attraction.category.name_en, attraction.category.name_ar)
    : undefined;
  const cityName = attraction.city
    ? t(attraction.city.name_en, attraction.city.name_ar)
    : undefined;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ================================================================== */}
      {/* Hero Section */}
      {/* ================================================================== */}
      <motion.div
        className="relative h-[50vh] md:h-[65vh] overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={fadeIn}
      >
        {/* Background image */}
        <div className="absolute inset-0">
          <ImageWithFallback
            src={attraction.image}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FF5533]/20 to-transparent" />

        {/* Back button */}
        <motion.button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 bg-white/15 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/25 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ArrowLeft className="w-4 h-4" />
          {t('Back', 'رجوع', 'Retour')}
        </motion.button>

        {/* Wishlist button */}
        <div className="absolute top-6 right-6 z-20">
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

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-5xl mx-auto">
            {/* Breadcrumb */}
            <motion.nav
              className="flex items-center gap-2 text-white/70 text-sm mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Link to="/" className="hover:text-white transition-colors">{t('Home', 'الرئيسية', 'Accueil')}</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white/50">{t('Attractions', 'المعالم', 'Attractions')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white font-medium truncate max-w-[200px]">{name}</span>
            </motion.nav>

            {/* Badge */}
            {attraction.badge && (
              <motion.span
                className="inline-block bg-[#FF5533] text-white text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wide"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                {attraction.badge}
              </motion.span>
            )}

            {/* Title */}
            <motion.h1
              className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {name}
            </motion.h1>

            {/* Meta row */}
            <motion.div
              className="flex flex-wrap items-center gap-4 text-white/90"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center gap-1.5">
                <StarRating rating={attraction.rating ?? 0} size={18} />
                <span className="font-semibold">{(attraction.rating ?? 0).toFixed(1)}</span>
                <span className="text-white/60">({(attraction.reviews_count ?? 0).toLocaleString()} {t('reviews', 'تقييمات', 'avis')})</span>
              </div>
              {categoryName && (
                <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  <Tag className="w-3.5 h-3.5" />
                  {categoryName}
                </div>
              )}
              {cityName && (
                <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  <MapPin className="w-3.5 h-3.5" />
                  {cityName}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ================================================================== */}
      {/* Content Section */}
      {/* ================================================================== */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 relative z-10 pb-20 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <motion.div
            className="lg:col-span-2 space-y-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {/* Description card */}
            <motion.div
              className="bg-white rounded-2xl shadow-xl p-8"
              custom={0}
              variants={fadeUp}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('About this attraction', 'حول هذا المعلم', 'À propos de cette attraction')}</h2>
              {description ? (
                <div className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {description}
                </div>
              ) : (
                <p className="text-gray-400 italic">{t('No description available yet.', 'لا يوجد وصف متاح بعد.', 'Aucune description disponible pour le moment.')}</p>
              )}
            </motion.div>

            {/* Details grid */}
            <motion.div
              className="bg-white rounded-2xl shadow-xl p-8"
              custom={1}
              variants={fadeUp}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('Details', 'التفاصيل', 'Détails')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <Star className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{(attraction.rating ?? 0).toFixed(1)}</div>
                  <div className="text-xs text-gray-500 mt-1">{t('Rating', 'التقييم', 'Note')}</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <Users className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{(attraction.reviews_count ?? 0).toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">{t('Reviews', 'التقييمات', 'Avis')}</div>
                </div>
                {categoryName && (
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <Tag className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                    <div className="text-lg font-bold text-gray-900 truncate">{categoryName}</div>
                    <div className="text-xs text-gray-500 mt-1">{t('Category', 'الفئة', 'Catégorie')}</div>
                  </div>
                )}
                {cityName && (
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <MapPin className="w-6 h-6 text-[#FF5533] mx-auto mb-2" />
                    <div className="text-lg font-bold text-gray-900 truncate">{cityName}</div>
                    <div className="text-xs text-gray-500 mt-1">{t('Location', 'الموقع', 'Emplacement')}</div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Journey Map / Tour Itinerary */}
            <motion.div custom={2} variants={fadeUp}>
              <AttractionJourneyMap
                itinerary={relatedTours[0]?.itinerary}
                attractionName={name}
              />
            </motion.div>
          </motion.div>

          {/* Sidebar - Price & CTA */}
          <motion.div
            className="space-y-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {/* Price card */}
            <motion.div
              className="bg-white rounded-2xl shadow-xl p-8 sticky top-6"
              custom={0}
              variants={fadeUp}
            >
              <div className="text-center mb-6">
                <div className="text-sm text-gray-500 uppercase tracking-wider mb-1">{t('Starting from', 'ابتداءً من', 'À partir de')}</div>
                <div className="text-5xl font-extrabold bg-gradient-to-r from-[#FF5533] to-[#FF6B4A] bg-clip-text text-transparent">
                  {formatPrice(attraction.price ?? 0)}
                </div>
                <div className="text-sm text-gray-400 mt-1">{t('per person', 'للشخص', 'par personne')}</div>
              </div>

              {/* Rating summary */}
              <div className="flex items-center justify-center gap-3 mb-6 py-4 border-y border-gray-100">
                <StarRating rating={attraction.rating ?? 0} size={16} />
                <span className="font-semibold text-gray-900">{(attraction.rating ?? 0).toFixed(1)}</span>
                <span className="text-gray-400 text-sm">({(attraction.reviews_count ?? 0).toLocaleString()})</span>
              </div>

              {/* Badge */}
              {attraction.badge && (
                <div className="flex justify-center mb-6">
                  <span className="inline-block bg-[#FF5533]/10 text-[#FF5533] text-sm font-bold px-4 py-1.5 rounded-full">
                    {attraction.badge}
                  </span>
                </div>
              )}

              {/* Book Now CTA */}
              {relatedTours.length > 0 ? (
                <Link
                  to={`/booking/${relatedTours[0].slug}`}
                  className="block w-full"
                >
                  <motion.div
                    className="w-full py-4 bg-gradient-to-r from-[#FF5533] to-[#FF6B4A] text-white font-bold text-lg rounded-xl shadow-lg shadow-[#FF5533]/30 hover:shadow-xl hover:shadow-[#FF5533]/40 transition-all duration-300 text-center"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Calendar className="w-5 h-5" />
                      {t('Book Now', 'احجز الآن', 'Réserver maintenant')}
                    </span>
                  </motion.div>
                </Link>
              ) : (
                <Link
                  to="/group-booking"
                  className="block w-full"
                >
                  <motion.div
                    className="w-full py-4 bg-gradient-to-r from-[#FF5533] to-[#FF6B4A] text-white font-bold text-lg rounded-xl shadow-lg shadow-[#FF5533]/30 hover:shadow-xl hover:shadow-[#FF5533]/40 transition-all duration-300 text-center"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Calendar className="w-5 h-5" />
                      {t('Book Now', 'احجز الآن', 'Réserver maintenant')}
                    </span>
                  </motion.div>
                </Link>
              )}

              <p className="text-center text-xs text-gray-400 mt-3">
                {t('Free cancellation available', 'إلغاء مجاني متاح', 'Annulation gratuite disponible')}
              </p>

              {/* Show related tour info if available */}
              {relatedTours.length > 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 mb-2">
                    {t('Book through related tour:', 'احجز من خلال الجولة المرتبطة:', 'Réservez via l\'excursion associée :')}
                  </p>
                  <Link
                    to={`/tours/${relatedTours[0].slug}`}
                    className="text-sm font-medium text-[#FF5533] hover:underline"
                  >
                    {t(relatedTours[0].title_en, relatedTours[0].title_ar)}
                  </Link>
                </div>
              )}

              {/* Quick info */}
              <div className="mt-6 space-y-3">
                {categoryName && (
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Tag className="w-4 h-4 text-[#FF5533]" />
                    <span>{categoryName}</span>
                  </div>
                )}
                {cityName && (
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-[#FF5533]" />
                    <span>{cityName}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* ================================================================ */}
        {/* Related Attractions */}
        {/* ================================================================ */}
        {related.length > 0 && (
          <motion.div
            className="mt-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            <motion.h2
              className="text-2xl md:text-3xl font-bold text-gray-900 mb-8"
              custom={0}
              variants={fadeUp}
            >
              {t('You might also like', 'قد يعجبك أيضاً', 'Vous pourriez aussi aimer')}
            </motion.h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item, index) => {
                const itemName = t(item.name_en, item.name_ar);
                const itemCategory = item.category
                  ? t(item.category.name_en, item.category.name_ar)
                  : undefined;

                return (
                  <motion.div
                    key={item.id}
                    custom={index + 1}
                    variants={fadeUp}
                  >
                    <Link
                      to={`/attractions/${item.slug}`}
                      className="group block bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                    >
                      {/* Image */}
                      <div className="relative h-48 overflow-hidden">
                        <ImageWithFallback
                          src={item.image}
                          alt={itemName}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        {item.badge && (
                          <span className="absolute top-3 left-3 bg-[#FF5533] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                            {item.badge}
                          </span>
                        )}
                        {itemCategory && (
                          <span className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded">
                            {itemCategory}
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-[#FF5533] transition-colors">
                          {itemName}
                        </h3>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-sm text-gray-500">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="font-medium text-gray-700">{(item.rating ?? 0).toFixed(1)}</span>
                            <span>({(item.reviews_count ?? 0).toLocaleString()})</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-gray-400 block">{t('from', 'من', 'à partir de')}</span>
                            <span className="text-xl font-bold text-[#FF5533]">{formatPrice(item.price ?? 0)}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
