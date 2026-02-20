import { motion } from 'motion/react';
import { Car, Coffee, Compass, Camera, UtensilsCrossed, Map, Mountain, Sun, Tent, Music } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import type { Tour } from '../../types';

// ---------------------------------------------------------------------------
// Icon name → component map (for dynamic itinerary from API)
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
};

// ---------------------------------------------------------------------------
// Color palette for dynamic itinerary steps
// ---------------------------------------------------------------------------
const STEP_COLORS = [
  'from-blue-500 to-blue-600',
  'from-amber-500 to-amber-600',
  'from-[#FF5533] to-[#e64a2e]',
  'from-purple-500 to-purple-600',
  'from-green-500 to-green-600',
  'from-teal-500 to-teal-600',
  'from-rose-500 to-rose-600',
  'from-indigo-500 to-indigo-600',
];

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
interface ItineraryStep {
  time: string;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const DEFAULT_STEPS: ItineraryStep[] = [
  {
    time: '09:00',
    title: { en: 'Hotel Pickup', ar: '\u{0627}\u{0644}\u{0627}\u{0633}\u{062A}\u{0642}\u{0628}\u{0627}\u{0644} \u{0645}\u{0646} \u{0627}\u{0644}\u{0641}\u{0646}\u{062F}\u{0642}' },
    description: {
      en: 'Our driver will pick you up from your hotel or riad in a comfortable, air-conditioned vehicle.',
      ar: '\u{0633}\u{064A}\u{0642}\u{0648}\u{0645} \u{0633}\u{0627}\u{0626}\u{0642}\u{0646}\u{0627} \u{0628}\u{0627}\u{0633}\u{062A}\u{0642}\u{0628}\u{0627}\u{0644}\u{0643} \u{0645}\u{0646} \u{0641}\u{0646}\u{062F}\u{0642}\u{0643} \u{0623}\u{0648} \u{0631}\u{064A}\u{0627}\u{0636}\u{0643} \u{0641}\u{064A} \u{0633}\u{064A}\u{0627}\u{0631}\u{0629} \u{0645}\u{0631}\u{064A}\u{062D}\u{0629} \u{0648}\u{0645}\u{0643}\u{064A}\u{0641}\u{0629}.',
    },
    icon: Car,
    color: 'from-blue-500 to-blue-600',
  },
  {
    time: '09:45',
    title: { en: 'Arrival & Welcome Tea', ar: '\u{0627}\u{0644}\u{0648}\u{0635}\u{0648}\u{0644} \u{0648}\u{0634}\u{0627}\u{064A} \u{0627}\u{0644}\u{062A}\u{0631}\u{062D}\u{064A}\u{0628}' },
    description: {
      en: 'Arrive at the desert camp and enjoy traditional Moroccan mint tea with local pastries.',
      ar: '\u{0627}\u{0644}\u{0648}\u{0635}\u{0648}\u{0644} \u{0625}\u{0644}\u{0649} \u{0627}\u{0644}\u{0645}\u{062E}\u{064A}\u{0645} \u{0627}\u{0644}\u{0635}\u{062D}\u{0631}\u{0627}\u{0648}\u{064A} \u{0648}\u{0627}\u{0644}\u{0627}\u{0633}\u{062A}\u{0645}\u{062A}\u{0627}\u{0639} \u{0628}\u{0634}\u{0627}\u{064A} \u{0627}\u{0644}\u{0646}\u{0639}\u{0646}\u{0627}\u{0639} \u{0627}\u{0644}\u{0645}\u{063A}\u{0631}\u{0628}\u{064A} \u{0627}\u{0644}\u{062A}\u{0642}\u{0644}\u{064A}\u{062F}\u{064A} \u{0645}\u{0639} \u{0627}\u{0644}\u{0645}\u{0639}\u{062C}\u{0646}\u{0627}\u{062A} \u{0627}\u{0644}\u{0645}\u{062D}\u{0644}\u{064A}\u{0629}.',
    },
    icon: Coffee,
    color: 'from-amber-500 to-amber-600',
  },
  {
    time: '10:00',
    title: { en: 'Camel Ride Adventure', ar: '\u{0645}\u{063A}\u{0627}\u{0645}\u{0631}\u{0629} \u{0631}\u{0643}\u{0648}\u{0628} \u{0627}\u{0644}\u{062C}\u{0645}\u{0627}\u{0644}' },
    description: {
      en: 'Embark on a guided camel trek across the golden sand dunes. Experience the tranquility of the Sahara.',
      ar: '\u{0627}\u{0646}\u{0637}\u{0644}\u{0642} \u{0641}\u{064A} \u{0631}\u{062D}\u{0644}\u{0629} \u{062C}\u{0645}\u{0627}\u{0644} \u{0628}\u{0635}\u{062D}\u{0628}\u{0629} \u{0645}\u{0631}\u{0634}\u{062F} \u{0639}\u{0628}\u{0631} \u{0627}\u{0644}\u{0643}\u{062B}\u{0628}\u{0627}\u{0646} \u{0627}\u{0644}\u{0631}\u{0645}\u{0644}\u{064A}\u{0629} \u{0627}\u{0644}\u{0630}\u{0647}\u{0628}\u{064A}\u{0629}. \u{0627}\u{0633}\u{062A}\u{0645}\u{062A}\u{0639} \u{0628}\u{0647}\u{062F}\u{0648}\u{0621} \u{0627}\u{0644}\u{0635}\u{062D}\u{0631}\u{0627}\u{0621}.',
    },
    icon: Compass,
    color: 'from-[#FF5533] to-[#e64a2e]',
  },
  {
    time: '11:30',
    title: { en: 'Photo Stop & Rest', ar: '\u{0627}\u{0633}\u{062A}\u{0631}\u{0627}\u{062D}\u{0629} \u{0648}\u{062A}\u{0635}\u{0648}\u{064A}\u{0631}' },
    description: {
      en: 'Take stunning photos at panoramic viewpoints. Rest in the shade with refreshments.',
      ar: '\u{0627}\u{0644}\u{062A}\u{0642}\u{0637} \u{0635}\u{0648}\u{0631}\u{064B}\u{0627} \u{0645}\u{0630}\u{0647}\u{0644}\u{0629} \u{0645}\u{0646} \u{0646}\u{0642}\u{0627}\u{0637} \u{0627}\u{0644}\u{0645}\u{0634}\u{0627}\u{0647}\u{062F}\u{0629} \u{0627}\u{0644}\u{0628}\u{0627}\u{0646}\u{0648}\u{0631}\u{0627}\u{0645}\u{064A}\u{0629}. \u{0627}\u{0633}\u{062A}\u{0631}\u{062D} \u{0641}\u{064A} \u{0627}\u{0644}\u{0638}\u{0644} \u{0645}\u{0639} \u{0627}\u{0644}\u{0645}\u{0634}\u{0631}\u{0648}\u{0628}\u{0627}\u{062A}.',
    },
    icon: Camera,
    color: 'from-purple-500 to-purple-600',
  },
  {
    time: '12:00',
    title: { en: 'Traditional Lunch', ar: '\u{063A}\u{062F}\u{0627}\u{0621} \u{062A}\u{0642}\u{0644}\u{064A}\u{062F}\u{064A}' },
    description: {
      en: 'Savor an authentic Moroccan meal featuring tagine, couscous, and fresh salads prepared by local chefs.',
      ar: '\u{0627}\u{0633}\u{062A}\u{0645}\u{062A}\u{0639} \u{0628}\u{0648}\u{062C}\u{0628}\u{0629} \u{0645}\u{063A}\u{0631}\u{0628}\u{064A}\u{0629} \u{0623}\u{0635}\u{064A}\u{0644}\u{0629} \u{062A}\u{0634}\u{0645}\u{0644} \u{0627}\u{0644}\u{0637}\u{0627}\u{062C}\u{064A}\u{0646} \u{0648}\u{0627}\u{0644}\u{0643}\u{0633}\u{0643}\u{0633} \u{0648}\u{0627}\u{0644}\u{0633}\u{0644}\u{0637}\u{0627}\u{062A} \u{0627}\u{0644}\u{0637}\u{0627}\u{0632}\u{062C}\u{0629} \u{0627}\u{0644}\u{0645}\u{062D}\u{0636}\u{0631}\u{0629} \u{0645}\u{0646} \u{0637}\u{0647}\u{0627}\u{0629} \u{0645}\u{062D}\u{0644}\u{064A}\u{064A}\u{0646}.',
    },
    icon: UtensilsCrossed,
    color: 'from-green-500 to-green-600',
  },
  {
    time: '13:30',
    title: { en: 'Free Exploration', ar: '\u{0627}\u{0633}\u{062A}\u{0643}\u{0634}\u{0627}\u{0641} \u{062D}\u{0631}' },
    description: {
      en: 'Explore the surroundings at your own pace. Try sandboarding or simply relax and enjoy the views.',
      ar: '\u{0627}\u{0633}\u{062A}\u{0643}\u{0634}\u{0641} \u{0627}\u{0644}\u{0645}\u{0646}\u{0627}\u{0637}\u{0642} \u{0627}\u{0644}\u{0645}\u{062D}\u{064A}\u{0637}\u{0629} \u{0628}\u{0648}\u{062A}\u{064A}\u{0631}\u{062A}\u{0643} \u{0627}\u{0644}\u{062E}\u{0627}\u{0635}\u{0629}. \u{062C}\u{0631}\u{0628} \u{0627}\u{0644}\u{062A}\u{0632}\u{0644}\u{062C} \u{0639}\u{0644}\u{0649} \u{0627}\u{0644}\u{0631}\u{0645}\u{0627}\u{0644} \u{0623}\u{0648} \u{0627}\u{0633}\u{062A}\u{0631}\u{062E} \u{0648}\u{0627}\u{0633}\u{062A}\u{0645}\u{062A}\u{0639} \u{0628}\u{0627}\u{0644}\u{0645}\u{0646}\u{0627}\u{0638}\u{0631}.',
    },
    icon: Map,
    color: 'from-teal-500 to-teal-600',
  },
  {
    time: '14:30',
    title: { en: 'Return & Drop-off', ar: '\u{0627}\u{0644}\u{0639}\u{0648}\u{062F}\u{0629} \u{0648}\u{0627}\u{0644}\u{062A}\u{0648}\u{0635}\u{064A}\u{0644}' },
    description: {
      en: 'Comfortable transfer back to your hotel with wonderful memories and photos to cherish.',
      ar: '\u{0627}\u{0644}\u{0639}\u{0648}\u{062F}\u{0629} \u{0628}\u{0631}\u{0627}\u{062D}\u{0629} \u{0625}\u{0644}\u{0649} \u{0641}\u{0646}\u{062F}\u{0642}\u{0643} \u{0645}\u{0639} \u{0630}\u{0643}\u{0631}\u{064A}\u{0627}\u{062A} \u{0648}\u{0635}\u{0648}\u{0631} \u{0631}\u{0627}\u{0626}\u{0639}\u{0629} \u{0644}\u{0644}\u{0627}\u{062D}\u{062A}\u{0641}\u{0627}\u{0638} \u{0628}\u{0647}\u{0627}.',
    },
    icon: Car,
    color: 'from-blue-500 to-blue-600',
  },
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface TourItineraryProps {
  itinerary?: Tour['itinerary'];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function TourItinerary({ itinerary }: TourItineraryProps) {
  const { t, language } = useSettings();

  // Build the steps array: use dynamic data if provided, otherwise fall back to hardcoded
  const steps: ItineraryStep[] =
    itinerary && itinerary.length > 0
      ? itinerary.map((item, idx) => ({
          time: item.time ?? '',
          title: { en: item.title_en ?? '', ar: item.title_ar ?? '' },
          description: { en: item.description_en ?? '', ar: item.description_ar ?? '' },
          icon: (item.icon && ICON_MAP[item.icon]) || Compass,
          color: STEP_COLORS[idx % STEP_COLORS.length],
        }))
      : DEFAULT_STEPS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-8">
        {t('Tour Itinerary', '\u{0628}\u{0631}\u{0646}\u{0627}\u{0645}\u{062C} \u{0627}\u{0644}\u{062C}\u{0648}\u{0644}\u{0629}', 'Itinéraire de l\'excursion')}
      </h2>

      <div className="relative">
        {/* Gradient connecting line */}
        <div className="absolute top-0 bottom-0 left-[23px] w-0.5 bg-gradient-to-b from-blue-500 via-[#FF5533] to-blue-500 rounded-full" />

        <div className="space-y-0">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="relative flex gap-4 pb-8 last:pb-0"
              >
                {/* Dot */}
                <div
                  className={`relative z-10 w-[48px] h-[48px] rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg flex-shrink-0`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>

                {/* Content */}
                <div className="flex-1 pt-1">
                  <span className="inline-block text-xs font-bold text-[#FF5533] bg-[#FF5533]/10 px-2.5 py-1 rounded-full mb-1.5">
                    {step.time}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {language === 'ar' ? step.title.ar : step.title.en}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {language === 'ar' ? step.description.ar : step.description.en}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
