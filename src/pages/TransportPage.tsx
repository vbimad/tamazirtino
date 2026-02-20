import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  MapPin,
  Star,
  Clock,
  X,
  ChevronLeft,
  ChevronRight,
  List,
  SlidersHorizontal,
  Users,
  Plane,
  Bus,
  Car,
  ArrowRight,
  Grid3x3,
} from 'lucide-react';
import { getTransportServices } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';
import TransportBookingModal from '../components/TransportBookingModal';
import { fadeInUp } from '../lib/animations';
import PageHero from '../components/PageHero';
import type { TransportService } from '../types';

const ITEMS_PER_PAGE = 9;

type TransportType = '' | 'airport_transfer' | 'intercity' | 'private_car' | 'shared_shuttle';

const TYPE_BADGE_COLORS: Record<string, string> = {
  airport_transfer: 'bg-blue-500',
  intercity: 'bg-emerald-500',
  private_car: 'bg-purple-500',
  shared_shuttle: 'bg-orange-500',
};

const TYPE_LABELS_EN: Record<string, string> = {
  airport_transfer: 'Airport Transfer',
  intercity: 'Inter-city',
  private_car: 'Private Car',
  shared_shuttle: 'Shared Shuttle',
};

const TYPE_LABELS_AR: Record<string, string> = {
  airport_transfer: 'نقل المطار',
  intercity: 'بين المدن',
  private_car: 'سيارة خاصة',
  shared_shuttle: 'نقل مشترك',
};

const FALLBACK_SERVICES: TransportService[] = [
  {
    id: 'fallback-1',
    title_en: 'Marrakech Airport Transfer',
    title_ar: 'نقل مطار مراكش',
    slug: 'marrakech-airport-transfer',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800',
    type: 'airport_transfer',
    origin_en: 'Marrakech Airport',
    origin_ar: 'مطار مراكش',
    destination_en: 'Marrakech City Center',
    destination_ar: 'وسط مدينة مراكش',
    price: 250,
    duration_minutes: 30,
    max_passengers: 4,
    description_en: 'Comfortable private transfer from Marrakech Menara Airport to your hotel.',
    description_ar: 'نقل خاص مريح من مطار مراكش المنارة إلى فندقك.',
    vehicle_type_en: 'Sedan',
    vehicle_type_ar: 'سيدان',
    is_active: true,
    featured: true,
    rating: 4.8,
    reviews_count: 124,
    created_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'fallback-2',
    title_en: 'Casablanca to Marrakech',
    title_ar: 'الدار البيضاء إلى مراكش',
    slug: 'casablanca-marrakech',
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800',
    type: 'intercity',
    origin_en: 'Casablanca',
    origin_ar: 'الدار البيضاء',
    destination_en: 'Marrakech',
    destination_ar: 'مراكش',
    price: 800,
    duration_minutes: 180,
    max_passengers: 6,
    description_en: 'Scenic inter-city transfer between Casablanca and Marrakech.',
    description_ar: 'نقل بين المدن بين الدار البيضاء ومراكش.',
    vehicle_type_en: 'SUV',
    vehicle_type_ar: 'دفع رباعي',
    is_active: true,
    featured: true,
    rating: 4.6,
    reviews_count: 89,
    created_at: '2024-01-02T00:00:00Z',
  },
  {
    id: 'fallback-3',
    title_en: 'Private Car Day Hire',
    title_ar: 'استئجار سيارة خاصة ليوم',
    slug: 'private-car-day-hire',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0afa?w=800',
    type: 'private_car',
    origin_en: 'Your Hotel',
    origin_ar: 'فندقك',
    destination_en: 'Flexible Destinations',
    destination_ar: 'وجهات مرنة',
    price: 1200,
    duration_minutes: 480,
    max_passengers: 4,
    description_en: 'Full-day private car with driver for flexible sightseeing.',
    description_ar: 'سيارة خاصة ليوم كامل مع سائق لجولات مرنة.',
    vehicle_type_en: 'Mercedes Sedan',
    vehicle_type_ar: 'مرسيدس سيدان',
    is_active: true,
    featured: false,
    rating: 4.9,
    reviews_count: 56,
    created_at: '2024-01-03T00:00:00Z',
  },
  {
    id: 'fallback-4',
    title_en: 'Shared Shuttle to Essaouira',
    title_ar: 'نقل مشترك إلى الصويرة',
    slug: 'shared-shuttle-essaouira',
    image: 'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?w=800',
    type: 'shared_shuttle',
    origin_en: 'Marrakech',
    origin_ar: 'مراكش',
    destination_en: 'Essaouira',
    destination_ar: 'الصويرة',
    price: 150,
    duration_minutes: 150,
    max_passengers: 15,
    description_en: 'Affordable shared shuttle service from Marrakech to Essaouira.',
    description_ar: 'خدمة نقل مشترك بأسعار معقولة من مراكش إلى الصويرة.',
    vehicle_type_en: 'Minibus',
    vehicle_type_ar: 'حافلة صغيرة',
    is_active: true,
    featured: false,
    rating: 4.3,
    reviews_count: 210,
    created_at: '2024-01-04T00:00:00Z',
  },
];

