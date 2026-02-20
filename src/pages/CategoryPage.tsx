import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, MapPin, Tag, ChevronRight, Home, Layers } from 'lucide-react';
import { getCategories, getAttractions } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Footer } from '../components/Footer';
import type { Category, Attraction } from '../types';

import { fadeUp, fadeIn, staggerContainer, staggerItem } from '../lib/animations';

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, formatPrice } = useSettings();

  const [category, setCategory] = useState<Category | null>(null);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [relatedCategories, setRelatedCategories] = useState<Category[]>([]);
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

        const allCategories = await getCategories();
        if (cancelled) return;

        const found = allCategories.find((c) => c.slug === slug);
        if (!found) {
          setNotFound(true);
          return;
        }

        setCategory(found);

        // Related categories (exclude current, max 6)
        const related = allCategories
          .filter((c) => c.id !== found.id && c.is_active !== false)
          .slice(0, 6);
        setRelatedCategories(related);

        // Attractions for this category
        const attractionsData = await getAttractions({ category_id: found.id });
        if (cancelled) return;
        setAttractions(attractionsData.filter((a) => a.is_active !== false));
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
          <div className="h-[350px] sm:h-[420px] bg-gray-200" />
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
            <div className="h-8 w-1/3 bg-gray-200 rounded" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Not Found ----------
  if (notFound || !category) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-24 h-24 rounded-full bg-[#FF5533]/10 flex items-center justify-center mx-auto mb-6">
              <Layers className="w-12 h-12 text-[#FF5533]" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              {t('Category Not Found', 'الفئة غير موجودة', 'Catégorie introuvable')}
            </h1>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              {t(
                'The category you are looking for does not exist or has been removed.',
                'الفئة التي تبحث عنها غير موجودة أو تمت إزالتها.',
                'La catégorie que vous recherchez n\'existe pas ou a été supprimée.',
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

  const categoryName = language === 'ar' ? category.name_ar : category.name_en;
  const categoryDescription = language === 'ar' ? category.description_ar : category.description_en;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ================================================================== */}
      {/* Hero Section */}
      {/* ================================================================== */}
      <motion.div
        className="relative h-[320px] sm:h-[420px] overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={fadeIn}
      >
        {/* Background image */}
        <div className="absolute inset-0">
          <ImageWithFallback
            src={category.image}
            alt={categoryName}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FF5533]/20 to-transparent" />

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
                {t('Categories', 'الفئات', 'Catégories')}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white font-medium truncate max-w-[200px]">
                {categoryName}
              </span>
            </motion.nav>

            {/* Category icon badge */}
            {category.icon && (
              <motion.span
                className="inline-block bg-[#FF5533] text-white text-sm font-bold px-4 py-1.5 rounded-full mb-3"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                {category.icon} {categoryName}
              </motion.span>
            )}

            {/* Title */}
            <motion.h1
              className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-3 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {categoryName}
            </motion.h1>

            {/* Description */}
            {categoryDescription && (
              <motion.p
                className="text-white/80 text-lg max-w-2xl leading-relaxed"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {categoryDescription}
              </motion.p>
            )}

            {/* Stats */}
            <motion.div
              className="flex items-center gap-4 mt-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <span className="bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                {attractions.length} {t('attractions', 'معالم', 'attractions')}
              </span>
              {(category.tours_count ?? 0) > 0 && (
                <span className="bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-3 py-1.5 rounded-full">
                  {category.tours_count} {t('tours', 'جولات', 'excursions')}
                </span>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ================================================================== */}
      {/* Attractions Grid */}
      {/* ================================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">
            {t(`Attractions in ${categoryName}`, `المعالم في ${categoryName}`, `Attractions dans ${categoryName}`)}
          </h2>

          {attractions.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
              <Tag className="w-14 h-14 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                {t('No attractions available yet.', 'لا توجد معالم متاحة حاليا.', 'Aucune attraction disponible pour le moment.')}
              </p>
              <p className="text-gray-400 text-sm">
                {t(
                  'Check back later for new additions to this category.',
                  'تحقق لاحقا لمعرفة الإضافات الجديدة لهذه الفئة.',
                  'Revenez plus tard pour découvrir les nouvelles additions à cette catégorie.',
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
              {attractions.map((attraction) => {
                const name = language === 'ar' ? attraction.name_ar : attraction.name_en;
                const cityName = attraction.city
                  ? language === 'ar'
                    ? attraction.city.name_ar
                    : attraction.city.name_en
                  : undefined;

                return (
                  <motion.div key={attraction.id} variants={staggerItem}>
                    <Link
                      to={`/attractions/${attraction.slug}`}
                      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
                    >
                      {/* Image */}
                      <div className="relative h-52 overflow-hidden">
                        <ImageWithFallback
                          src={attraction.image}
                          alt={name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                        {attraction.badge && (
                          <span className="absolute top-3 left-3 bg-[#FF5533] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                            {attraction.badge}
                          </span>
                        )}
                        {cityName && (
                          <span className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {cityName}
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <h3 className="font-bold text-gray-900 text-lg mb-3 group-hover:text-[#FF5533] transition-colors line-clamp-2">
                          {name}
                        </h3>

                        {/* Rating & Price */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-1.5 text-sm text-gray-500">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="font-medium text-gray-700">
                              {(attraction.rating ?? 0).toFixed(1)}
                            </span>
                            <span>({(attraction.reviews_count ?? 0).toLocaleString()})</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-gray-400 block">
                              {t('from', 'من', 'à partir de')}
                            </span>
                            <span className="text-xl font-bold text-[#FF5533]">
                              {formatPrice(attraction.price ?? 0)}
                            </span>
                          </div>
                        </div>

                        {/* CTA */}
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
        {/* Related Categories */}
        {/* ================================================================== */}
        {relatedCategories.length > 0 && (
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
              {t('Explore Other Categories', 'استكشف فئات أخرى', 'Explorer d\'autres catégories')}
            </motion.h2>

            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {relatedCategories.map((cat) => {
                const catName = language === 'ar' ? cat.name_ar : cat.name_en;
                return (
                  <motion.div key={cat.id} variants={staggerItem}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                    >
                      <div className="relative h-32 overflow-hidden">
                        <ImageWithFallback
                          src={cat.image}
                          alt={catName}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <h3 className="text-white font-semibold text-sm text-center truncate">
                            {cat.icon && <span className="mr-1">{cat.icon}</span>}
                            {catName}
                          </h3>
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
