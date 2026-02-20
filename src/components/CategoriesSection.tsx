import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import type { Category } from '../lib/supabase';

interface CategoryDisplay {
  id: string | number;
  name: string;
  description?: string;
  image: string;
  slug: string;
}

const fallbackCategories: CategoryDisplay[] = [
  {
    id: 1,
    name: 'Desert Adventures',
    description: 'Camel treks, desert camps & Sahara experiences',
    image: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=800&q=80',
    slug: 'desert-adventures',
  },
  {
    id: 2,
    name: 'Cultural Tours',
    description: 'Medinas, mosques, palaces & artisan workshops',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80',
    slug: 'cultural-tours',
  },
  {
    id: 3,
    name: 'Beach Activities',
    description: 'Surfing, kitesurfing & coastal exploration',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    slug: 'beach-activities',
  },
  {
    id: 4,
    name: 'Mountain Trekking',
    description: 'Atlas & Rif Mountains hiking adventures',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    slug: 'mountain-trekking',
  },
  {
    id: 5,
    name: 'Food & Cooking',
    description: 'Tagine, couscous & Moroccan culinary tours',
    image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80',
    slug: 'food-cooking',
  },
  {
    id: 6,
    name: 'City Walking Tours',
    description: 'Guided walks through historic cities',
    image: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=800&q=80',
    slug: 'city-walking-tours',
  },
];

// ---------------------------------------------------------------------------
// Skeleton loader for category cards
// ---------------------------------------------------------------------------
function CategorySkeleton({ count }: { count: number }) {
  const gridCols =
    count <= 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={`grid ${gridCols} gap-6 max-w-5xl mx-auto`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="relative h-64 rounded-2xl overflow-hidden bg-gray-200 animate-pulse"
        >
          {/* Shimmer overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.8s ease-in-out infinite',
            }}
          />
          {/* Fake glassmorphism card placeholder */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
            <div className="px-8 py-5 rounded-2xl bg-gray-300/40 backdrop-blur-sm">
              <div className="h-7 w-36 bg-gray-300 rounded-md" />
              <div className="h-4 w-24 bg-gray-300 rounded-md mt-2 mx-auto" />
            </div>
          </div>
        </div>
      ))}
      <style>{`@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }`}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Individual category card (keeps 3D tilt, glassmorphism, particles, light sweep)
