import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Plane, ArrowRight, MapPin, Clock, Users, Car } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { getTransportServices } from '../lib/supabase';
import TransportBookingModal from './TransportBookingModal';
import type { TransportService } from '../types';

interface TransportCard {
  id: string;
  image: string;
  title_en: string;
  title_ar: string;
  origin_en: string;
  origin_ar: string;
  destination_en: string;
  destination_ar: string;
  duration: string;
  duration_ar: string;
  passengers: string;
  passengers_ar: string;
  vehicle_en: string;
  vehicle_ar: string;
}

// Fallback data used when API fails or returns empty
const fallbackTransportServices: TransportCard[] = [
  {
    id: 'agadir-airport-to-hotel',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
    title_en: 'Agadir Airport → Hotel',
    title_ar: 'مطار أغادير ← الفندق',
    origin_en: 'Agadir Al Massira Airport',
    origin_ar: 'مطار أغادير المسيرة',
    destination_en: 'Your Hotel in Agadir',
    destination_ar: 'فندقك في أغادير',
    duration: '~30 min',
    duration_ar: '~30 دقيقة',
    passengers: 'Up to 4',
    passengers_ar: 'حتى 4',
    vehicle_en: 'Private Sedan / SUV',
    vehicle_ar: 'سيارة سيدان / SUV خاصة',
  },
  {
    id: 'hotel-to-agadir-airport',
    image: 'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?w=800&q=80',
    title_en: 'Hotel → Agadir Airport',
    title_ar: 'الفندق ← مطار أغادير',
    origin_en: 'Your Hotel in Agadir',
    origin_ar: 'فندقك في أغادير',
    destination_en: 'Agadir Al Massira Airport',
    destination_ar: 'مطار أغادير المسيرة',
    duration: '~30 min',
    duration_ar: '~30 دقيقة',
    passengers: 'Up to 4',
    passengers_ar: 'حتى 4',
    vehicle_en: 'Private Sedan / SUV',
    vehicle_ar: 'سيارة سيدان / SUV خاصة',
  },
  {
    id: 'agadir-to-marrakech-airport',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&q=80',
    title_en: 'Agadir → Marrakech Airport',
    title_ar: 'أغادير ← مطار مراكش',
    origin_en: 'Agadir City',
    origin_ar: 'مدينة أغادير',
    destination_en: 'Marrakech Menara Airport',
    destination_ar: 'مطار مراكش المنارة',
    duration: '~3 hours',
    duration_ar: '~3 ساعات',
    passengers: 'Up to 4',
    passengers_ar: 'حتى 4',
    vehicle_en: 'Private Sedan / SUV',
    vehicle_ar: 'سيارة سيدان / SUV خاصة',
  },
];

/**
 * Maps a TransportService from the API to the component's TransportCard format.
 */
function mapServiceToCard(service: TransportService): TransportCard {
  // Format duration from minutes to a readable string
  const formatDuration = (minutes: number): { en: string; ar: string } => {
    if (minutes < 60) {
      return {
        en: `~${minutes} min`,
        ar: `~${minutes} دقيقة`,
      };
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return {
        en: hours === 1 ? '~1 hour' : `~${hours} hours`,
        ar: hours === 1 ? '~ساعة واحدة' : `~${hours} ساعات`,
      };
    }
    return {
      en: `~${hours}h ${remainingMinutes}min`,
      ar: `~${hours} ساعة ${remainingMinutes} دقيقة`,
    };
  };

  const duration = formatDuration(service.duration_minutes ?? 0);

  return {
    id: service.slug || service.id,
    image: service.image || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
    title_en: service.title_en,
    title_ar: service.title_ar,
    origin_en: service.origin_en ?? '',
    origin_ar: service.origin_ar ?? '',
    destination_en: service.destination_en ?? '',
    destination_ar: service.destination_ar ?? '',
    duration: duration.en,
    duration_ar: duration.ar,
    passengers: `Up to ${service.max_passengers}`,
    passengers_ar: `حتى ${service.max_passengers}`,
    vehicle_en: service.vehicle_type_en ?? '',
    vehicle_ar: service.vehicle_type_ar ?? '',
  };
}

