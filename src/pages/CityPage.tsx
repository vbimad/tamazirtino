import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, Star, MapPin } from 'lucide-react';
import { getCityBySlug, getTours } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import { fadeIn } from '../lib/animations';
import type { City, Tour } from '../types';

export default function CityPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, formatPrice } = useSettings();

  const [city, setCity] = useState<City | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setNotFound(false);
      setError(null);
      try {
        if (!slug) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const cityData = await getCityBySlug(slug);
        if (cancelled) return;
        if (!cityData) {
          setNotFound(true);
          return;
        }
        setCity(cityData);
        const toursData = await getTours({ city_id: cityData.id, active: true });
        if (!cancelled) setTours(toursData);
      } catch (err: unknown) {
        const e = err instanceof Error ? err : null;
        if (cancelled || e?.name === 'AbortError' || e?.message?.includes('abort')) return;
        console.error('Error loading city page:', err);
        if (!cancelled) {
          setError('Failed to load city data. Please try again.');
          setNotFound(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [slug]);

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="h-[350px] bg-gray-200" />
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
            <div className="h-8 w-1/3 bg-gray-200 rounded" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 w-24 bg-gray-200 rounded-full" />
              ))}
            </div>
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

  // 404
  if (notFound || !city) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center space-y-6 max-w-2xl">
            {error ? (
              <div className="p-6 bg-red-50 border border-red-100 rounded-2xl">
                <p className="text-red-600 font-medium mb-3">{error}</p>
                <button
                  onClick={() => {
                    setError(null);
                    setNotFound(false);
                    setLoading(true);
                    window.location.reload();
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                >
                  {t('Try Again', 'حاول مرة أخرى', 'Réessayer')}
                </button>
              </div>
            ) : (
              <>
                <div className="text-8xl font-bold text-gray-200">404</div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {t('City Not Found', 'المدينة غير موجودة', 'Ville introuvable')}
                </h1>
                <p className="text-gray-500 max-w-md mx-auto">
                  {t(
                    'The city you are looking for does not exist or has been removed.',
                    'المدينة التي تبحث عنها غير موجودة أو تمت إزالتها.',
                    'La ville que vous recherchez n\'existe pas ou a été supprimée.',
                  )}
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
                </Link>
              </>
            )}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const cityName = language === 'ar' ? city.name_ar : city.name_en;
  const cityDescription = language === 'ar' ? city.description_ar : city.description_en;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        className="relative h-[300px] sm:h-[400px] overflow-hidden"
      >
        <img
          src={city.image}
          alt={cityName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-8 left-0 right-0 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-4 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
            </Link>
            <h1 className="text-4xl sm:text-5xl font-bold text-white drop-shadow-lg">
              {cityName}
            </h1>
            <div className="flex items-center gap-4 mt-3">
              {(city.rating ?? 0) > 0 && (
                <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium">
                  <Star className="w-4 h-4 fill-yellow-400" />
                  {(city.rating ?? 0).toFixed(1)}
                </span>
              )}
              <span className="text-white/70 text-sm">
                {city.tours_count} {t('tours', 'جولات', 'excursions')}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1">
        {/* Description */}
        {cityDescription && (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-8"
          >
            <p className="text-gray-600 leading-relaxed text-lg max-w-3xl">
              {cityDescription}
            </p>
          </motion.div>
        )}

        {/* Services tags */}
        {city.services && city.services.length > 0 && (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-wrap gap-2 mb-10"
          >
            {city.services.map((service, idx) => (
              <span
                key={idx}
                className="bg-[#FF5533]/10 text-[#FF5533] text-sm font-medium px-4 py-2 rounded-full"
              >
                {service}
              </span>
            ))}
          </motion.div>
        )}

        {/* Tours grid */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {t(`Tours in ${cityName}`, `جولات في ${cityName}`, `Excursions à ${cityName}`)}
          </h2>

          {tours.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl">
              <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {t('No tours available yet for this city.', 'لا توجد جولات متاحة حاليا لهذه المدينة.', 'Aucune excursion disponible pour cette ville pour le moment.')}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tours.map((tour) => {
                const tourTitle = language === 'ar' ? tour.title_ar : tour.title_en;
                return (
                  <Link
                    key={tour.id}
                    to={`/tours/${tour.slug}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                  >
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={tour.image}
                        alt={tourTitle}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {tour.badge && (
                        <span className="absolute top-3 left-3 bg-[#FF5533] text-white text-xs font-bold px-3 py-1 rounded-full">
                          {tour.badge}
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-gray-900 text-lg group-hover:text-[#FF5533] transition-colors mb-3">
                        {tourTitle}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          {tour.duration} {tour.duration_unit}
                        </span>
                        <span className="text-lg font-bold text-[#FF5533]">
                          {formatPrice(tour.price)}
                        </span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <span className="text-[#FF5533] text-sm font-semibold group-hover:underline">
                          {t('View Details', 'عرض التفاصيل', 'Voir les détails')} &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
