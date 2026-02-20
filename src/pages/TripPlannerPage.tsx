// ============================================================================
// Tamazirtino — Trip Planner Page
// Select wishlist items, pick dates, get an optimized day-by-day itinerary
// ============================================================================

import { useState, useCallback, useMemo } from 'react';
import {
  MapPin, Calendar, Sparkles, Home, ChevronRight, Clock,
  Car, DollarSign, AlertTriangle, CheckSquare, Square,
  Compass, Save, ChevronDown, ChevronUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useWishlist } from '../contexts/WishlistContext';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';
import { getTourById } from '../lib/db/tours';
import { getAttractionById } from '../lib/db/attractions';
import { getDestinationById } from '../lib/db/destinations';
import {
  enrichTour,
  enrichAttraction,
  enrichDestination,
  optimizeItinerary,
  type EnrichedItem,
  type Itinerary,
  type ItineraryDay,
} from '../lib/itineraryOptimizer';
import { toast } from 'sonner';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'tamazirtino_saved_itinerary';

function toLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function TripPlannerPage() {
  const { wishlist, wishlistCount } = useWishlist();
  const { t, formatPrice, language, dir } = useSettings();

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(wishlist.map((w) => w.id)),
  );
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Results
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(() => new Set());

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const toggleItem = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(wishlist.map((w) => w.id)));
  }, [wishlist]);

  const deselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const toggleDay = useCallback((dayNum: number) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayNum)) next.delete(dayNum);
      else next.add(dayNum);
      return next;
    });
  }, []);

  const selectedCount = selectedIds.size;

  // Memoize today's date for min attribute
  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  // ---------------------------------------------------------------------------
  // Optimize handler
  // ---------------------------------------------------------------------------

  const handleOptimize = useCallback(async () => {
    if (selectedCount === 0 || !startDate || !endDate) return;

    setIsOptimizing(true);
    try {
      const selectedWishlistItems = wishlist.filter((w) => selectedIds.has(w.id));

      // Fetch full data for each item in parallel
      const enrichedPromises = selectedWishlistItems.map(async (item) => {
        if (item.type === 'tour') {
          const tour = await getTourById(item.id);
          if (tour) return enrichTour(item, tour);
        } else if (item.type === 'attraction') {
          const attraction = await getAttractionById(item.id);
          if (attraction) return enrichAttraction(item, attraction);
        } else if (item.type === 'destination') {
          const destination = await getDestinationById(item.id);
          if (destination) return enrichDestination(item, destination);
        }
        // Fallback if DB fetch fails
        return {
          id: item.id,
          type: item.type,
          slug: item.slug,
          titleEn: item.title_en,
          titleAr: item.title_ar,
          image: item.image,
          price: item.price,
          durationHours: item.type === 'tour' ? 3 : 1.5,
          citySlug: 'marrakech',
          cityNameEn: 'Marrakech',
          cityNameAr: 'مراكش',
        } satisfies EnrichedItem;
      });

      const enrichedItems = await Promise.all(enrichedPromises);
      const result = optimizeItinerary(
        enrichedItems,
        toLocalDate(startDate),
        toLocalDate(endDate),
      );

      setItinerary(result);
      // Expand all days by default
      setExpandedDays(new Set(result.days.map((d) => d.dayNumber)));

      toast.success(
        t(
          `Itinerary optimized! ${result.totalDays} day(s) planned.`,
          `تم تحسين المسار! تم التخطيط لـ ${result.totalDays} يوم (أيام).`,
          `Itinéraire optimisé ! ${result.totalDays} jour(s) planifié(s).`,
        ),
      );
    } catch (err) {
      console.error('[TripPlanner] Optimization failed:', err);
      toast.error(t('Optimization failed. Please try again.', 'فشل التحسين. يرجى المحاولة مرة أخرى.', 'L\'optimisation a échoué. Veuillez réessayer.'));
    } finally {
      setIsOptimizing(false);
    }
  }, [selectedCount, startDate, endDate, wishlist, selectedIds, t]);

  // ---------------------------------------------------------------------------
  // Save itinerary
  // ---------------------------------------------------------------------------

  const handleSave = useCallback(() => {
    if (!itinerary) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ itinerary, savedAt: Date.now(), startDate, endDate }),
      );
      toast.success(t('Itinerary saved!', 'تم حفظ المسار!', 'Itinéraire sauvegardé !'));
    } catch {
      toast.error(t('Failed to save itinerary.', 'فشل حفظ المسار.', 'Échec de la sauvegarde de l\'itinéraire.'));
    }
  }, [itinerary, startDate, endDate, t]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir={dir}>
      <SEO
        title={t('Trip Planner | Tamazirtino', 'مخطط الرحلة | تمازيرتينو', 'Planificateur de voyage | Tamazirtino')}
        description={t(
          'Plan your perfect Morocco trip with our smart itinerary optimizer.',
          'خطط لرحلتك المثالية في المغرب مع مُحسّن المسار الذكي.',
          'Planifiez votre voyage parfait au Maroc avec notre optimiseur d\'itinéraire intelligent.',
        )}
      />

      {/* ═══════════ Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        </div>

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div className="absolute top-8 end-[12%] text-white/10" animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
            <Sparkles className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div className="absolute bottom-12 start-[8%] text-white/10" animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
            <MapPin className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-1.5 text-sm text-white/60 mb-6">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
              <Home className="w-3.5 h-3.5" />
              {t('Home', 'الرئيسية', 'Accueil')}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('Trip Planner', 'مخطط الرحلة', 'Planificateur de voyage')}</span>
          </motion.div>

          <div className="flex items-end justify-between">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                {t('Trip Planner', 'مخطط الرحلة', 'Planificateur de voyage')}
              </h1>
              <p className="text-white/70 text-sm sm:text-base max-w-lg">
                {t(
                  'Select activities from your wishlist, pick your travel dates, and get an optimized day-by-day itinerary.',
                  'اختر الأنشطة من قائمة المفضلات، حدد تواريخ السفر، واحصل على مسار رحلة محسّن يوماً بيوم.',
                  'Sélectionnez des activités de vos favoris, choisissez vos dates de voyage et obtenez un itinéraire optimisé jour par jour.',
                )}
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

      {/* ═══════════ Content ═══════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        {wishlistCount === 0 ? (
          /* Empty wishlist state */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-[#FF5533]/10 flex items-center justify-center mx-auto mb-6">
              <Compass className="w-12 h-12 text-[#FF5533]" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              {t('Your wishlist is empty', 'قائمة المفضلات فارغة', 'Votre liste de favoris est vide')}
            </h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              {t(
                'Add tours and attractions to your wishlist first, then come back to plan your trip.',
                'أضف جولات ومعالم سياحية إلى قائمة المفضلات أولاً، ثم عد لتخطيط رحلتك.',
                'Ajoutez d\'abord des circuits et attractions à vos favoris, puis revenez planifier votre voyage.',
              )}
            </p>
            <Link
              to="/tours"
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <Compass className="w-5 h-5" />
              {t('Browse Tours', 'تصفح الجولات', 'Parcourir les circuits')}
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* ══════════ Left Panel — Config ══════════ */}
            <motion.div
              className="lg:col-span-2"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-4">
                {/* Select items */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">
                      {t('Select Activities', 'اختر الأنشطة', 'Sélectionner les activités')}
                    </h2>
                    <span className="text-sm text-gray-500">
                      {selectedCount}/{wishlistCount}
                    </span>
                  </div>

                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={selectAll}
                      className="text-xs text-[#FF5533] hover:text-[#e64a2e] font-medium transition-colors"
                    >
                      {t('Select all', 'تحديد الكل', 'Tout sélectionner')}
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      onClick={deselectAll}
                      className="text-xs text-gray-500 hover:text-gray-700 font-medium transition-colors"
                    >
                      {t('Deselect all', 'إلغاء تحديد الكل', 'Tout désélectionner')}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {wishlist.map((item) => {
                      const title = language === 'ar' ? item.title_ar : item.title_en;
                      const isSelected = selectedIds.has(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleItem(item.id)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                            isSelected
                              ? 'border-[#FF5533]/30 bg-[#FF5533]/5'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 text-[#FF5533] flex-shrink-0" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-300 flex-shrink-0" />
                          )}
                          <img
                            src={item.image}
                            alt={title}
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{title}</p>
                            <p className="text-xs text-gray-500">
                              {item.type === 'tour' ? t('Tour', 'جولة', 'Circuit') : item.type === 'destination' ? t('Destination', 'وجهة', 'Destination') : t('Attraction', 'معلم سياحي', 'Attraction')}
                              {item.price > 0 && <> &middot; {formatPrice(item.price)}</>}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date pickers */}
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#FF5533]" />
                    {t('Travel Dates', 'تواريخ السفر', 'Dates de voyage')}
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        {t('Start', 'البداية', 'Début')}
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        min={todayStr}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          if (endDate && e.target.value > endDate) setEndDate(e.target.value);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        {t('End', 'النهاية', 'Fin')}
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        min={startDate || todayStr}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533]"
                      />
                    </div>
                  </div>
                </div>

                {/* Optimize button */}
                <div className="p-6">
                  <button
                    onClick={handleOptimize}
                    disabled={selectedCount === 0 || !startDate || !endDate || isOptimizing}
                    className="w-full flex items-center justify-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isOptimizing ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    {isOptimizing
                      ? t('Optimizing...', 'جاري التحسين...', 'Optimisation en cours...')
                      : t('Optimize Itinerary', 'تحسين المسار', 'Optimiser l\'itinéraire')}
                  </button>

                  {selectedCount === 0 && (
                    <p className="text-xs text-amber-600 mt-2 text-center">
                      {t('Select at least one activity', 'اختر نشاطاً واحداً على الأقل', 'Sélectionnez au moins une activité')}
                    </p>
                  )}
                  {selectedCount > 0 && (!startDate || !endDate) && (
                    <p className="text-xs text-amber-600 mt-2 text-center">
                      {t('Pick your travel dates', 'حدد تواريخ السفر', 'Choisissez vos dates de voyage')}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>

            {/* ══════════ Right Panel — Results ══════════ */}
            <motion.div
              className="lg:col-span-3"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {!itinerary ? (
                /* Placeholder */
                <div className="text-center py-20">
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-5">
                    <Sparkles className="w-10 h-10 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-400 mb-2">
                    {t('Your itinerary will appear here', 'سيظهر مسار رحلتك هنا', 'Votre itinéraire apparaîtra ici')}
                  </h3>
                  <p className="text-sm text-gray-400 max-w-sm mx-auto">
                    {t(
                      'Select activities and dates, then click "Optimize Itinerary" to generate your plan.',
                      'اختر الأنشطة والتواريخ، ثم انقر على "تحسين المسار" لإنشاء خطتك.',
                      'Sélectionnez les activités et les dates, puis cliquez sur "Optimiser l\'itinéraire" pour générer votre plan.',
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Summary header */}
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">
                      {t('Your Itinerary', 'مسار رحلتك', 'Votre itinéraire')}
                    </h2>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {formatPrice(itinerary.totalCost)}
                      </span>
                      <button
                        onClick={handleSave}
                        className="flex items-center gap-1.5 text-sm text-[#FF5533] hover:text-[#e64a2e] font-medium transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        {t('Save', 'حفظ', 'Sauvegarder')}
                      </button>
                    </div>
                  </div>

                  {/* Unscheduled warning */}
                  {itinerary.unscheduledItems.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4"
                    >
                      <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-800">
                          {t(
                            `${itinerary.unscheduledItems.length} item(s) could not fit in your date range`,
                            `${itinerary.unscheduledItems.length} عنصر (عناصر) لم يتسع لها نطاق التواريخ`,
                            `${itinerary.unscheduledItems.length} élément(s) n'ont pas pu être intégrés dans vos dates`,
                          )}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {itinerary.unscheduledItems.map((ui) => (
                            <li key={ui.id} className="text-xs text-amber-700">
                              &bull; {language === 'ar' ? ui.titleAr : ui.titleEn}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}

                  {/* Day-by-day timeline */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key="timeline"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4"
                    >
                      {itinerary.days.map((day) => (
                        <DayCard
                          key={day.dayNumber}
                          day={day}
                          isExpanded={expandedDays.has(day.dayNumber)}
                          onToggle={() => toggleDay(day.dayNumber)}
                          t={t}
                          formatPrice={formatPrice}
                          language={language}
                        />
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Day Card Sub-component
// ---------------------------------------------------------------------------

interface DayCardProps {
  day: ItineraryDay;
  isExpanded: boolean;
  onToggle: () => void;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (n: number) => string;
  language: string;
}

function DayCard({ day, isExpanded, onToggle, t, formatPrice, language }: DayCardProps) {
  const isTravelDay = day.travelFromPrev && day.activities.length === 0;
  const cityName = language === 'ar' ? day.cityNameAr : day.cityNameEn;
  const dayCost = day.activities.reduce((s, a) => s + (a.item.price || 0), 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: day.dayNumber * 0.05 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Day header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
            isTravelDay
              ? 'bg-blue-100 text-blue-600'
              : 'bg-[#FF5533]/10 text-[#FF5533]'
          }`}>
            {isTravelDay ? <Car className="w-5 h-5" /> : day.dayNumber}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
              {isTravelDay
                ? t('Travel Day', 'يوم سفر', 'Jour de voyage')
                : `${t('Day', 'اليوم', 'Jour')} ${day.dayNumber} — ${cityName}`}
            </h3>
            <p className="text-xs text-gray-500">
              {day.date}
              {!isTravelDay && day.activities.length > 0 && (
                <> &middot; {day.activities.length} {t('activities', 'أنشطة', 'activités')} &middot; {formatPrice(dayCost)}</>
              )}
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {/* Day content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 sm:px-5 pb-5 space-y-3">
              {/* Travel info */}
              {day.travelFromPrev && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl">
                  <Car className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <p className="text-sm text-blue-700">
                    {language === 'ar'
                      ? `السفر من ${day.travelFromPrev.fromCityAr} إلى ${day.travelFromPrev.toCityAr}`
                      : `Travel from ${day.travelFromPrev.fromCityEn} to ${day.travelFromPrev.toCityEn}`}
                    <span className="font-medium"> — {day.travelFromPrev.drivingHours}h {t('drive', 'بالسيارة', 'en voiture')}</span>
                  </p>
                </div>
              )}

              {/* Activities */}
              {day.activities.map((activity, i) => {
                const title = language === 'ar' ? activity.item.titleAr : activity.item.titleEn;
                const detailPath = activity.item.type === 'tour'
                  ? `/tours/${activity.item.slug}`
                  : activity.item.type === 'destination'
                  ? `/destinations/${activity.item.slug}`
                  : `/attractions/${activity.item.slug}`;

                return (
                  <div key={activity.item.id} className="flex items-start gap-3">
                    {/* Timeline dot */}
                    <div className="flex flex-col items-center mt-1">
                      <div className="w-3 h-3 rounded-full bg-[#FF5533]" />
                      {i < day.activities.length - 1 && (
                        <div className="w-0.5 flex-1 bg-gray-200 mt-1" style={{ minHeight: 40 }} />
                      )}
                    </div>

                    {/* Activity card */}
                    <Link
                      to={detailPath}
                      className="flex-1 group flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#FF5533]/20 hover:shadow-sm transition-all"
                    >
                      <img
                        src={activity.item.image}
                        alt={title}
                        className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 group-hover:text-[#FF5533] transition-colors truncate">
                          {title}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-gray-500 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {activity.startTime} – {activity.endTime}
                          </span>
                          <span className="text-xs text-gray-400">
                            ({activity.item.durationHours}h)
                          </span>
                          {activity.item.price > 0 && (
                            <span className="text-xs font-medium text-emerald-600">
                              {formatPrice(activity.item.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}

              {/* Total hours */}
              {day.totalActivityHours > 0 && (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {t('Total activity time', 'إجمالي وقت الأنشطة', 'Temps total des activités')}: {day.totalActivityHours}h
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