function getTypeIcon(type: string) {
  switch (type) {
    case 'airport_transfer':
      return <Plane className="w-3.5 h-3.5" />;
    case 'intercity':
      return <Bus className="w-3.5 h-3.5" />;
    case 'private_car':
      return <Car className="w-3.5 h-3.5" />;
    case 'shared_shuttle':
      return <Users className="w-3.5 h-3.5" />;
    default:
      return <Car className="w-3.5 h-3.5" />;
  }
}

function formatDuration(minutes: number, t: (en: string, ar: string, fr?: string) => string): string {
  if (minutes < 60) return `${minutes} ${t('min', 'د', 'min')}`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h} ${t('hr', 'س', 'h')}`;
  return `${h} ${t('hr', 'س', 'h')} ${m} ${t('min', 'د', 'min')}`;
}


// ─── Grid Card ───────────────────────────────────────────────────────────────
function GridTransportCard({
  service,
  index,
  language,
  t,
  formatPrice,
  onBookNow,
}: {
  service: TransportService;
  index: number;
  language: string;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
  onBookNow: (service: TransportService) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const title = language === 'ar' ? service.title_ar : service.title_en;
  const origin = language === 'ar' ? service.origin_ar : service.origin_en;
  const destination = language === 'ar' ? service.destination_ar : service.destination_en;
  const vehicleType = language === 'ar' ? service.vehicle_type_ar : service.vehicle_type_en;
  const typeLabel = language === 'ar' ? TYPE_LABELS_AR[service.type ?? ''] : TYPE_LABELS_EN[service.type ?? ''];
  const badgeColor = TYPE_BADGE_COLORS[service.type ?? ''] || 'bg-gray-500';

  return (
    <motion.div
      custom={index}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-30px' }}
    >
      <div
        className="relative h-[420px] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-shadow duration-300 bg-gray-100"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Background Image */}
        <div className="absolute inset-0">
          <motion.img
            src={service.image}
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

        {/* Type badge top-left */}
        <div className="absolute top-4 left-4 z-30">
          <span className={`inline-flex items-center gap-1.5 ${badgeColor} text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg`}>
            {getTypeIcon(service.type ?? '')}
            {typeLabel}
          </span>
        </div>

        {/* Duration badge top-right */}
        <div className="absolute top-4 right-4 z-30">
          <span className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full">
            <Clock className="w-3 h-3" />
            {formatDuration(service.duration_minutes ?? 0, t)}
          </span>
        </div>

        {/* Animated Gradient on hover */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(255,85,51,0.2), rgba(255,107,74,0.3))',
          }}
          animate={{ opacity: isHovered ? 0.4 : 0 }}
          transition={{ duration: 0.5 }}
        />

        {/* Shine effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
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
          <div className="flex items-center gap-1.5 text-white/70 text-sm mb-1">
            <MapPin className="w-3 h-3" />
            <span>{origin}</span>
            <ArrowRight className="w-3 h-3" />
            <span>{destination}</span>
          </div>
          <h3 className="text-white text-xl font-bold mb-1 line-clamp-2">{title}</h3>
          <p className="text-white/60 text-sm mb-3">{vehicleType}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/80 text-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-white">{service.rating ?? 4.5}</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatPrice(service.price ?? 0)}
            </div>
          </div>
        </motion.div>

        {/* Orange circular reveal overlay with detailed info */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white z-20"
          style={{
            background: 'linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF5533 100%)',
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

          <motion.div
            className="flex items-center gap-1.5 text-white/80 text-sm mb-4"
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ delay: isHovered ? 0.25 : 0, duration: 0.3 }}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{origin}</span>
            <ArrowRight className="w-3 h-3" />
            <span>{destination}</span>
          </motion.div>

          <div className="space-y-3 w-full">
            {/* Rating */}
            <motion.div
              className="flex justify-between items-center border-b border-white/30 pb-2"
              animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
              transition={{ delay: isHovered ? 0.3 : 0, duration: 0.3 }}
            >
              <span className="text-white/90 text-sm">{t('Rating', 'التقييم', 'Note')}</span>
              <div className="flex items-center gap-1">
                <motion.div
                  animate={{ rotate: isHovered ? [0, 360] : 0, scale: isHovered ? [1, 1.3, 1.1] : 1 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                >
                  <Star className="w-4 h-4 fill-white text-white" />
                </motion.div>
                <motion.span
                  className="font-semibold"
                  animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  {service.rating ?? 4.5}
                </motion.span>
              </div>
            </motion.div>

            {/* Duration */}
            <motion.div
              className="flex justify-between items-center border-b border-white/30 pb-2"
              animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
              transition={{ delay: isHovered ? 0.35 : 0, duration: 0.3 }}
            >
              <span className="text-white/90 text-sm">{t('Duration', 'المدة', 'Durée')}</span>
              <motion.span
                className="font-semibold flex items-center gap-1"
                animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <Clock className="w-4 h-4" />
                {formatDuration(service.duration_minutes ?? 0, t)}
              </motion.span>
            </motion.div>

            {/* Max Passengers */}
            <motion.div
              className="flex justify-between items-center border-b border-white/30 pb-2"
              animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
              transition={{ delay: isHovered ? 0.4 : 0, duration: 0.3 }}
            >
              <span className="text-white/90 text-sm">{t('Max Passengers', 'الحد الأقصى للركاب', 'Passagers max')}</span>
              <motion.span
                className="font-semibold flex items-center gap-1"
                animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <Users className="w-4 h-4" />
                {service.max_passengers}
              </motion.span>
            </motion.div>

            {/* Price */}
            <motion.div
              className="flex justify-between items-center pb-2"
              animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
              transition={{ delay: isHovered ? 0.45 : 0, duration: 0.3 }}
            >
              <span className="text-white/90 text-sm">{t('Price', 'السعر', 'Prix')}</span>
              <motion.span
                className="font-bold text-xl"
                animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                {formatPrice(service.price ?? 0)}
              </motion.span>
            </motion.div>
          </div>

          {/* Book Now button */}
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              onBookNow(service);
            }}
            className="mt-6 px-8 py-3 bg-white text-[#FF5533] rounded-full font-semibold hover:bg-white/90 transition-colors text-center cursor-pointer"
            animate={{ y: isHovered ? 0 : 50, opacity: isHovered ? 1 : 0 }}
            transition={{ delay: isHovered ? 0.5 : 0, duration: 0.3 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t('Book Now', 'احجز الان', 'Réserver')}
          </motion.button>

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
            background: 'radial-gradient(circle at top right, rgba(255,85,51,0.5), transparent)',
          }}
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1.5 : 1 }}
          transition={{ duration: 0.6 }}
        />
      </div>
    </motion.div>
  );
}

// ─── List Card ───────────────────────────────────────────────────────────────
function ListTransportCard({
  service,
  index,
  language,
  t,
  formatPrice,
  onBookNow,
}: {
  service: TransportService;
  index: number;
  language: string;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
  onBookNow: (service: TransportService) => void;
}) {
  const title = language === 'ar' ? service.title_ar : service.title_en;
  const description = language === 'ar' ? service.description_ar : service.description_en;
  const origin = language === 'ar' ? service.origin_ar : service.origin_en;
  const destination = language === 'ar' ? service.destination_ar : service.destination_en;
  const vehicleType = language === 'ar' ? service.vehicle_type_ar : service.vehicle_type_en;
  const typeLabel = language === 'ar' ? TYPE_LABELS_AR[service.type ?? ''] : TYPE_LABELS_EN[service.type ?? ''];
  const badgeColor = TYPE_BADGE_COLORS[service.type ?? ''] || 'bg-gray-500';

  return (
    <motion.div
      custom={index}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-30px' }}
    >
      <div className="block group">
        <div className="flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
          {/* Image */}
          <div className="relative w-full sm:w-72 h-52 sm:h-auto sm:min-h-[240px] flex-shrink-0 overflow-hidden">
            <img
              src={service.image}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 left-3">
              <span className={`inline-flex items-center gap-1.5 ${badgeColor} text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-lg`}>
                {getTypeIcon(service.type ?? '')}
                {typeLabel}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
            <div>
              {/* Route & Duration row */}
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-2 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {origin}
                  <ArrowRight className="w-3 h-3" />
                  {destination}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(service.duration_minutes ?? 0, t)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {t('Max', 'الحد الأقصى', 'Max')} {service.max_passengers}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Car className="w-3.5 h-3.5" />
                  {vehicleType}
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
                <span className="font-medium text-gray-900">{service.rating ?? 4.5}</span>
                {(service.reviews_count ?? 0) > 0 && (
                  <span className="text-gray-400">
                    ({(service.reviews_count ?? 0).toLocaleString()})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-xl font-bold text-gray-900">
                  {formatPrice(service.price ?? 0)}
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onBookNow(service);
                  }}
                  className="hidden sm:inline-flex items-center px-5 py-2 bg-[#FF5533] text-white rounded-xl font-semibold text-sm hover:bg-[#e84a2a] transition-colors shadow-md shadow-[#FF5533]/20 cursor-pointer"
                >
                  {t('Book Now', 'احجز الان', 'Réserver')}
                </button>
              </div>
            </div>

            {/* Mobile Book Now button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBookNow(service);
              }}
              className="sm:hidden w-full mt-3 flex items-center justify-center px-5 py-3 bg-[#FF5533] text-white rounded-xl font-semibold text-sm hover:bg-[#e84a2a] transition-colors shadow-md shadow-[#FF5533]/20 cursor-pointer"
            >
              {t('Book Now', 'احجز الان', 'Réserver')}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function TransportPage() {
  const { t, language, formatPrice, dir } = useSettings();

  const [services, setServices] = useState<TransportService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransportType>('');
  const [sortBy, setSortBy] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Booking modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<TransportService | null>(null);

  // Handle booking
  const handleBookNow = (service: TransportService) => {
    setSelectedService(service);
    setBookingModalOpen(true);
  };

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getTransportServices(true);
        setServices(data.length > 0 ? data : FALLBACK_SERVICES);
      } catch (err) {
        console.error('Error loading transport services:', err);
        setServices(FALLBACK_SERVICES);
        setError(
          t(
            'Could not load live data. Showing sample services.',
            'تعذر تحميل البيانات. عرض خدمات نموذجية.',
            'Impossible de charger les données. Affichage des services exemples.',
          ),
        );
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only fetch; `t` only used for error message
  }, []);

  // Filter and sort
  const filteredServices = useMemo(() => {
    let result = [...services];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((s) => {
        const title = language === 'ar' ? s.title_ar : s.title_en;
        const desc = language === 'ar' ? s.description_ar : s.description_en;
        const orig = language === 'ar' ? s.origin_ar : s.origin_en;
        const dest = language === 'ar' ? s.destination_ar : s.destination_en;
        return (
          title.toLowerCase().includes(q) ||
          (desc ?? '').toLowerCase().includes(q) ||
          (orig ?? '').toLowerCase().includes(q) ||
          (dest ?? '').toLowerCase().includes(q)
        );
      });
    }

    if (typeFilter) {
      result = result.filter((s) => s.type === typeFilter);
    }

    switch (sortBy) {
      case 'popular':
        result.sort((a, b) => (b.reviews_count ?? 0) - (a.reviews_count ?? 0));
        break;
      case 'price-asc':
        result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case 'price-desc':
        result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case 'rating':
        result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
    }

    return result;
  }, [services, search, typeFilter, sortBy, language]);

  // Pagination
  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);
  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const showingFrom = filteredServices.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const showingTo = Math.min(currentPage * ITEMS_PER_PAGE, filteredServices.length);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, sortBy]);

  // Active filter chips
  const activeFilters: { key: string; label: string; clear: () => void }[] = [];
  if (search) {
    activeFilters.push({ key: 'search', label: `"${search}"`, clear: () => setSearch('') });
  }
  if (typeFilter) {
    const label = language === 'ar' ? TYPE_LABELS_AR[typeFilter] : TYPE_LABELS_EN[typeFilter];
    activeFilters.push({ key: 'type', label, clear: () => setTypeFilter('') });
  }
  if (sortBy) {
    const sortLabels: Record<string, string> = {
      popular: t('Popular', 'الأكثر شعبية', 'Populaire'),
      'price-asc': t('Price: Low to High', 'السعر: من الأقل للأعلى', 'Prix : croissant'),
      'price-desc': t('Price: High to Low', 'السعر: من الأعلى للأقل', 'Prix : décroissant'),
      rating: t('Rating', 'التقييم', 'Note'),
    };
    activeFilters.push({ key: 'sort', label: sortLabels[sortBy] || sortBy, clear: () => setSortBy('') });
  }

  const hasActiveFilters = activeFilters.length > 0;

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('');
    setSortBy('');
  };

  // Page numbers
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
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
          placeholder={t('Search transport...', 'ابحث عن خدمات النقل...', 'Rechercher un transport...')}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-900 placeholder-gray-400"
        />
      </div>

      {/* Type */}
      <select
        value={typeFilter}
        onChange={(e) => setTypeFilter(e.target.value as TransportType)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700 min-w-[140px]"
      >
        <option value="">{t('All Types', 'جميع الأنواع', 'Tous les types')}</option>
        <option value="airport_transfer">{t('Airport Transfer', 'نقل المطار', 'Transfert aéroport')}</option>
        <option value="intercity">{t('Inter-city', 'بين المدن', 'Inter-villes')}</option>
        <option value="private_car">{t('Private Car', 'سيارة خاصة', 'Voiture privée')}</option>
        <option value="shared_shuttle">{t('Shared Shuttle', 'نقل مشترك', 'Navette partagée')}</option>
      </select>

      {/* Sort */}
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700 min-w-[140px]"
      >
        <option value="">{t('Sort By', 'ترتيب حسب', 'Trier par')}</option>
        <option value="popular">{t('Popular', 'الأكثر شعبية', 'Populaire')}</option>
        <option value="price-asc">{t('Price: Low to High', 'السعر: من الأقل للأعلى', 'Prix : croissant')}</option>
        <option value="price-desc">{t('Price: High to Low', 'السعر: من الأعلى للأقل', 'Prix : décroissant')}</option>
        <option value="rating">{t('Rating', 'التقييم', 'Note')}</option>
      </select>
    </>
  );

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50" dir={dir}>
        <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
            <div className="animate-pulse space-y-4">
              <div className="h-4 w-40 bg-white/20 rounded" />
              <div className="h-10 w-80 bg-white/20 rounded" />
              <div className="h-4 w-64 bg-white/10 rounded" />
            </div>
          </div>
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
      <SEO
        title={t('Transport Services | Tamazirtino', 'خدمات النقل | تمازيرتينو', 'Services de transport | Tamazirtino')}
        description={t(
          'Reliable transfers and transport services across Morocco.',
          'خدمات نقل موثوقة عبر المغرب.',
          'Services de transfert et de transport fiables à travers le Maroc.',
        )}
      />

      {/* ═══════════ Hero Header ═══════════ */}
      <PageHero
        title={t('Transport Services', 'خدمات النقل', 'Services de transport')}
        subtitle={t('Reliable transfers and transport across Morocco.', 'خدمات نقل موثوقة عبر المغرب.', 'Transferts et transport fiables à travers le Maroc.')}
        breadcrumbs={[{ label: t('Transport', 'النقل', 'Transport') }]}
        rightContent={
          <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2.5 rounded-xl text-white text-sm font-medium">
            <Bus className="w-4 h-4" />
            <span>{filteredServices.length} {t('Services', 'خدمة', 'Services')}</span>
          </div>
        }
        floatingIcons={[
          {
            icon: <Car className="w-16 h-16 sm:w-20 sm:h-20" />,
            className: 'absolute top-8 end-[12%] text-white/10',
            animate: { y: [0, -12, 0], rotate: [0, 8, 0] },
            transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
          },
          {
            icon: <Plane className="w-14 h-14 sm:w-16 sm:h-16" />,
            className: 'absolute bottom-12 start-[8%] text-white/10',
            animate: { y: [0, 10, 0], rotate: [0, -6, 0] },
            transition: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
          },
        ]}
      />

      {/* ═══ Sticky Filter Bar ═══ */}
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
                <Grid3x3 className="w-4 h-4" />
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
                <Grid3x3 className="w-4 h-4" />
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
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as TransportType)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] text-gray-700"
                  >
                    <option value="">{t('All Types', 'جميع الأنواع', 'Tous les types')}</option>
                    <option value="airport_transfer">{t('Airport Transfer', 'نقل المطار', 'Transfert aéroport')}</option>
                    <option value="intercity">{t('Inter-city', 'بين المدن', 'Inter-villes')}</option>
                    <option value="private_car">{t('Private Car', 'سيارة خاصة', 'Voiture privée')}</option>
                    <option value="shared_shuttle">{t('Shared Shuttle', 'نقل مشترك', 'Navette partagée')}</option>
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

      {/* ═══ Main Content ═══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Error Banner */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-yellow-50 border border-yellow-100 rounded-2xl text-center">
            <p className="text-yellow-700 font-medium text-sm">{error}</p>
          </div>
        )}

        {/* Results info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-gray-500 mb-6"
        >
          {t(
            `Showing ${showingFrom}-${showingTo} of ${filteredServices.length} services`,
            `عرض ${showingFrom}-${showingTo} من ${filteredServices.length} خدمة`,
            `Affichage ${showingFrom}-${showingTo} sur ${filteredServices.length} services`,
          )}
        </motion.p>

        {/* Services Grid / List */}
        <AnimatePresence mode="wait">
          {filteredServices.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-20"
            >
              <Bus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                {t(
                  'No transport services match your filters.',
                  'لا توجد خدمات نقل تطابق الفلاتر.',
                  'Aucun service de transport ne correspond à vos filtres.',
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
            </motion.div>
          ) : viewMode === 'grid' ? (
            <motion.div
              key={`grid-${typeFilter}-${sortBy}-${search}-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {paginatedServices.map((service, index) => (
                <GridTransportCard
                  key={service.id}
                  service={service}
                  index={index}
                  language={language}
                  t={t}
                  formatPrice={formatPrice}
                  onBookNow={handleBookNow}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`list-${typeFilter}-${sortBy}-${search}-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4"
            >
              {paginatedServices.map((service, index) => (
                <ListTransportCard
                  key={service.id}
                  service={service}
                  index={index}
                  language={language}
                  t={t}
                  formatPrice={formatPrice}
                  onBookNow={handleBookNow}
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
                `Showing ${showingFrom}-${showingTo} of ${filteredServices.length} services`,
                `عرض ${showingFrom}-${showingTo} من ${filteredServices.length} خدمة`,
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

      {/* Transport Booking Modal */}
      {selectedService && (
        <TransportBookingModal
          isOpen={bookingModalOpen}
          onClose={() => {
            setBookingModalOpen(false);
            setSelectedService(null);
          }}
          service={selectedService}
        />
      )}
    </div>
  );
}
