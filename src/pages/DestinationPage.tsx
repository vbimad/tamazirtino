import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Clock,
  Star,
  MapPin,
  Users,
  MessageSquare,
  Compass,
  ChevronRight,
  Home,
} from 'lucide-react';
import { getDestinationBySlug, getDestinations, getTours, getCityBySlug } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Footer } from '../components/Footer';
import type { Destination, Tour } from '../types';

import { fadeUp, fadeIn, staggerContainer, staggerItem } from '../lib/animations';

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function DestinationPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, formatPrice } = useSettings();

  const [destination, setDestination] = useState<Destination | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [relatedDestinations, setRelatedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);
      try {
        if (!slug) {
          setNotFound(true);
          return;
        }

        const found = await getDestinationBySlug(slug);
        if (cancelled) return;

        if (!found) {
          setNotFound(true);
          return;
        }

        setDestination(found);

        // Related destinations (exclude current, max 4)
        const allDestinations = await getDestinations();
        if (cancelled) return;
        const related = allDestinations.filter((d) => d.id !== found.id).slice(0, 4);
        setRelatedDestinations(related);

        // Resolve the city_id: use destination's city_id, or find city by slug
        let cityId = found.city_id;
        if (!cityId) {
          const city = await getCityBySlug(slug!);
          if (city) cityId = city.id;
        }

        // Fetch only tours for this city (show nothing if no city linked)
        const toursData = cityId
          ? await getTours({ active: true, city_id: cityId })
          : [];
        if (cancelled) return;
        setTours(toursData);
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // ---------- Loading state ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="h-[380px] sm:h-[480px] bg-gray-200" />
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
            <div className="flex gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 w-40 bg-gray-200 rounded-xl" />
              ))}
            </div>
            <div className="h-8 w-1/3 bg-gray-200 rounded" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-gray-200 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Not Found ----------
  if (notFound || !destination) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-24 h-24 rounded-full bg-[#FF5533]/10 flex items-center justify-center mx-auto mb-6">
              <Compass className="w-12 h-12 text-[#FF5533]" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              {t('Destination Not Found', 'الوجهة غير موجودة', 'Destination introuvable')}
            </h1>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              {t(
                'The destination you are looking for does not exist or has been removed.',
                'الوجهة التي تبحث عنها غير موجودة أو تمت إزالتها.',
                'La destination que vous recherchez n\'existe pas ou a été supprimée.',
              )}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <Home className="w-5 h-5" />
              {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
            </Link>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  const destName = language === 'ar' ? destination.name_ar : destination.name_en;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ================================================================== */}
      {/* Hero Section */}
      {/* ================================================================== */}
      <motion.div
        className="relative h-[340px] sm:h-[480px] overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={fadeIn}
      >
        {/* Background image */}
        <div className="absolute inset-0">
          <ImageWithFallback
            src={destination.image}
            alt={destName}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FF5533]/15 to-transparent" />

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb */}
            <motion.nav
              className="flex items-center gap-2 text-white/70 text-sm mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Link to="/" className="hover:text-white transition-colors">
                {t('Home', 'الرئيسية', 'Accueil')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white/50">
                {t('Destinations', 'الوجهات', 'Destinations')}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white font-medium truncate max-w-[200px]">
                {destName}
              </span>
            </motion.nav>

            {/* Title */}
            <motion.h1
              className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {destName}
            </motion.h1>

            {/* Rating */}
            {(destination.rating ?? 0) > 0 && (
              <motion.div
                className="flex items-center gap-2 mb-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        (destination.rating ?? 0) >= star
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-white/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-white font-semibold">
                  {(destination.rating ?? 0).toFixed(1)}
                </span>
              </motion.div>
            )}

            {/* Stats bar */}
            <motion.div
              className="flex flex-wrap items-center gap-3 mt-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <span className="bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full flex items-center gap-2">
                <Compass className="w-4 h-4" />
                {destination.activities_count} {t('Activities', 'الأنشطة', 'Activités')}
              </span>
              <span className="bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                {(destination.reviews_count ?? 0).toLocaleString()} {t('Reviews', 'التقييمات', 'Avis')}
              </span>
              <span className="bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full flex items-center gap-2">
                <Users className="w-4 h-4" />
                {(destination.travelers_count ?? 0).toLocaleString()} {t('Travelers', 'المسافرين', 'Voyageurs')}
              </span>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        {/* ================================================================== */}
        {/* Highlights Section */}
        {/* ================================================================== */}
        <motion.div
          className="mb-14"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            {t(`Why Visit ${destName}`, `لماذا تزور ${destName}`, `Pourquoi visiter ${destName}`)}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              className="bg-white rounded-2xl p-6 shadow-sm"
              custom={0}
              variants={fadeUp}
            >
              <div className="w-12 h-12 bg-[#FF5533]/10 rounded-xl flex items-center justify-center mb-4">
                <Compass className="w-6 h-6 text-[#FF5533]" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">
                {t('Unique Activities', 'أنشطة فريدة', 'Activités uniques')}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {t(
                  `Discover ${destination.activities_count} unique activities and experiences that make ${destName} an unforgettable destination.`,
                  `اكتشف ${destination.activities_count} نشاط فريد وتجارب تجعل ${destName} وجهة لا تنسى.`,
                  `Découvrez ${destination.activities_count} activités uniques et expériences qui font de ${destName} une destination inoubliable.`,
                )}
              </p>
            </motion.div>

            <motion.div
              className="bg-white rounded-2xl p-6 shadow-sm"
              custom={1}
              variants={fadeUp}
            >
              <div className="w-12 h-12 bg-[#FF5533]/10 rounded-xl flex items-center justify-center mb-4">
                <Star className="w-6 h-6 text-[#FF5533]" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">
                {t('Highly Rated', 'تقييم عالي', 'Très bien noté')}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {t(
                  `Rated ${(destination.rating ?? 0).toFixed(1)} out of 5 based on ${(destination.reviews_count ?? 0).toLocaleString()} traveler reviews.`,
                  `تقييم ${(destination.rating ?? 0).toFixed(1)} من 5 بناء على ${(destination.reviews_count ?? 0).toLocaleString()} تقييم من المسافرين.`,
                  `Noté ${(destination.rating ?? 0).toFixed(1)} sur 5 basé sur ${(destination.reviews_count ?? 0).toLocaleString()} avis de voyageurs.`,
                )}
              </p>
            </motion.div>

            <motion.div
              className="bg-white rounded-2xl p-6 shadow-sm"
              custom={2}
              variants={fadeUp}
            >
              <div className="w-12 h-12 bg-[#FF5533]/10 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-[#FF5533]" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">
                {t('Popular Destination', 'وجهة شائعة', 'Destination populaire')}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {t(
                  `Trusted by ${(destination.travelers_count ?? 0).toLocaleString()} travelers who have explored this amazing destination.`,
                  `موثوق من ${(destination.travelers_count ?? 0).toLocaleString()} مسافر استكشفوا هذه الوجهة الرائعة.`,
                  `Approuvé par ${(destination.travelers_count ?? 0).toLocaleString()} voyageurs qui ont exploré cette destination incroyable.`,
                )}
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* ================================================================== */}
        {/* Tours Grid */}
        {/* ================================================================== */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
            {t(`Tours in ${destName}`, `جولات في ${destName}`, `Excursions à ${destName}`)}
          </h2>

          {tours.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
              <MapPin className="w-14 h-14 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                {t('No tours available yet.', 'لا توجد جولات متاحة حاليا.', 'Aucune excursion disponible pour le moment.')}
              </p>
              <p className="text-gray-400 text-sm">
                {t(
                  'Check back later for exciting new tours in this destination.',
                  'تحقق لاحقا لمعرفة الجولات الجديدة في هذه الوجهة.',
                  'Revenez plus tard pour découvrir de nouvelles excursions passionnantes dans cette destination.',
                )}
              </p>
            </div>
          ) : (
            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {tours.map((tour) => {
                const tourTitle = language === 'ar' ? tour.title_ar : tour.title_en;
                const tourCity = tour.city
                  ? language === 'ar'
                    ? tour.city.name_ar
                    : tour.city.name_en
                  : undefined;

                return (
                  <motion.div key={tour.id} variants={staggerItem}>
                    <Link
                      to={`/tours/${tour.slug}`}
                      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
                    >
                      {/* Image */}
                      <div className="relative h-52 overflow-hidden">
                        <ImageWithFallback
                          src={tour.image}
                          alt={tourTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                        {tour.badge && (
                          <span className="absolute top-3 left-3 bg-[#FF5533] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                            {tour.badge}
                          </span>
                        )}
                        {tourCity && (
                          <span className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {tourCity}
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <h3 className="font-bold text-gray-900 text-lg mb-3 group-hover:text-[#FF5533] transition-colors line-clamp-2">
                          {tourTitle}
                        </h3>

                        <div className="flex items-center justify-between mb-4">
                          <span className="flex items-center gap-1.5 text-sm text-gray-500">
                            <Clock className="w-4 h-4" />
                            {tour.duration} {tour.duration_unit}
                          </span>
                          <span className="text-xl font-bold text-[#FF5533]">
                            {formatPrice(tour.price)}
                          </span>
                        </div>

                        {tour.rating !== undefined && tour.rating > 0 && (
                          <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-4">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="font-medium text-gray-700">
                              {tour.rating.toFixed(1)}
                            </span>
                            {tour.reviews_count !== undefined && (
                              <span>({tour.reviews_count.toLocaleString()})</span>
                            )}
                          </div>
                        )}

                        <div className="pt-4 border-t border-gray-100">
                          <span className="text-[#FF5533] text-sm font-semibold group-hover:underline flex items-center gap-1">
                            {t('View Details', 'عرض التفاصيل', 'Voir les détails')}
                            <ChevronRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </motion.div>

        {/* ================================================================== */}
        {/* Related Destinations */}
        {/* ================================================================== */}
        {relatedDestinations.length > 0 && (
          <motion.div
            className="mt-20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
          >
            <motion.h2
              className="text-2xl md:text-3xl font-bold text-gray-900 mb-8"
              custom={0}
              variants={fadeUp}
            >
              {t('Explore Other Destinations', 'استكشف وجهات أخرى', 'Explorer d\'autres destinations')}
            </motion.h2>

            <motion.div
              className="grid grid-cols-2 lg:grid-cols-4 gap-6"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {relatedDestinations.map((dest) => {
                const name = language === 'ar' ? dest.name_ar : dest.name_en;
                return (
                  <motion.div key={dest.id} variants={staggerItem}>
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                    >
                      <div className="relative h-44 overflow-hidden">
                        <ImageWithFallback
                          src={dest.image}
                          alt={name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <h3 className="text-white font-bold text-lg mb-1 truncate">
                            {name}
                          </h3>
                          <div className="flex items-center gap-3 text-white/80 text-xs">
                            <span className="flex items-center gap-1">
                              <Compass className="w-3 h-3" />
                              {dest.activities_count}
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              {(dest.rating ?? 0).toFixed(1)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {(dest.travelers_count ?? 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}