// ---------------------------------------------------------------------------
function CategoryCard({
  category,
  index,
}: {
  category: CategoryDisplay;
  index: number;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-0.5, 0.5], [3, -3]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-3, 3]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set((e.clientX - centerX) / rect.width);
    mouseY.set((e.clientY - centerY) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  const cardContent = (
    <motion.div
      key={category.id}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative h-64 rounded-2xl overflow-hidden cursor-pointer"
      style={{
        perspective: 1200,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        type: 'spring',
        stiffness: 150,
        damping: 20,
      }}
    >
      {/* Image with scale effect */}
      <motion.div
        className="absolute inset-0"
        animate={{ scale: isHovered ? 1.08 : 1 }}
        transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      >
        <ImageWithFallback
          src={category.image}
          alt={category.name}
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Clean gradient overlay */}
      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.4))',
        }}
        animate={{ opacity: isHovered ? 0.5 : 0.6 }}
        transition={{ duration: 0.4 }}
      />

      {/* Content Container */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
        {/* Glassmorphism card */}
        <motion.div
          className="relative px-8 py-5 rounded-2xl"
          style={{
            background: isHovered
              ? 'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1))'
              : 'rgba(255,255,255,0.05)',
            backdropFilter: isHovered
              ? 'blur(16px) saturate(180%)'
              : 'blur(4px)',
            WebkitBackdropFilter: isHovered
              ? 'blur(16px) saturate(180%)'
              : 'blur(4px)',
            border: isHovered
              ? '1.5px solid rgba(255,255,255,0.4)'
              : '1px solid rgba(255,255,255,0.2)',
            boxShadow: isHovered
              ? '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)'
              : '0 4px 16px rgba(0,0,0,0.1)',
          }}
          animate={{
            scale: isHovered ? 1.08 : 1,
            y: isHovered ? -8 : 0,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <motion.h3
            className="text-lg sm:text-xl font-bold line-clamp-2 text-center text-white relative"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}
            animate={{ scale: isHovered ? 1.05 : 1 }}
            transition={{ duration: 0.3 }}
          >
            {category.name}
          </motion.h3>
          {category.description && (
            <motion.p
              className="text-sm text-white/80 text-center mt-2 max-w-[220px] mx-auto leading-snug"
              style={{ textShadow: '0 1px 6px rgba(0,0,0,0.3)' }}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.3 }}
            >
              {category.description}
            </motion.p>
          )}
        </motion.div>
      </div>

      {/* Subtle particles - reduced to 2 for performance */}
      {isHovered && (
        <>
          {[...Array(2)].map((_, i) => {
            const angle = (i / 2) * Math.PI * 2;
            const radius = 100;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, #FFFFFF, #E0E0E0)',
                  boxShadow: '0 0 10px rgba(255,255,255,0.6)',
                  left: '50%',
                  top: '50%',
                }}
                initial={{ scale: 0, x: 0, y: 0, opacity: 0 }}
                animate={{
                  x: [0, x * 0.5, x],
                  y: [0, y * 0.5, y],
                  scale: [0, 1.2, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.1,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              />
            );
          })}
        </>
      )}

      {/* Light sweep effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)',
          backgroundSize: '200% 100%',
        }}
        animate={{
          backgroundPosition: isHovered
            ? ['0% 0%', '200% 0%']
            : '0% 0%',
        }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />
    </motion.div>
  );

  return category.slug ? (
    <Link to={`/category/${category.slug}`}>{cardContent}</Link>
  ) : (
    cardContent
  );
}

// ---------------------------------------------------------------------------
// Main section
// ---------------------------------------------------------------------------
export function CategoriesSection() {
  const [rawData, setRawData] = useState<Category[] | null>(null);
  const [categories, setCategories] = useState<CategoryDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasData, setHasData] = useState(true);
  const { t } = useSettings();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Fetch raw data only once on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        if (!mountedRef.current) return;

        const active = data
          .filter((c) => c.is_active !== false)
          .sort((a, b) => (a.order_index ?? 999) - (b.order_index ?? 999));

        setRawData(active.length > 0 ? active : null);
      } catch (err: unknown) {
        // Ignore abort errors
        const e = err instanceof Error ? err : null;
        if (e?.name === 'AbortError' || e?.message?.includes('aborted')) return;
        if (!mountedRef.current) return;
        // Set null to trigger fallback
        setRawData(null);
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };

    fetchCategories();
  }, []);

  // Transform data with language (t function) whenever rawData or language changes
  useEffect(() => {
    if (rawData && rawData.length > 0) {
      setCategories(
        rawData.map((c) => ({
          id: c.id,
          name: t(c.name_en, c.name_ar),
          description: t(c.description_en ?? '', c.description_ar ?? '') || undefined,
          image: c.image ?? '',
          slug: c.slug,
        })),
      );
    } else if (!loading) {
      // Use fallback data when no raw data available
      setCategories(fallbackCategories);
    }
  }, [rawData, t, loading]);

  // If after loading we have zero categories and no fallback, hide the section
  useEffect(() => {
    if (!loading && categories.length === 0) {
      setHasData(false);
    }
  }, [loading, categories]);

  if (!hasData) return null;

  // Dynamic grid columns based on count
  const count = categories.length;
  const gridCols =
    count <= 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
          className="mb-8 flex justify-center"
        >
          <motion.h2
            className="text-3xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
            style={{ backgroundSize: '200% 200%', backgroundPosition: '50% 50%' }}
          >
            {t('Are you interested in this?', 'هل أنت مهتم بهذا؟', 'Cela vous intéresse ?')}
          </motion.h2>
        </motion.div>

        {loading ? (
          <CategorySkeleton count={2} />
        ) : (
          <div className={`grid ${gridCols} gap-6 max-w-5xl mx-auto`}>
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
