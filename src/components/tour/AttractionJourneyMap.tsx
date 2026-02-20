import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import {
  Car,
  Coffee,
  Compass,
  Camera,
  UtensilsCrossed,
  Map,
  MapPin,
  Mountain,
  Sun,
  Tent,
  Music,
  Navigation,
} from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ItineraryStop {
  time?: string;
  title_en?: string;
  title_ar?: string;
  description_en?: string;
  description_ar?: string;
  icon?: string;
}

interface AttractionJourneyMapProps {
  itinerary?: ItineraryStop[];
  attractionName?: string;
}

// ---------------------------------------------------------------------------
// Icon map
// ---------------------------------------------------------------------------
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Car,
  Coffee,
  Compass,
  Camera,
  UtensilsCrossed,
  Map,
  Mountain,
  Sun,
  Tent,
  Music,
  Navigation,
  MapPin,
};

// ---------------------------------------------------------------------------
// Step colors
// ---------------------------------------------------------------------------
const STEP_COLORS = [
  { bg: 'from-blue-500 to-blue-600', light: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  { bg: 'from-amber-500 to-amber-600', light: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  { bg: 'from-[#FF5533] to-[#e64a2e]', light: 'bg-red-50', text: 'text-[#FF5533]', border: 'border-red-200' },
  { bg: 'from-purple-500 to-purple-600', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  { bg: 'from-emerald-500 to-emerald-600', light: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
  { bg: 'from-teal-500 to-teal-600', light: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200' },
  { bg: 'from-rose-500 to-rose-600', light: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200' },
  { bg: 'from-indigo-500 to-indigo-600', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
];

// ---------------------------------------------------------------------------
// Default itinerary
// ---------------------------------------------------------------------------
const DEFAULT_ITINERARY: ItineraryStop[] = [
  {
    time: '09:00',
    title_en: 'Hotel Pickup',
    title_ar: 'الانطلاق من الفندق',
    description_en: 'Our driver picks you up from your hotel or riad in a comfortable, air-conditioned vehicle.',
    description_ar: 'سائقنا يصطحبك من فندقك أو رياضك في سيارة مريحة ومكيفة.',
    icon: 'Car',
  },
  {
    time: '09:45',
    title_en: 'Arrival & Welcome Tea',
    title_ar: 'الوصول وشاي الترحيب',
    description_en: 'Arrive at the attraction and enjoy traditional Moroccan mint tea with local pastries.',
    description_ar: 'الوصول إلى المعلم والاستمتاع بشاي النعناع المغربي التقليدي مع المعجنات المحلية.',
    icon: 'Coffee',
  },
  {
    time: '10:15',
    title_en: 'Guided Tour',
    title_ar: 'جولة إرشادية',
    description_en: 'Expert local guide walks you through the highlights, hidden gems, and fascinating history.',
    description_ar: 'مرشد محلي خبير يأخذك عبر أبرز المعالم والجواهر المخفية والتاريخ الرائع.',
    icon: 'Compass',
  },
  {
    time: '11:30',
    title_en: 'Photo Opportunities',
    title_ar: 'فرص التصوير',
    description_en: 'Capture stunning photos at the best viewpoints, panoramic spots, and unique angles.',
    description_ar: 'التقط صورًا مذهلة من أفضل نقاط المشاهدة والمواقع البانورامية والزوايا الفريدة.',
    icon: 'Camera',
  },
  {
    time: '12:30',
    title_en: 'Traditional Lunch',
    title_ar: 'غداء تقليدي',
    description_en: 'Savor an authentic Moroccan meal with tagine, couscous, and fresh local salads.',
    description_ar: 'استمتع بوجبة مغربية أصيلة مع الطاجين والكسكس والسلطات المحلية الطازجة.',
    icon: 'UtensilsCrossed',
  },
  {
    time: '14:00',
    title_en: 'Free Exploration',
    title_ar: 'استكشاف حر',
    description_en: 'Explore at your own pace — browse souks, discover artisan workshops, or simply relax.',
    description_ar: 'استكشف بوتيرتك الخاصة — تصفح الأسواق، اكتشف ورش الحرفيين، أو استرخِ فقط.',
    icon: 'Map',
  },
  {
    time: '15:30',
    title_en: 'Return Transfer',
    title_ar: 'العودة إلى الفندق',
    description_en: 'Comfortable transfer back to your hotel with wonderful memories to cherish forever.',
    description_ar: 'نقل مريح إلى فندقك مع ذكريات رائعة تدوم للأبد.',
    icon: 'Car',
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function AttractionJourneyMap({
  itinerary,
  attractionName,
}: AttractionJourneyMapProps) {
  const { t, language } = useSettings();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });

  const steps = itinerary && itinerary.length > 0 ? itinerary : DEFAULT_ITINERARY;

  const getIcon = (iconName?: string) => {
    if (!iconName) return MapPin;
    return ICON_MAP[iconName] || MapPin;
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-sm overflow-hidden"
    >
      {/* Header with map-like pattern */}
      <div className="relative bg-gradient-to-r from-[#FF5533] to-[#FF6B4A] px-6 sm:px-8 py-6 overflow-hidden">
        {/* Topographic background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 19px, rgba(255,255,255,0.3) 19px, rgba(255,255,255,0.3) 20px),
              repeating-linear-gradient(90deg, transparent, transparent 19px, rgba(255,255,255,0.3) 19px, rgba(255,255,255,0.3) 20px)
            `,
          }}
        />
        {/* Subtle curved lines for topographic feel */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.08]" preserveAspectRatio="none">
          <path d="M0,30 Q200,10 400,40 T800,30" fill="none" stroke="white" strokeWidth="1.5" />
          <path d="M0,60 Q200,40 400,70 T800,60" fill="none" stroke="white" strokeWidth="1" />
          <path d="M0,90 Q200,70 400,100 T800,90" fill="none" stroke="white" strokeWidth="1.5" />
        </svg>

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Navigation className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {t('Journey Map', 'خريطة الرحلة', 'Carte du parcours')}
            </h2>
            {attractionName && (
              <p className="text-white/80 text-sm mt-0.5">{attractionName}</p>
            )}
          </div>
        </div>
      </div>

      {/* Journey content */}
      <div className="px-6 sm:px-8 py-8">
        {/* Desktop: alternating zigzag layout */}
        <div className="hidden md:block">
          <div className="relative">
            {/* Center connecting line */}
            <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[3px]">
              <motion.div
                className="w-full bg-gradient-to-b from-[#FF5533] via-[#FF6B4A] to-[#FF5533] rounded-full"
                initial={{ height: 0 }}
                animate={isInView ? { height: '100%' } : {}}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              />
            </div>

            {/* Steps */}
            {steps.map((stop, index) => {
              const Icon = getIcon(stop.icon);
              const color = STEP_COLORS[index % STEP_COLORS.length];
              const isLeft = index % 2 === 0;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.12 }}
                  className={`relative flex items-center mb-8 last:mb-0 ${
                    isLeft ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  {/* Card */}
                  <div className={`w-[calc(50%-40px)] ${isLeft ? 'pr-4 text-right' : 'pl-4 text-left'}`}>
                    <div className={`bg-white rounded-xl border ${color.border} p-5 shadow-md hover:shadow-lg transition-shadow duration-300`}>
                      {/* Time badge */}
                      {stop.time && (
                        <span className={`inline-block ${color.light} ${color.text} text-xs font-bold px-3 py-1 rounded-full mb-3`}>
                          {stop.time}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-gray-900 mb-1.5">
                        {language === 'ar' ? stop.title_ar : stop.title_en}
                      </h3>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        {language === 'ar' ? stop.description_ar : stop.description_en}
                      </p>
                    </div>
                  </div>

                  {/* Center marker */}
                  <div className="absolute left-1/2 -translate-x-1/2 z-10">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={isInView ? { scale: 1 } : {}}
                      transition={{ duration: 0.4, delay: 0.3 + index * 0.12, type: 'spring', stiffness: 200 }}
                    >
                      {/* Pulse ring */}
                      <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${color.bg} animate-ping opacity-20`} />
                      {/* Marker */}
                      <div className={`relative w-14 h-14 rounded-full bg-gradient-to-br ${color.bg} shadow-lg flex items-center justify-center border-4 border-white`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </motion.div>
                  </div>

                  {/* Empty space for the other side */}
                  <div className="w-[calc(50%-40px)]" />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Mobile: vertical timeline */}
        <div className="md:hidden">
          <div className="relative">
            {/* Left connecting line */}
            <div className="absolute left-[23px] top-0 bottom-0 w-[3px]">
              <motion.div
                className="w-full bg-gradient-to-b from-[#FF5533] via-[#FF6B4A] to-[#FF5533] rounded-full"
                initial={{ height: 0 }}
                animate={isInView ? { height: '100%' } : {}}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              />
            </div>

            {/* Steps */}
            {steps.map((stop, index) => {
              const Icon = getIcon(stop.icon);
              const color = STEP_COLORS[index % STEP_COLORS.length];

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.15 + index * 0.1 }}
                  className="relative flex gap-4 pb-8 last:pb-0"
                >
                  {/* Marker */}
                  <motion.div
                    className="flex-shrink-0"
                    initial={{ scale: 0 }}
                    animate={isInView ? { scale: 1 } : {}}
                    transition={{ duration: 0.3, delay: 0.2 + index * 0.1, type: 'spring', stiffness: 200 }}
                  >
                    <div className={`relative z-10 w-[48px] h-[48px] rounded-full bg-gradient-to-br ${color.bg} flex items-center justify-center shadow-lg border-[3px] border-white`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </motion.div>

                  {/* Card */}
                  <div className={`flex-1 pt-1 bg-white rounded-xl border ${color.border} p-4 shadow-sm`}>
                    {stop.time && (
                      <span className={`inline-block ${color.light} ${color.text} text-xs font-bold px-2.5 py-1 rounded-full mb-2`}>
                        {stop.time}
                      </span>
                    )}
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                      {language === 'ar' ? stop.title_ar : stop.title_en}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {language === 'ar' ? stop.description_ar : stop.description_en}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Footer note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="mt-8 text-center"
        >
          <p className="text-xs text-gray-400">
            {t(
              'Schedule may vary depending on weather and group size',
              'قد يختلف الجدول حسب الطقس وحجم المجموعة',
              'L\'horaire peut varier selon la météo et la taille du groupe'
            )}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
