import { MapPin, ChevronRight, ChevronLeft, Star, Clock, ArrowRight } from 'lucide-react';
import { useRef, useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { getTours } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import { WishlistButton } from './WishlistButton';
import type { Tour } from '../types';

const HOMEPAGE_TOUR_LIMIT = 6;

const fallbackDestinations = [
  {
    id: 1,
    name: 'Marrakech',
    slug: 'marrakech',
    image: '/images/destinations/Marrakech.webp',
    activities: 24,
    reviews: 1245,
    travelers: 8400,
    rating: 4.8,
  },
  {
    id: 2,
    name: 'Fez',
    slug: 'fez',
    image: '/images/destinations/Fez.webp',
    activities: 18,
    reviews: 345,
    travelers: 4600,
    rating: 4.7,
  },
  {
    id: 3,
    name: 'Casablanca',
    slug: 'casablanca',
    image: '/images/destinations/Casablanca.webp',
    activities: 15,
    reviews: 528,
    travelers: 5200,
    rating: 4.8,
  },
  {
    id: 4,
    name: 'Agadir',
    slug: 'agadir',
    image: '/images/destinations/Agadir.webp',
    activities: 12,
    reviews: 312,
    travelers: 3100,
    rating: 4.7,
  },
  {
    id: 5,
    name: 'Kasbah Oudaias',
    slug: 'kasbah-oudaias',
    image: '/images/destinations/Kasbah Oudaias.webp',
    activities: 10,
    reviews: 186,
    travelers: 2400,
    rating: 4.9,
  },
];

interface TourCardData {
  id: string;
  image: string;
  title: string;
  title_en: string;
  title_ar: string;
  location: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  duration: number | string;
  durationUnit: string;
  slug: string;
  isCombo?: boolean;
  comboOriginalValue?: number;
}

const fallbackTours: TourCardData[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80',
    title: 'Marrakech Medina Walking Tour',
    title_en: 'Marrakech Medina Walking Tour',
    title_ar: 'جولة المشي في مدينة مراكش القديمة',
    location: 'Marrakech',
    rating: 4.8,
    reviewsCount: 456,
    price: 35,
    duration: 4,
    durationUnit: 'hours',
    badge: 'POPULAR',
    slug: 'marrakech-medina-walking-tour',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1553244195-c98cb0680e49?w=800&q=80',
    title: 'Chefchaouen Blue City Tour',
    title_en: 'Chefchaouen Blue City Tour',
    title_ar: 'جولة المدينة الزرقاء شفشاون',
    location: 'Chefchaouen',
    rating: 4.9,
    reviewsCount: 312,
    price: 30,
    originalPrice: 45,
    duration: 4,
    durationUnit: 'hours',
    badge: 'POPULAR',
    slug: 'chefchaouen-blue-city-tour',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1580746738099-78768e482039?w=800&q=80',
    title: 'Fez Artisan Workshop Tour',
    title_en: 'Fez Artisan Workshop Tour',
    title_ar: 'جولة ورش الحرفيين في فاس',
    location: 'Fez',
    rating: 4.7,
    reviewsCount: 345,
    price: 45,
    duration: 5,
    durationUnit: 'hours',
    slug: 'fez-artisan-workshop-tour',
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1577147443647-81856d5150a3?w=800&q=80',
    title: 'Hassan II Mosque Tour',
    title_en: 'Hassan II Mosque Tour',
    title_ar: 'جولة مسجد الحسن الثاني',
    location: 'Casablanca',
    rating: 4.8,
    reviewsCount: 198,
    price: 15,
    duration: 2,
    durationUnit: 'hours',
    slug: 'casablanca-hassan-ii-mosque-tour',
  },
  {
    id: '5',
    image: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80',
    title: 'Atlas Mountains Day Hike',
    title_en: 'Atlas Mountains Day Hike',
    title_ar: 'رحلة يومية في جبال الأطلس',
    location: 'Marrakech',
    rating: 4.6,
    reviewsCount: 234,
    price: 55,
    duration: 8,
    durationUnit: 'hours',
    slug: 'atlas-mountains-day-hike',
  },
  {
    id: '6',
    image: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80',
    title: 'Sahara Desert Camel Trek',
    title_en: 'Sahara Desert Camel Trek',
    title_ar: 'رحلة الجمال في الصحراء الكبرى',
    location: 'Merzouga',
    rating: 4.9,
    reviewsCount: 567,
    price: 120,
    originalPrice: 150,
    duration: 2,
    durationUnit: 'days',
    badge: 'BESTSELLER',
    slug: 'sahara-desert-camel-trek',
  },
];