function ServiceCard({
  service,
  index,
  onBookNow
}: {
  service: TransportCard;
  index: number;
  onBookNow: () => void;
}) {
  const { t } = useSettings();
  const [isHovered, setIsHovered] = useState(false);

  // Pre-compute random values via lazy state initializer (runs once, not during re-render)
  const [particleSeeds] = useState(() =>
    Array.from({ length: 8 }, () => ({
      initialX: Math.random() * 300,
      initialY: Math.random() * 400,
      animateY: -100 - Math.random() * 100,
      animateX: (Math.random() - 0.5) * 100,
      duration: 2 + Math.random() * 2,
      delay: Math.random() * 0.3,
    })),
  );

  const title = t(service.title_en, service.title_ar);
  const origin = t(service.origin_en, service.origin_ar);
  const destination = t(service.destination_en, service.destination_ar);
  const duration = t(service.duration, service.duration_ar);
  const passengers = t(service.passengers, service.passengers_ar);
  const vehicle = t(service.vehicle_en, service.vehicle_ar);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        type: 'spring',
        stiffness: 100,
      }}
    >
      <Link to="/transport" className="block">
        <div
          className="relative h-[420px] rounded-2xl overflow-hidden cursor-pointer shadow-xl hover:shadow-2xl transition-shadow duration-300"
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

          {/* Badge - top left */}
          <div className="absolute top-4 left-4 z-30">
            <motion.span
              className="inline-flex items-center gap-1.5 bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25 + index * 0.1, type: 'spring', stiffness: 200 }}
            >
              <Plane className="w-3 h-3" />
              {t('TRANSFER', 'نقل', 'TRANSFERT')}
            </motion.span>
          </div>

          {/* Duration badge - top right */}
          <div className="absolute top-4 right-4 z-30">
            <motion.span
              className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 + index * 0.1, type: 'spring', stiffness: 200 }}
            >
              <Clock className="w-3 h-3" />
              {duration}
            </motion.span>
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

          {/* Default info - Always visible */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"
            animate={{ opacity: isHovered ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-1 text-white/70 text-sm mb-1">
              <MapPin className="w-3 h-3" />
              <span>{origin}</span>
            </div>
            <h3 className="text-white text-xl font-bold mb-3 line-clamp-2 leading-tight">{title}</h3>
            <div className="flex items-center gap-3 text-white/80 text-sm">
              <div className="flex items-center gap-1">
                <Car className="w-4 h-4" />
                <span>{vehicle}</span>
              </div>
              <span className="text-white/50">|</span>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{passengers}</span>
              </div>
            </div>
          </motion.div>

          {/* Red overlay with info on hover */}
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
            {/* Title */}
            <motion.h3
              className="text-base sm:text-lg font-bold text-center leading-tight px-2"
              animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
              transition={{ delay: isHovered ? 0.2 : 0, duration: 0.3 }}
            >
              {title}
            </motion.h3>

            <div className="space-y-3 w-full mt-3">
              {/* From */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.3 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('From', 'من', 'De')}</span>
                <span className="font-semibold text-sm text-right max-w-[60%]">{origin}</span>
              </motion.div>

              {/* To */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.35 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('To', 'إلى', 'Vers')}</span>
                <span className="font-semibold text-sm text-right max-w-[60%]">{destination}</span>
              </motion.div>

              {/* Duration */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.4 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('Duration', 'المدة', 'Durée')}</span>
                <span className="font-semibold flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {duration}
                </span>
              </motion.div>

              {/* Vehicle */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.45 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('Vehicle', 'المركبة', 'Véhicule')}</span>
                <span className="font-semibold flex items-center gap-1">
                  <Car className="w-4 h-4" />
                  {vehicle}
                </span>
              </motion.div>

              {/* Passengers */}
              <motion.div
                className="flex justify-between items-center pb-2"
                animate={{ x: isHovered ? 0 : -50, opacity: isHovered ? 1 : 0 }}
                transition={{ delay: isHovered ? 0.5 : 0, duration: 0.3 }}
              >
                <span className="text-white/90 text-sm">{t('Passengers', 'الركاب', 'Passagers')}</span>
                <span className="font-semibold flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {passengers}
                </span>
              </motion.div>
            </div>

            {/* Book button */}
            <motion.button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBookNow();
              }}
              className="mt-6 px-8 py-3 bg-white text-[#FF5533] rounded-full font-semibold hover:bg-white/90 transition-colors text-center cursor-pointer"
              animate={{ y: isHovered ? 0 : 50, opacity: isHovered ? 1 : 0 }}
              transition={{ delay: isHovered ? 0.5 : 0, duration: 0.3 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('Book Now', 'احجز الان', 'Réserver')}
            </motion.button>

            {/* Floating particles */}
            {isHovered && (
              <>
                {particleSeeds.map((seed, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-white rounded-full"
                    initial={{
                      x: seed.initialX,
                      y: seed.initialY,
                      scale: 0,
                    }}
                    animate={{
                      y: [null, seed.animateY],
                      x: [null, seed.animateX],
                      scale: [0, 1, 0],
                      opacity: [0, 0.8, 0],
                    }}
                    transition={{
                      duration: seed.duration,
                      delay: seed.delay,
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
      </Link>
    </motion.div>
  );
}

export function TransportServicesSection() {
  const { t } = useSettings();
  // Raw data from API (fetched once)
  const [rawData, setRawData] = useState<TransportService[]>([]);
  // Transformed data for display
  const [services, setServices] = useState<TransportCard[]>(fallbackTransportServices);
  const [originalServices, setOriginalServices] = useState<TransportService[]>([]);
  const [, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  // Booking modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<TransportService | null>(null);

  // Fetch raw data only once on mount
  useEffect(() => {
    let mounted = true;

    async function fetchServices() {
      try {
        setLoading(true);
        setError(null);

        // Fetch all active transport services, then pick featured ones
        const data = await getTransportServices(true);

        if (!mounted) return;

        // Filter for featured services (limit to 6 for the home section)
        const featuredData = data.filter((service) => service.featured).slice(0, 6);

        // Store raw data
        setRawData(featuredData.length > 0 ? featuredData : []);
      } catch (err) {
        if (!mounted) return;

        console.error('Failed to fetch transport services:', err);
        setError(err instanceof Error ? err.message : 'Failed to load transport services');
        // Keep empty raw data on error
        setRawData([]);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchServices();

    return () => {
      mounted = false;
    };
  }, []);

  // Transform raw data when rawData changes (separate from language-dependent rendering)
  useEffect(() => {
    if (rawData.length > 0) {
      setOriginalServices(rawData);
      setServices(rawData.map(mapServiceToCard));
    } else {
      // If no data, use fallback
      setOriginalServices([]);
      setServices(fallbackTransportServices);
    }
  }, [rawData]);

  // Handle booking - find the original service by ID
  const handleBookNow = (serviceId: string) => {
    const original = originalServices.find((s) => s.id === serviceId || s.slug === serviceId);
    if (original) {
      setSelectedService(original);
      setBookingModalOpen(true);
    } else {
      // If no original service (fallback data), redirect to transport page
      window.location.href = '/transport';
    }
  };

  return (
    <div className="bg-white">
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
        className="flex items-center justify-center mb-12"
      >
        <motion.h2
          className="text-3xl md:text-4xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ backgroundSize: '200% 200%' }}
        >
          {t('Transport Services', 'خدمات النقل', 'Services de transport')}
        </motion.h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, index) => (
          <ServiceCard
            key={service.id}
            service={service}
            index={index}
            onBookNow={() => handleBookNow(service.id)}
          />
        ))}
      </div>

      {/* View All Transport Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="text-center mt-12"
      >
        <Link to="/transport">
          <motion.button
            className="inline-flex items-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#FF5533]/20 hover:shadow-[#FF5533]/30 transition-all duration-300 group"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {t('View All Transport', 'عرض جميع خدمات النقل', 'Voir tous les transports')}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
          </motion.button>
        </Link>
      </motion.div>
    </section>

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
