import { Star, Shield, Headphones, CreditCard, Clock, Award, LucideIcon } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { getTestimonials } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';

interface WhyChooseUsFeatureCardProps {
  feature: {
    icon: LucideIcon;
    title: string;
    description: string;
  };
  index: number;
}

const WhyChooseUsFeatureCard = ({ feature, index }: WhyChooseUsFeatureCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  // Pre-compute random values via lazy state initializer (runs once, not during re-render)
  const [particleSeeds] = useState(() =>
    Array.from({ length: 5 }, () => ({
      initialX: Math.random() * 100,
      initialY: Math.random() * 100,
      animateY: -30 - Math.random() * 20,
      animateX: (Math.random() - 0.5) * 40,
      duration: 1.5 + Math.random() * 0.5,
      delay: Math.random() * 0.3,
    })),
  );
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-8, 8]);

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

  const Icon = feature.icon;

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden group"
      style={{
        perspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d"
      }}
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      whileHover={{
        scale: 1.05,
        y: -10,
        transition: {
          type: "spring",
          stiffness: 400,
          damping: 25
        }
      }}
    >
      {/* Content Container - Centered */}
      <div className="relative flex flex-col items-center text-center">
        {/* Modern Floating Icon with Glass Morphism & Orbital Rings */}
        <div className="relative w-16 h-16 mb-3 flex items-center justify-center">
          {/* Outer orbital ring */}
          <motion.div
            className="absolute w-16 h-16 rounded-full"
            style={{
              background: "linear-gradient(135deg, rgba(255,85,51,0.2), rgba(255,107,74,0.1))",
              border: "1px solid rgba(255,85,51,0.2)"
            }}
            animate={{
              rotate: isHovered ? 360 : 0,
              scale: isHovered ? 1.1 : 1
            }}
            transition={{
              rotate: { duration: 8, repeat: Infinity, ease: "linear" },
              scale: { duration: 0.3, ease: "easeOut" }
            }}
          />

          {/* Middle pulsing ring */}
          <motion.div
            className="absolute w-12 h-12 rounded-full"
            style={{
              background: "rgba(255,85,51,0.1)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,85,51,0.3)"
            }}
            animate={{
              scale: isHovered ? [1, 1.08, 1] : 1,
              opacity: isHovered ? [0.6, 1, 0.6] : 0.8
            }}
            transition={{
              duration: 2,
              repeat: isHovered ? Infinity : 0,
              ease: "easeInOut"
            }}
          />

          {/* Glassmorphism icon container */}
          <motion.div
            className="absolute w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))",
              backdropFilter: "blur(20px)",
              boxShadow: isHovered
                ? "0 6px 24px rgba(255,85,51,0.25), inset 0 1px 0 rgba(255,255,255,0.8)"
                : "0 3px 12px rgba(255,85,51,0.15), inset 0 1px 0 rgba(255,255,255,0.8)",
              border: "1px solid rgba(255,255,255,0.5)"
            }}
            animate={{
              y: isHovered ? [-2, 2, -2] : 0,
              rotate: isHovered ? [0, -8, 8, 0] : 0
            }}
            transition={{
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            <Icon
              className="w-5 h-5 relative z-10"
              style={{
                color: "#FF5533",
                filter: "drop-shadow(0 1px 3px rgba(255,85,51,0.3))"
              }}
            />

            {/* Inner glow pulse */}
            <motion.div
              className="absolute inset-0 rounded-full"
              animate={{
                opacity: isHovered ? [0, 0.3, 0] : 0,
                scale: isHovered ? [0.8, 1.2, 0.8] : 1
              }}
              transition={{
                duration: 1.5,
                repeat: isHovered ? Infinity : 0,
                ease: "easeInOut"
              }}
              style={{
                background: "radial-gradient(circle, rgba(255,85,51,0.5), transparent 70%)"
              }}
            />
          </motion.div>

          {/* Floating particles around icon - reduced to 4 */}
          {isHovered && (
            <>
              {[...Array(4)].map((_, i) => {
                const angle = (i / 4) * Math.PI * 2;
                const radius = 28;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;

                return (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full"
                    style={{
                      background: "linear-gradient(135deg, #FF5533, #FF6B4A)",
                      boxShadow: "0 0 6px rgba(255,85,51,0.5)"
                    }}
                    initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                    animate={{
                      x: [0, x, 0],
                      y: [0, y, 0],
                      opacity: [0, 1, 0],
                      scale: [0, 1, 0]
                    }}
                    transition={{
                      duration: 2,
                      delay: i * 0.15,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                );
              })}
            </>
          )}

          {/* Spotlight effect */}
          <motion.div
            className="absolute w-20 h-20 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(255,255,255,0.3), transparent 70%)",
              filter: "blur(12px)"
            }}
            animate={{
              opacity: isHovered ? [0.2, 0.4, 0.2] : 0,
              scale: isHovered ? [1, 1.2, 1] : 1
            }}
            transition={{
              duration: 2,
              repeat: isHovered ? Infinity : 0,
              ease: "easeInOut"
            }}
          />
        </div>

        {/* Title */}
        <motion.h3
          className="relative text-xl font-semibold text-gray-900 mb-2"
          animate={{
            color: isHovered ? "#FF5533" : "#111827"
          }}
          transition={{ duration: 0.3 }}
        >
          {feature.title}
        </motion.h3>

        {/* Description */}
        <p className="relative text-gray-600 leading-relaxed">
          {feature.description}
        </p>
      </div>

      {/* Sparkle particles on hover */}
      {isHovered && (
        <>
          {particleSeeds.map((seed, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-[#FF5533] rounded-full"
              initial={{
                x: seed.initialX,
                y: seed.initialY,
                scale: 0
              }}
              animate={{
                y: [null, seed.animateY],
                x: [null, seed.animateX],
                scale: [0, 1, 0],
                opacity: [0, 1, 0]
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

      {/* Corner shine effect */}
      <motion.div
        className="absolute top-0 right-0 w-20 h-20 pointer-events-none"
        style={{
          background: "linear-gradient(135deg, transparent, rgba(255,255,255,0.4))",
          transform: "translate(50%, -50%)",
          borderRadius: "50%"
        }}
        animate={{
          scale: isHovered ? 1.5 : 0,
          opacity: isHovered ? 1 : 0
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 25
        }}
      />
    </motion.div>
  );
};

const fallbackTestimonials = [
    {
      name: 'Omar Mansouri',
      location: 'Casablanca, Morocco',
      rating: 5,
      text: 'تجربة مذهلة في شفشاون! الحجز كان سهلاً جداً والدليل كان خبيراً. شكراً Tamazirtino على التنظيم الرائع.',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop',
    },
    {
      name: 'Sophie Dupont',
      location: 'Paris, France',
      rating: 5,
      text: 'Une expérience magique dans le désert du Sahara ! L\'organisation était impeccable, du transfert jusqu\'au camp de luxe. Je recommande vivement Tamazirtino.',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop',
    },
    {
      name: 'Elena Rodriguez',
      location: 'Madrid, Spain',
      rating: 5,
      text: 'Tamazirtino made our desert trip unforgettable. Everything from the camel trek to the luxury camp was perfectly organized.',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    },
    {
      name: 'Анна Петрова',
      location: 'Moscow, Russia',
      rating: 5,
      text: 'Невероятное путешествие по Марокко! Tamazirtino организовали всё на высшем уровне — от экскурсий по медине до поездки в горы Атлас. Обязательно вернусь!',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop',
    },
    {
      name: 'Fatima-Zahra',
      location: 'Rabat, Morocco',
      rating: 5,
      text: 'أفضل منصة لحجز الأنشطة السياحية في المغرب. الخدمة سريعة والدعم الفني ممتاز، ساعدونا في تغيير موعد رحلتنا بكل سهولة.',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
    },
    {
      name: 'Hans Zimmermann',
      location: 'München, Germany',
      rating: 5,
      text: 'Fantastische Erfahrung! Die Heißluftballonfahrt über das Atlasgebirge war atemberaubend. Tamazirtino hat alles perfekt organisiert. Sehr empfehlenswert!',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    },
    {
      name: 'Carlos Méndez',
      location: 'Barcelona, Spain',
      rating: 5,
      text: '¡Marruecos es un país increíble y Tamazirtino lo hizo aún mejor! La excursión a Chefchaouen fue espectacular. El guía hablaba español perfectamente.',
      image: 'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=150&h=150&fit=crop',
    },
    {
      name: 'Yassine Alami',
      location: 'Tangier, Morocco',
      rating: 5,
      text: 'لقد استمتعت كثيراً بجولة تذوق الطعام في فاس القديمة. تطبيق Tamazirtino سهل الاستخدام جداً ومفيد للمسافرين المحليين.',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
    },
    {
      name: 'Marie-Claire Lefèvre',
      location: 'Lyon, France',
      rating: 5,
      text: 'Nous avons adoré la visite guidée de Fès et la médina de Marrakech. Le service client est exceptionnel, toujours disponible et très professionnel.',
      image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop',
    },
    {
      name: 'Sarah Jenkins',
      location: 'London, UK',
      rating: 5,
      text: 'Professional and reliable. We booked all our museum entries and a private guide through them. Truly a 5-star experience.',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop',
    },
    {
      name: 'Дмитрий Волков',
      location: 'Saint Petersburg, Russia',
      rating: 5,
      text: 'Потрясающий сервис! Забронировали тур по пустыне Сахара через Tamazirtino — всё было идеально. Верблюды, звёздное небо, уютный лагерь. Спасибо огромное!',
      image: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop',
    },
    {
      name: 'Mohammed Idrisi',
      location: 'Agadir, Morocco',
      rating: 5,
      text: 'شكراً جزيلاً على التنظيم الرائع لرحلة جبال توبقال. كانت مغامرة العمر ولم نكن لنقوم بها بدون دعم فريق Tamazirtino.',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop',
    },
    {
      name: 'Lena Schneider',
      location: 'Hamburg, Germany',
      rating: 5,
      text: 'Wunderschöne Reise durch Marokko! Die Buchung über Tamazirtino war unkompliziert und der Kundenservice hat uns bei jeder Frage sofort geholfen.',
      image: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=150&h=150&fit=crop',
    },
    {
      name: 'Alejandra Ruiz',
      location: 'México City, Mexico',
      rating: 5,
      text: '¡Qué experiencia tan maravillosa! El tour por el desierto fue mágico. Tamazirtino se encargó de todo con mucha profesionalidad. ¡Mil gracias!',
      image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop',
    },
  ];

export function PartnersSection() {
  const { t } = useSettings();
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const fetchTestimonials = async () => {
      try {
        const data = await getTestimonials(true); // only approved
        if (mountedRef.current && data && data.length > 0) {
          const dbTestimonials = data.map((item) => ({
            name: item.name,
            location: item.location ?? '',
            rating: item.rating,
            text: t(item.testimonial_en ?? '', item.testimonial_ar ?? ''),
            image: item.avatar || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop',
          }));
          // Merge DB testimonials with fallback multilingual ones
          const dbNames = new Set(dbTestimonials.map((t) => t.name));
          const extraTestimonials = fallbackTestimonials.filter((t) => !dbNames.has(t.name));
          setTestimonials([...dbTestimonials, ...extraTestimonials]);
        }
      } catch (err) {
        if (mountedRef.current) {
          console.error('Failed to fetch testimonials:', err);
        }
        // fallback data is already set
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };

    fetchTestimonials();

    return () => {
      mountedRef.current = false;
    };
  }, [t]);

  const features = [
    {
      icon: Shield,
      title: t('Secure Booking', 'حجز آمن', 'Réservation sécurisée'),
      description: t('Your transactions are protected with bank-level encryption', 'معاملاتك محمية بتشفير بمستوى البنوك', 'Vos transactions sont protégées par un chiffrement bancaire'),
    },
    {
      icon: Clock,
      title: t('Instant Confirmation', 'تأكيد فوري', 'Confirmation instantanée'),
      description: t('Get your tickets immediately via email and mobile app', 'احصل على تذاكرك فوراً عبر البريد الإلكتروني والتطبيق', 'Recevez vos billets immédiatement par e-mail et application mobile'),
    },
    {
      icon: CreditCard,
      title: t('Best Price Guarantee', 'ضمان أفضل سعر', 'Garantie meilleur prix'),
      description: t('We match or beat competitor prices on all attractions', 'نطابق أو نتفوق على أسعار المنافسين', 'Nous égalons ou battons les prix de la concurrence sur toutes les attractions'),
    },
    {
      icon: Headphones,
      title: t('24/7 Support', 'دعم على مدار الساعة', 'Assistance 24h/24'),
      description: t('Our customer service team is always ready to help you', 'فريق خدمة العملاء لدينا جاهز دائماً لمساعدتك', 'Notre équipe de service client est toujours prête à vous aider'),
    },
    {
      icon: Award,
      title: t('Trusted by Millions', 'موثوق من الملايين', 'Approuvé par des millions'),
      description: t('Over 5 million travelers choose us every year', 'أكثر من 5 ملايين مسافر يختاروننا كل عام', 'Plus de 5 millions de voyageurs nous choisissent chaque année'),
    },
    {
      icon: Star,
      title: t('Exclusive Deals', 'عروض حصرية', 'Offres exclusives'),
      description: t('Access special offers and skip-the-line privileges', 'احصل على عروض خاصة وامتيازات تخطي الطابور', 'Accédez à des offres spéciales et des coupe-files'),
    },
  ];

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white border-y border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Customer Testimonials Section */}
        <section className="mb-20">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="mb-6 flex justify-center"
          >
            <motion.h2 
              className="text-3xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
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
              {t('What Our Travelers Say', 'ماذا يقول مسافرونا', 'Ce que disent nos voyageurs')}
            </motion.h2>
          </motion.div>
          
          <motion.p 
            className="text-center text-gray-600 mb-12 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {t('Join millions of satisfied customers who trust us for their travel experiences', 'انضم إلى ملايين العملاء الراضين الذين يثقون بنا في تجارب سفرهم', 'Rejoignez des millions de clients satisfaits qui nous font confiance pour leurs voyages')}
          </motion.p>

          <div className="relative overflow-hidden py-10 group">
            {/* Gradient Mask for Fade Effect */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-gray-50 to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-gray-50 to-transparent z-10" />

            <motion.div 
              className="flex gap-8 items-stretch"
              animate={{
                x: [0, -3500] // Approximately half of total width (14 cards * ~500px)
              }}
              transition={{
                duration: 80,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{ width: "fit-content" }}
            >
              {[...testimonials, ...testimonials].map((testimonial, index) => (
                <motion.div
                  key={`${testimonial.name}-${index}`}
                  className="w-[450px] flex-shrink-0 bg-white rounded-2xl shadow-lg p-8 relative flex flex-col justify-between"
                  whileHover={{ 
                    scale: 1.02, 
                    y: -5,
                    boxShadow: "0 20px 40px rgba(255,85,51,0.15)"
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  {/* Quote Icon */}
                  <div className="absolute top-6 right-8 opacity-10">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="#FF5533">
                      <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V12C14.017 12.5523 13.5693 13 13.017 13H12.017V4H22.017V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM2.017 21L2.017 18C2.017 16.8954 2.91243 16 4.017 16H7.017C7.56928 16 8.017 15.5523 8.017 15V9C8.017 8.44772 7.56928 8 7.017 8H3.017C2.46472 8 2.017 8.44772 2.017 9V12C2.017 12.5523 1.56928 13 1.017 13H0.017V4H10.017V15C10.017 18.3137 7.33072 21 4.017 21H2.017Z" />
                    </svg>
                  </div>

                  <div className="mb-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(Math.floor(Number(testimonial.rating) || 5))].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#FF5533] text-[#FF5533]" />
                      ))}
                    </div>
                    
                    <p className="text-gray-700 italic leading-relaxed text-lg" dir={testimonial.location.includes('Morocco') ? 'rtl' : 'ltr'}>
                      "{testimonial.text}"
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4 border-t border-gray-100 pt-6">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#FF5533]/20"
                    />
                    <div>
                      <p className="font-bold text-gray-900 leading-none mb-1">
                        {testimonial.name}
                      </p>
                      <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">
                        {testimonial.location}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Why Choose Us Section with Advanced Animations */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="mb-6 flex justify-center"
          >
            <motion.h2 
              className="text-3xl font-light bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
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
              {t('Why Choose Us?', 'لماذا تختارنا؟', 'Pourquoi nous choisir ?')}
            </motion.h2>
          </motion.div>
          
          <motion.p 
            className="text-center text-gray-600 mb-12 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {t("Discover what makes us the world's leading platform for booking attractions", 'اكتشف ما يجعلنا المنصة الرائدة عالمياً لحجز المعالم السياحية', 'Découvrez ce qui fait de nous la plateforme leader mondiale pour réserver des attractions')}
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <WhyChooseUsFeatureCard key={index} feature={feature} index={index} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}