function TourSkeletonCard() {
  return (
    <div className="relative h-[420px] rounded-2xl overflow-hidden bg-gray-200 animate-pulse">
      <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
        <div className="h-4 w-16 bg-gray-300 rounded-full" />
        <div className="h-7 w-3/4 bg-gray-300 rounded" />
        <div className="h-4 w-1/2 bg-gray-300 rounded" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 bg-gray-300 rounded-full" />
            <div className="h-4 w-10 bg-gray-300 rounded" />
            <div className="h-4 w-20 bg-gray-300 rounded" />
          </div>
          <div className="h-7 w-16 bg-gray-300 rounded" />
        </div>
      </div>
    </div>
  );
}

interface DestinationCardData {
  id: number;
  name: string;
  slug: string;
  image: string;
  activities: number;
  reviews: number;
  travelers: number;
  rating: number;
}

interface DestinationCardProps {
  destination: DestinationCardData;
  index: number;
  originalCount: number;
  t: (en: string, ar: string, fr?: string) => string;
}

function DestinationCard({ destination, index, originalCount, t }: DestinationCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Pre-compute random values via lazy state initializer (runs once, not during re-render)
  const [particleSeeds] = useState(() =>
    Array.from({ length: 6 }, () => ({
      initialX: Math.random() * 300,
      animateX: Math.random() * 60 - 30,
      duration: 2 + Math.random() * 0.5,
      delay: Math.random() * 0.3,
    })),
  );

  return (
    <Link to={`/destinations/${destination.slug}`} className="flex-none w-[280px] sm:w-[320px] block">
      <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.8,
          delay: (index % originalCount) * 0.15,
          type: "spring",
          stiffness: 80,
          damping: 12
        }}
      >
        <div
          className="relative h-[400px] rounded-2xl overflow-hidden cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <motion.img
              src={destination.image}
              alt={destination.name}
              loading="lazy"
              className="w-full h-full object-cover"
              animate={{
                scale: isHovered ? 1.1 : 1,
                filter: isHovered ? "brightness(0.7)" : "brightness(1)"
              }}
              transition={{ duration: 0.6 }}
            />
          </div>

          {/* Animated Gradient on hover */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(135deg, rgba(255,85,51,0.2), rgba(255,107,74,0.3))"
            }}
            animate={{
              opacity: isHovered ? 0.4 : 0
            }}
            transition={{ duration: 0.5 }}
          />

          {/* Shine effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)"
            }}
            animate={{
              x: isHovered ? ["0%", "100%"] : "0%"
            }}
            transition={{
              duration: 0.8,
              ease: "easeInOut"
            }}
          />

          {/* City name - Always visible */}
          <motion.div
            className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-10"
            animate={{
              opacity: isHovered ? 0 : 1
            }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="text-white text-3xl font-bold">
              {destination.name}
            </h3>
          </motion.div>

          {/* Red overlay with info */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white z-20"
            style={{
              background: "linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF5533 100%)",
              backgroundSize: "200% 200%",
            }}
            animate={{
              clipPath: isHovered
                ? "circle(150% at 50% 50%)"
                : "circle(0% at 50% 50%)",
            }}
            transition={{
              duration: 0.5,
              ease: "easeInOut"
            }}
          >
            {/* Title */}
            <motion.h3
              className="text-xl sm:text-2xl font-bold mb-6 text-center line-clamp-2"
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0.8
              }}
              transition={{
                delay: isHovered ? 0.2 : 0,
                duration: 0.3
              }}
            >
              {destination.name}
            </motion.h3>

            <div className="space-y-4 w-full">
              {/* Activities */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-3"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0
                }}
                transition={{
                  delay: isHovered ? 0.3 : 0,
                  duration: 0.3
                }}
              >
                <span className="text-white/90">{t('Activities', 'الأنشطة', 'Activités')}</span>
                <motion.span
                  className="font-semibold text-lg"
                  animate={{
                    scale: isHovered ? [1, 1.2, 1] : 1
                  }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  {destination.activities.toLocaleString()}
                </motion.span>
              </motion.div>

              {/* Reviews */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-3"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0
                }}
                transition={{
                  delay: isHovered ? 0.35 : 0,
                  duration: 0.3
                }}
              >
                <span className="text-white/90">{t('Reviews', 'التقييمات', 'Avis')}</span>
                <motion.span
                  className="font-semibold text-lg"
                  animate={{
                    scale: isHovered ? [1, 1.2, 1] : 1
                  }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  {destination.reviews.toLocaleString()}
                </motion.span>
              </motion.div>

              {/* Travelers */}
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-3"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0
                }}
                transition={{
                  delay: isHovered ? 0.4 : 0,
                  duration: 0.3
                }}
              >
                <span className="text-white/90">{t('Travelers', 'المسافرون', 'Voyageurs')}</span>
                <motion.span
                  className="font-semibold text-lg"
                  animate={{
                    scale: isHovered ? [1, 1.2, 1] : 1
                  }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                >
                  {destination.travelers.toLocaleString()}
                </motion.span>
              </motion.div>

              {/* Rating */}
              <motion.div
                className="flex justify-between items-center"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0
                }}
                transition={{
                  delay: isHovered ? 0.45 : 0,
                  duration: 0.3
                }}
              >
                <span className="text-white/90">{t('Rating', 'التقييم', 'Note')}</span>
                <div className="flex items-center gap-1">
                  <motion.div
                    animate={{
                      rotate: isHovered ? [0, 360] : 0,
                      scale: isHovered ? [1, 1.3, 1.1] : 1
                    }}
                    transition={{
                      delay: 0.7,
                      duration: 0.7
                    }}
                  >
                    <Star className="w-5 h-5 fill-white text-white" />
                  </motion.div>
                  <motion.span
                    className="font-semibold text-lg"
                    animate={{
                      scale: isHovered ? [1, 1.2, 1] : 1
                    }}
                    transition={{ delay: 0.7, duration: 0.5 }}
                  >
                    {destination.rating}
                  </motion.span>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Corner glow effect on hover */}
          <motion.div
            className="absolute top-0 right-0 w-24 h-24 pointer-events-none rounded-2xl z-30"
            style={{
              background: "radial-gradient(circle at top right, rgba(255,85,51,0.5), transparent)"
            }}
            animate={{
              opacity: isHovered ? 1 : 0,
              scale: isHovered ? 1.5 : 1
            }}
            transition={{ duration: 0.6 }}
          />

          {/* Floating particles on hover - Above everything */}
          {isHovered && (
            <div className="absolute inset-0 pointer-events-none z-40">
              {particleSeeds.map((seed, i) => (
                <motion.div
                  key={`particle-${destination.id}-${i}`}
                  className="absolute w-2 h-2 bg-white rounded-full shadow-lg"
                  initial={{
                    x: seed.initialX,
                    y: 380,
                    scale: 0,
                    opacity: 0
                  }}
                  animate={{
                    y: [380, 320, 260, 200, 140, 80, 20],
                    x: [0, 0, 0, 0, 0, 0, seed.animateX],
                    scale: [0, 0.8, 1, 1.2, 1, 0.8, 0],
                    opacity: [0, 0.4, 0.7, 1, 0.8, 0.5, 0]
                  }}
                  transition={{
                    duration: seed.duration,
                    delay: seed.delay,
                    repeat: Infinity,
                    ease: "easeOut"
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}

interface TourCardProps {
  tour: TourCardData;
  index: number;
  t: (en: string, ar: string, fr?: string) => string;
  formatPrice: (price: number) => string;
}

function TourCard({ tour, index, t, formatPrice }: TourCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Pre-compute random values via lazy state initializer (runs once, not during re-render)
  const [tourParticleSeeds] = useState(() =>
    Array.from({ length: 8 }, () => ({
      initialX: Math.random() * 300,
      initialY: Math.random() * 400,
      animateY: -100 - Math.random() * 100,
      animateX: (Math.random() - 0.5) * 100,
      duration: 2 + Math.random() * 2,
      delay: Math.random() * 0.3,
    })),
  );

  const cardContent = (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        type: "spring",
        stiffness: 100
      }}
    >
      <div
        className="relative h-[420px] rounded-2xl overflow-hidden cursor-pointer shadow-xl hover:shadow-2xl transition-shadow duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Background Image */}
        <div className="absolute inset-0">
          <motion.img
            src={tour.image}
            alt={tour.title}
            loading="lazy"
            className="w-full h-full object-cover"
            animate={{
              scale: isHovered ? 1.1 : 1,
              filter: isHovered ? "brightness(0.7)" : "brightness(1)"
            }}
            transition={{ duration: 0.6 }}
          />
        </div>

        {/* Badge */}
        {(tour.badge || tour.isCombo) && (
          <div className="absolute top-4 left-4 z-30 flex gap-2">
            {tour.isCombo && (
              <motion.span
                className="inline-block bg-purple-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.25 + index * 0.1, type: "spring", stiffness: 200 }}
              >
                {t('COMBO', '\u0628\u0627\u0642\u0629', 'COMBO')}
              </motion.span>
            )}
            {tour.isCombo && tour.comboOriginalValue && tour.comboOriginalValue > tour.price && (
              <motion.span
                className="inline-block bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.1, type: "spring", stiffness: 200 }}
              >
                {t('Save', '\u0648\u0641\u0631', 'Économisez')} {Math.round(((tour.comboOriginalValue - tour.price) / tour.comboOriginalValue) * 100)}%
              </motion.span>
            )}
            {tour.badge && (
              <motion.span
                className="inline-block bg-[#FF5533] text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide shadow-lg"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.1, type: "spring", stiffness: 200 }}
              >
                {tour.badge}
              </motion.span>
            )}
          </div>
        )}

        {/* Duration badge - top right */}
        <div className="absolute top-4 right-4 z-30">
          <motion.span
            className="inline-flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-full"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 + index * 0.1, type: "spring", stiffness: 200 }}
          >
            <Clock className="w-3 h-3" />
            {tour.duration} {tour.durationUnit}
          </motion.span>
        </div>

        {/* Wishlist button */}
        <div className="absolute top-[52px] right-4 z-[45]">
          <WishlistButton
            item={{
              id: tour.id,
              type: 'tour',
              slug: tour.slug,
              title_en: tour.title_en,
              title_ar: tour.title_ar,
              image: tour.image,
              price: tour.price,
            }}
            variant="inline"
          />
        </div>

        {/* Animated Gradient on hover */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(135deg, rgba(255,85,51,0.2), rgba(255,107,74,0.3))"
          }}
          animate={{
            opacity: isHovered ? 0.4 : 0
          }}
          transition={{ duration: 0.5 }}
        />

        {/* Shine effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)"
          }}
          animate={{
            x: isHovered ? ["0%", "100%"] : "0%"
          }}
          transition={{
            duration: 0.8,
            ease: "easeInOut"
          }}
        />

        {/* Tour info - Always visible */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"
          animate={{
            opacity: isHovered ? 0 : 1
          }}
          transition={{ duration: 0.3 }}
        >
          {/* Location subtitle */}
          {tour.location && (
            <div className="flex items-center gap-1 text-white/70 text-sm mb-1">
              <MapPin className="w-3 h-3" />
              <span>{tour.location}</span>
            </div>
          )}
          <h3 className="text-white text-xl font-bold mb-3 line-clamp-2 leading-tight">
            {tour.title}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/80 text-sm">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-white">{tour.rating}</span>
              {tour.reviewsCount > 0 && (
                <>
                  <span className="text-white/50">|</span>
                  <span>{tour.reviewsCount.toLocaleString()} {t('reviews', 'تقييم', 'avis')}</span>
                </>
              )}
            </div>
            <div className="text-right">
              {tour.originalPrice && tour.originalPrice > tour.price && (
                <div className="text-sm text-white/50 line-through">{formatPrice(tour.originalPrice)}</div>
              )}
              <div className="text-2xl font-bold text-white">{formatPrice(tour.price)}</div>
            </div>
          </div>
        </motion.div>

        {/* Red overlay with info */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white z-20"
          style={{
            background: "linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF5533 100%)",
            backgroundSize: "200% 200%",
          }}
          animate={{
            clipPath: isHovered
              ? "circle(150% at 50% 50%)"
              : "circle(0% at 50% 50%)",
          }}
          transition={{
            duration: 0.5,
            ease: "easeInOut"
          }}
        >
          {/* Title */}
          <motion.h3
            className="text-base sm:text-lg font-bold mb-2 text-center leading-tight px-2"
            animate={{
              opacity: isHovered ? 1 : 0,
              scale: isHovered ? 1 : 0.8
            }}
            transition={{
              delay: isHovered ? 0.2 : 0,
              duration: 0.3
            }}
          >
            {tour.title}
          </motion.h3>

          {/* Location under title */}
          {tour.location && (
            <motion.div
              className="flex items-center gap-1 text-white/80 text-sm mb-4"
              animate={{
                opacity: isHovered ? 1 : 0
              }}
              transition={{ delay: isHovered ? 0.25 : 0, duration: 0.3 }}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{tour.location}</span>
            </motion.div>
          )}

          <div className="space-y-3 w-full">
            {/* Rating */}
            <motion.div
              className="flex justify-between items-center border-b border-white/30 pb-2"
              animate={{
                x: isHovered ? 0 : -50,
                opacity: isHovered ? 1 : 0
              }}
              transition={{
                delay: isHovered ? 0.3 : 0,
                duration: 0.3
              }}
            >
              <span className="text-white/90 text-sm">{t('Rating', 'التقييم', 'Note')}</span>
              <div className="flex items-center gap-1">
                <motion.div
                  animate={{
                    rotate: isHovered ? [0, 360] : 0,
                    scale: isHovered ? [1, 1.3, 1.1] : 1
                  }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                >
                  <Star className="w-4 h-4 fill-white text-white" />
                </motion.div>
                <motion.span
                  className="font-semibold"
                  animate={{
                    scale: isHovered ? [1, 1.2, 1] : 1
                  }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                >
                  {tour.rating}
                </motion.span>
              </div>
            </motion.div>

            {/* Reviews */}
            {tour.reviewsCount > 0 && (
              <motion.div
                className="flex justify-between items-center border-b border-white/30 pb-2"
                animate={{
                  x: isHovered ? 0 : -50,
                  opacity: isHovered ? 1 : 0
                }}
                transition={{
                  delay: isHovered ? 0.35 : 0,
                  duration: 0.3
                }}
              >
                <span className="text-white/90 text-sm">{t('Reviews', 'التقييمات', 'Avis')}</span>
                <motion.span
                  className="font-semibold"
                  animate={{
                    scale: isHovered ? [1, 1.2, 1] : 1
                  }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  {tour.reviewsCount.toLocaleString()}
                </motion.span>
              </motion.div>
            )}

            {/* Duration */}
            <motion.div
              className="flex justify-between items-center border-b border-white/30 pb-2"
              animate={{
                x: isHovered ? 0 : -50,
                opacity: isHovered ? 1 : 0
              }}
              transition={{
                delay: isHovered ? 0.4 : 0,
                duration: 0.3
              }}
            >
              <span className="text-white/90 text-sm">{t('Duration', 'المدة', 'Durée')}</span>
              <motion.span
                className="font-semibold flex items-center gap-1"
                animate={{
                  scale: isHovered ? [1, 1.2, 1] : 1
                }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <Clock className="w-4 h-4" />
                {tour.duration} {tour.durationUnit}
              </motion.span>
            </motion.div>

            {/* Price */}
            <motion.div
              className="flex justify-between items-center pb-2"
              animate={{
                x: isHovered ? 0 : -50,
                opacity: isHovered ? 1 : 0
              }}
              transition={{
                delay: isHovered ? 0.45 : 0,
                duration: 0.3
              }}
            >
              <span className="text-white/90 text-sm">{t('Price', 'السعر', 'Prix')}</span>
              <motion.div
                className="text-right"
                animate={{
                  scale: isHovered ? [1, 1.2, 1] : 1
                }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                {tour.originalPrice && tour.originalPrice > tour.price && (
                  <div className="text-xs text-white/60 line-through">{formatPrice(tour.originalPrice)}</div>
                )}
                <span className="font-bold text-xl">{formatPrice(tour.price)}</span>
              </motion.div>
            </motion.div>
          </div>

          {/* View / Book button */}
          <motion.div
            className="mt-6 px-8 py-3 bg-white text-[#FF5533] rounded-full font-semibold hover:bg-white/90 transition-colors text-center"
            animate={{
              y: isHovered ? 0 : 50,
              opacity: isHovered ? 1 : 0
            }}
            transition={{
              delay: isHovered ? 0.5 : 0,
              duration: 0.3
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {t('Book Now', 'احجز الان', 'Réserver')}
          </motion.div>

          {/* Floating particles */}
          {isHovered && (
            <>
              {tourParticleSeeds.map((seed, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-white rounded-full"
                  initial={{
                    x: seed.initialX,
                    y: seed.initialY,
                    scale: 0
                  }}
                  animate={{
                    y: [0, seed.animateY],
                    x: [0, seed.animateX],
                    scale: [0, 1, 0],
                    opacity: [0, 0.8, 0]
                  }}
                  transition={{
                    duration: seed.duration,
                    delay: seed.delay,
                    repeat: Infinity,
                    ease: "easeOut"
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
            background: "radial-gradient(circle at top right, rgba(255,85,51,0.5), transparent)"
          }}
          animate={{
            opacity: isHovered ? 1 : 0,
            scale: isHovered ? 1.5 : 1
          }}
          transition={{ duration: 0.6 }}
        />
      </div>
    </motion.div>
  );

  if (tour.slug) {
    return (
      <Link to={`/tours/${tour.slug}`} className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}

export function DestinationsSection() {
  const { t, formatPrice } = useSettings();
  const marrakechDestinations = fallbackDestinations;
  const [tourCards, setTourCards] = useState<TourCardData[]>(fallbackTours);
  const [loadingTours, setLoadingTours] = useState(true);

  const [rawTours, setRawTours] = useState<Tour[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchTours() {
      try {
        const data: Tour[] = await getTours({ active: true, limit: 10 });
        if (!cancelled && data && data.length > 0) {
          setRawTours(data);
        }
      } catch {
        // silently fail
      } finally {
        if (!cancelled) setLoadingTours(false);
      }
    }

    fetchTours();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (rawTours.length > 0) {
      setTourCards(
        rawTours.map((tour) => ({
          id: tour.id,
          image: tour.image || '',
          title: t(tour.title_en, tour.title_ar),
          title_en: tour.title_en,
          title_ar: tour.title_ar,
          location: tour.city
            ? t(tour.city.name_en, tour.city.name_ar)
            : '',
          price: tour.price ?? 0,
          originalPrice: tour.original_price ?? undefined,
          rating: tour.rating ?? 4.5,
          reviewsCount: tour.reviews_count ?? 0,
          badge: tour.badge || undefined,
          duration: tour.duration ?? 1,
          durationUnit: tour.duration_unit || 'hours',
          slug: tour.slug || '',
          isCombo: tour.is_combo || false,
          comboOriginalValue: tour.combo_original_value || undefined,
        }))
      );
    }
  }, [rawTours, t]);

  const marrakechScrollRef = useRef<HTMLDivElement>(null);
  const isJumping = useRef(false);

  const scroll = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = 340; // card width (320) + gap (20)
      const newScrollLeft = direction === 'left'
        ? ref.current.scrollLeft - scrollAmount
        : ref.current.scrollLeft + scrollAmount;

      ref.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  // Set initial scroll position and handle infinite loop
  useEffect(() => {
    const container = marrakechScrollRef.current;
    if (!container || marrakechDestinations.length === 0) return;

    const itemWidth = 340; // card width + gap
    const originalCount = marrakechDestinations.length;
    const singleSetWidth = itemWidth * originalCount;

    // Set initial position to start of second set (halfway)
    container.scrollLeft = singleSetWidth * 0.5;

    const handleScroll = () => {
      if (isJumping.current) return;

      const scrollLeft = container.scrollLeft;

      // Near the end (second set) - jump back to equivalent position in first set
      if (scrollLeft >= singleSetWidth * 1.5 - 50) {
        isJumping.current = true;
        container.style.scrollBehavior = 'auto';
        container.scrollLeft = scrollLeft - singleSetWidth;
        container.style.scrollBehavior = 'smooth';
        requestAnimationFrame(() => { isJumping.current = false; });
      }
      // Near the beginning (first set) - jump forward to equivalent position in second set
      else if (scrollLeft <= singleSetWidth * 0.1) {
        isJumping.current = true;
        container.style.scrollBehavior = 'auto';
        container.scrollLeft = scrollLeft + singleSetWidth;
        container.style.scrollBehavior = 'smooth';
        requestAnimationFrame(() => { isJumping.current = false; });
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [marrakechDestinations.length]);

  // Double the array for infinite scrolling effect (reduced from triple to save DOM elements)
  const infiniteMarrakech = useMemo(
    () => [...marrakechDestinations, ...marrakechDestinations],
    [marrakechDestinations]
  );

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Top Destinations Section */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="flex items-center justify-center gap-3 mb-6"
          >
            <motion.h2
              className="text-3xl md:text-4xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "linear"
              }}
              style={{ backgroundSize: "200% 200%" }}
            >
              {t('Top Destinations', 'أفضل الوجهات', 'Destinations populaires')}
            </motion.h2>
          </motion.div>

          <div className="relative">
            {/* Left Arrow - Outside cards */}
            <button
              onClick={() => scroll(marrakechScrollRef, 'left')}
              className="absolute left-0 sm:-left-6 top-1/2 -translate-y-1/2 z-50 bg-white rounded-full p-2 sm:p-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 hover:bg-[#FF5533] group border border-gray-200"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800 group-hover:text-white transition-colors" />
            </button>

            <div
              ref={marrakechScrollRef}
              className="flex gap-5 overflow-x-auto scrollbar-hide pb-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {infiniteMarrakech.map((destination, index) => (
                <DestinationCard
                  key={`${destination.id}-${index}`}
                  destination={destination}
                  index={index}
                  originalCount={marrakechDestinations.length}
                  t={t}
                />
              ))}
            </div>

            {/* Right Arrow - Outside cards */}
            <button
              onClick={() => scroll(marrakechScrollRef, 'right')}
              className="absolute right-0 sm:-right-6 top-1/2 -translate-y-1/2 z-50 bg-white rounded-full p-2 sm:p-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 hover:bg-[#FF5533] group border border-gray-200"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800 group-hover:text-white transition-colors" />
            </button>
          </div>

          {/* View All Destinations Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mt-10"
          >
            <Link to="/destinations">
              <motion.button
                className="inline-flex items-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#FF5533]/20 hover:shadow-[#FF5533]/30 transition-all duration-300 group"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {t('View All Destinations', 'عرض جميع الوجهات', 'Voir toutes les destinations')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
            </Link>
          </motion.div>
        </section>

        {/* Our Tours Section */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="flex items-center justify-center mb-12"
          >
            <motion.h2
              className="text-3xl md:text-4xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "linear"
              }}
              style={{ backgroundSize: "200% 200%" }}
            >
              {t('Our Tours', 'جولاتنا', 'Nos excursions')}
            </motion.h2>
          </motion.div>

          {/* Loading skeletons */}
          {loadingTours ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <TourSkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tourCards.slice(0, HOMEPAGE_TOUR_LIMIT).map((tour, index) => (
                <TourCard key={tour.id} tour={tour} index={index} t={t} formatPrice={formatPrice} />
              ))}
            </div>
          )}

          {/* View All Tours Button */}
          {!loadingTours && tourCards.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="text-center mt-12"
            >
              <Link to="/tours">
                <motion.button
                  className="inline-flex items-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#FF5533]/20 hover:shadow-[#FF5533]/30 transition-all duration-300 group"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {t('View All Tours', 'عرض جميع الجولات', 'Voir toutes les excursions')}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                </motion.button>
              </Link>
            </motion.div>
          )}
        </section>
      </div>
    </div>
  );
}
