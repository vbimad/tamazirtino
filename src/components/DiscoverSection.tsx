import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { Link } from 'react-router-dom';
import { getDiscoverItems } from '../lib/supabase';
import { useSettings } from '../contexts/SettingsContext';
import type { DiscoverSectionType } from '../lib/types';

const MotionLink = motion.create(Link);

// Section configuration
interface SectionConfig {
  key: DiscoverSectionType;
  titleEn: string;
  titleAr: string;
}

const SECTIONS: SectionConfig[] = [
  { key: 'things_agadir', titleEn: 'Top things to do in Agadir', titleAr: 'أفضل الأنشطة في أكادير' },
  { key: 'top_destinations', titleEn: 'Top destinations', titleAr: 'أفضل الوجهات' },
  { key: 'top_categories', titleEn: 'Top categories', titleAr: 'أفضل الفئات' },
  { key: 'attractions_agadir', titleEn: 'Top attractions in Agadir', titleAr: 'أفضل المعالم في أكادير' },
  { key: 'experiences_beach', titleEn: 'Experiences in Agadir Beach', titleAr: 'تجارب في شاطئ أكادير' },
  { key: 'tours_morocco', titleEn: 'Tours in Morocco', titleAr: 'جولات في المغرب' },
  { key: 'things_morocco', titleEn: 'Things to do in Morocco', titleAr: 'أنشطة للقيام بها في المغرب' },
];

// Fallback data for each section when database is empty
const fallbackData: Record<DiscoverSectionType, { label: string; labelAr: string }[]> = {
  things_agadir: [
    { label: 'Agadir Beach', labelAr: 'شاطئ أكادير' },
    { label: 'Souk El Had', labelAr: 'سوق الأحد' },
    { label: 'Kasbah Agadir Oufella', labelAr: 'قصبة أكادير أوفلا' },
    { label: 'Marina Agadir', labelAr: 'مارينا أكادير' },
    { label: 'Valley of the Birds', labelAr: 'وادي الطيور' },
  ],
  top_destinations: [
    { label: 'Marrakech', labelAr: 'مراكش' },
    { label: 'Casablanca', labelAr: 'الدار البيضاء' },
    { label: 'Fez', labelAr: 'فاس' },
    { label: 'Chefchaouen', labelAr: 'شفشاون' },
    { label: 'Essaouira', labelAr: 'الصويرة' },
  ],
  top_categories: [
    { label: 'Desert Tours', labelAr: 'جولات الصحراء' },
    { label: 'Cultural Experiences', labelAr: 'تجارب ثقافية' },
    { label: 'Beach Activities', labelAr: 'أنشطة الشاطئ' },
    { label: 'Adventure Tours', labelAr: 'جولات المغامرات' },
    { label: 'Food Tours', labelAr: 'جولات الطعام' },
  ],
  attractions_agadir: [
    { label: 'Paradise Valley', labelAr: 'وادي الجنة' },
    { label: 'Agadir Crocoparc', labelAr: 'كروكوبارك أكادير' },
    { label: 'Agadir Cable Car', labelAr: 'تلفريك أكادير' },
    { label: 'Souk El Had, Agadir', labelAr: 'سوق الأحد، أكادير' },
    { label: 'Agadir Medina', labelAr: 'مدينة أكادير القديمة' },
    { label: 'Agadir Dolphin World', labelAr: 'عالم الدلافين أكادير' },
    { label: 'Agadir Al-Massira Airport', labelAr: 'مطار المسيرة أكادير' },
    { label: 'Agadir Oufella', labelAr: 'أكادير أوفلا' },
    { label: 'Marina Agadir', labelAr: 'مارينا أكادير' },
    { label: 'Argan Oil Factory', labelAr: 'مصنع زيت الأركان' },
    { label: 'Kasbah of Agadir', labelAr: 'قصبة أكادير' },
    { label: 'Itrane Spa', labelAr: 'سبا إتران' },
    { label: 'Museum of Amazigh Culture', labelAr: 'متحف الثقافة الأمازيغية' },
    { label: 'Mohamed V Mosque', labelAr: 'مسجد محمد الخامس' },
    { label: 'Jardin d\'Olhao', labelAr: 'حديقة أولهاو' },
    { label: 'BO Massage', labelAr: 'بي أو مساج' },
    { label: 'Agadir Berber Night', labelAr: 'ليلة أمازيغية أكادير' },
    { label: 'Banana Beach Agadir', labelAr: 'شاطئ بنانا أكادير' },
  ],
  experiences_beach: [
    { label: 'Surfing Lessons', labelAr: 'دروس ركوب الأمواج' },
    { label: 'Jet Ski Rental', labelAr: 'تأجير جيت سكي' },
    { label: 'Parasailing', labelAr: 'الطيران المظلي' },
    { label: 'Beach Camel Rides', labelAr: 'ركوب الجمال على الشاطئ' },
    { label: 'Boat Tours', labelAr: 'جولات بالقارب' },
  ],
  tours_morocco: [
    { label: 'Marrakesh Tours', labelAr: 'جولات مراكش' },
    { label: 'Agadir Tours', labelAr: 'جولات أكادير' },
    { label: 'Casablanca Tours', labelAr: 'جولات الدار البيضاء' },
    { label: 'Tangier Tours', labelAr: 'جولات طنجة' },
    { label: 'Fes Tours', labelAr: 'جولات فاس' },
    { label: 'Essaouira Tours', labelAr: 'جولات الصويرة' },
    { label: 'Chefchaouen Tours', labelAr: 'جولات شفشاون' },
    { label: 'Merzouga Tours', labelAr: 'جولات مرزوكة' },
    { label: 'Rabat Tours', labelAr: 'جولات الرباط' },
    { label: 'Taghazout Tours', labelAr: 'جولات تاغازوت' },
    { label: 'Ouarzazate Tours', labelAr: 'جولات ورزازات' },
    { label: 'Ait Benhaddou Tours', labelAr: 'جولات آيت بن حدو' },
    { label: 'Asilah Tours', labelAr: 'جولات أصيلة' },
    { label: 'Aroumd Tours', labelAr: 'جولات أروند' },
    { label: 'Imlil Tours', labelAr: 'جولات إمليل' },
    { label: 'Meknes Tours', labelAr: 'جولات مكناس' },
    { label: 'Tamraght Tours', labelAr: 'جولات تامراغت' },
    { label: 'Taroudant Tours', labelAr: 'جولات تارودانت' },
    { label: 'Zagora Tours', labelAr: 'جولات زاكورة' },
    { label: 'El Jadida Tours', labelAr: 'جولات الجديدة' },
  ],
  things_morocco: [
    { label: 'Things to do in Marrakesh', labelAr: 'أنشطة في مراكش' },
    { label: 'Things to do in Agadir', labelAr: 'أنشطة في أكادير' },
    { label: 'Things to do in Casablanca', labelAr: 'أنشطة في الدار البيضاء' },
    { label: 'Things to do in Tangier', labelAr: 'أنشطة في طنجة' },
    { label: 'Things to do in Fes', labelAr: 'أنشطة في فاس' },
    { label: 'Things to do in Essaouira', labelAr: 'أنشطة في الصويرة' },
    { label: 'Things to do in Chefchaouen', labelAr: 'أنشطة في شفشاون' },
    { label: 'Things to do in Merzouga', labelAr: 'أنشطة في مرزوكة' },
    { label: 'Things to do in Rabat', labelAr: 'أنشطة في الرباط' },
    { label: 'Things to do in Taghazout', labelAr: 'أنشطة في تاغازوت' },
    { label: 'Things to do in Ouarzazate', labelAr: 'أنشطة في ورزازات' },
    { label: 'Things to do in Ait Benhaddou', labelAr: 'أنشطة في آيت بن حدو' },
    { label: 'Things to do in Dakhla', labelAr: 'أنشطة في الداخلة' },
    { label: 'Things to do in Asilah', labelAr: 'أنشطة في أصيلة' },
    { label: 'Things to do in Aroumd', labelAr: 'أنشطة في أروند' },
    { label: 'Things to do in Imlil', labelAr: 'أنشطة في إمليل' },
    { label: 'Things to do in Meknes', labelAr: 'أنشطة في مكناس' },
    { label: 'Things to do in Tamraght', labelAr: 'أنشطة في تامراغت' },
    { label: 'Things to do in Taroudant', labelAr: 'أنشطة في تارودانت' },
    { label: 'Things to do in Ourika Village', labelAr: 'أنشطة في قرية أوريكا' },
  ],
};

export function DiscoverSection() {
  const { t } = useSettings();
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [sectionData, setSectionData] = useState<Record<DiscoverSectionType, { label: string; slug?: string }[]>>(() => {
    // Initialize with fallback data
    const initial = {} as Record<DiscoverSectionType, { label: string; slug?: string }[]>;
    for (const section of SECTIONS) {
      initial[section.key] = fallbackData[section.key].map((item) => ({
        label: t(item.label, item.labelAr),
      }));
    }
    return initial;
  });
  const [, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        // Fetch all discover items
        const allItems = await getDiscoverItems({ active: true });

        if (!cancelled && allItems && allItems.length > 0) {
          // Group items by section_type
          const grouped = {} as Record<DiscoverSectionType, { label: string; slug?: string }[]>;

          for (const section of SECTIONS) {
            const sectionItems = allItems.filter((item) => item.section_type === section.key);
            if (sectionItems.length > 0) {
              grouped[section.key] = sectionItems.map((item) => ({
                label: t(item.title_en, item.title_ar),
                slug: item.link || undefined,
              }));
            } else {
              // Use fallback for this section
              grouped[section.key] = fallbackData[section.key].map((item) => ({
                label: t(item.label, item.labelAr),
              }));
            }
          }
          setSectionData(grouped);
        }
      } catch {
        // silently fail - keep fallback data
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [t]);

  const activeSection = SECTIONS[activeTabIndex];

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Animated Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
          className="mb-8"
        >
          <motion.h2
            className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-[#FF5533] to-gray-900 bg-clip-text text-transparent relative inline-block"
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
            {t("Discover Tamazirtino's most popular places to visit", 'اكتشف أشهر الأماكن للزيارة مع تامازيرت', 'Découvrez les lieux les plus populaires à visiter avec Tamazirtino')}
          </motion.h2>
        </motion.div>

        {/* Tabs with 3D Effect - Scrollable on mobile */}
        <div className="relative mb-8 border-b border-gray-200">
          <div className="flex gap-4 md:gap-8 overflow-x-auto pb-1 [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Animated background indicator */}
            <motion.div
              className="absolute bottom-0 h-0.5 bg-gradient-to-r from-[#FF5533] via-[#FF6B4A] to-[#FF5533]"
              layoutId="activeTab"
              style={{ backgroundSize: "200% 100%" }}
              animate={{
                backgroundPosition: ["0% 0%", "200% 0%"]
              }}
              transition={{
                backgroundPosition: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear"
                }
              }}
            />

            {SECTIONS.map((section, index) => {
              const TabButton = () => {
                const [isHovered, setIsHovered] = useState(false);
                const mouseX = useMotionValue(0);
                const mouseY = useMotionValue(0);

                const rotateX = useTransform(mouseY, [-0.5, 0.5], [5, -5]);
                const rotateY = useTransform(mouseX, [-0.5, 0.5], [-5, 5]);

                const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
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

                const isActive = activeTabIndex === index;

                return (
                  <motion.button
                    onClick={() => setActiveTabIndex(index)}
                    onMouseMove={handleMouseMove}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={handleMouseLeave}
                    className={`pb-3 px-2 text-sm font-medium relative whitespace-nowrap flex-shrink-0 ${
                      isActive
                        ? 'text-[#FF5533]'
                        : 'text-gray-500'
                    }`}
                    style={{
                      perspective: 1000,
                      rotateX,
                      rotateY,
                      transformStyle: "preserve-3d"
                    }}
                    whileHover={{
                      scale: 1.05,
                      y: -2,
                      transition: { type: "spring", stiffness: 400, damping: 25 }
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.span
                      animate={{
                        color: isActive
                          ? "#FF5533"
                          : isHovered
                            ? "#374151"
                            : "#6B7280"
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      {t(section.titleEn, section.titleAr)}
                    </motion.span>

                    {/* Active indicator with liquid morphing */}
                    {isActive && (
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#FF5533] via-[#FF6B4A] to-[#FF5533]"
                        layoutId="tabIndicator"
                        style={{ backgroundSize: "200% 100%" }}
                        animate={{
                          backgroundPosition: ["0% 0%", "200% 0%"]
                        }}
                        transition={{
                          layout: { type: "spring", stiffness: 300, damping: 30 },
                          backgroundPosition: {
                            duration: 2,
                            repeat: Infinity,
                            ease: "linear"
                          }
                        }}
                      />
                    )}

                    {/* Glow effect on hover */}
                    {isHovered && (
                      <motion.div
                        className="absolute inset-0 rounded-lg"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.1 }}
                        exit={{ opacity: 0 }}
                        style={{
                          background: "radial-gradient(circle, rgba(255,85,51,0.3), transparent)"
                        }}
                      />
                    )}

                    {/* Sparkle particles on active tab */}
                    {isActive && (
                      <>
                        {[...Array(3)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-[#FF5533] rounded-full"
                            initial={{
                              x: Math.random() * 60 - 30,
                              y: 0,
                              scale: 0
                            }}
                            animate={{
                              y: [-20, -40],
                              scale: [0, 1, 0],
                              opacity: [0, 1, 0]
                            }}
                            transition={{
                              duration: 1.5,
                              delay: i * 0.2,
                              repeat: Infinity,
                              ease: "easeOut"
                            }}
                          />
                        ))}
                      </>
                    )}
                  </motion.button>
                );
              };

              return <TabButton key={section.key} />;
            })}
          </div>
        </div>

        {/* Pills with Advanced Animations */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection.key}
            className="flex flex-wrap gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {(sectionData[activeSection.key] || []).map((item: { label: string; slug?: string }, index: number) => {
              const PillButton = () => {
                const [isHovered, setIsHovered] = useState(false);
                const mouseX = useMotionValue(0);
                const mouseY = useMotionValue(0);

                const rotateX = useTransform(mouseY, [-0.5, 0.5], [3, -3]);
                const rotateY = useTransform(mouseX, [-0.5, 0.5], [-3, 3]);

                const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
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

                const Wrapper = item.slug ? MotionLink : motion.a;
                const wrapperProps = item.slug ? { to: item.slug } : { href: '#' };

                return (
                  <Wrapper
                    {...(wrapperProps as unknown as Record<string, string>)}
                    onMouseMove={handleMouseMove}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={handleMouseLeave}
                    className="relative px-4 py-2 bg-white border border-gray-300 rounded-full text-sm overflow-hidden group"
                    style={{
                      perspective: 1000,
                      rotateX,
                      rotateY,
                      transformStyle: "preserve-3d"
                    }}
                    initial={{
                      opacity: 0,
                      y: 20,
                      scale: 0.8,
                      rotateX: -15
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      rotateX: 0
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.8,
                      transition: { duration: 0.2 }
                    }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.03,
                      type: "spring",
                      stiffness: 200,
                      damping: 20
                    }}
                    whileHover={{
                      scale: 1.08,
                      z: 20,
                      transition: {
                        type: "spring",
                        stiffness: 400,
                        damping: 20
                      }
                    }}
                    whileTap={{
                      scale: 0.95,
                      transition: { duration: 0.1 }
                    }}
                  >
                    {/* Animated gradient background */}
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: "linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF5533 100%)",
                        backgroundSize: "200% 200%"
                      }}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{
                        opacity: isHovered ? 1 : 0,
                        scale: isHovered ? 1 : 0.5,
                        backgroundPosition: isHovered ? ["0% 0%", "100% 100%"] : "0% 0%"
                      }}
                      transition={{
                        opacity: { duration: 0.3 },
                        scale: { type: "spring", stiffness: 300, damping: 25 },
                        backgroundPosition: { duration: 1.5, repeat: Infinity, ease: "linear" }
                      }}
                    />

                    {/* Border with shimmer effect */}
                    <motion.div
                      className="absolute inset-0 rounded-full border"
                      style={{
                        borderColor: isHovered ? "#FF5533" : "#D1D5DB"
                      }}
                      animate={{
                        boxShadow: isHovered
                          ? [
                              "0 0 0px rgba(255,85,51,0)",
                              "0 0 10px rgba(255,85,51,0.5)",
                              "0 0 0px rgba(255,85,51,0)"
                            ]
                          : "0 0 0px rgba(255,85,51,0)"
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: isHovered ? Infinity : 0
                      }}
                    />

                    {/* Shine effect */}
                    <motion.div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)",
                        transform: "translateX(-100%)"
                      }}
                      animate={{
                        transform: isHovered ? "translateX(100%)" : "translateX(-100%)"
                      }}
                      transition={{
                        duration: 0.6,
                        ease: "easeInOut"
                      }}
                    />

                    {/* Text */}
                    <motion.span
                      className="relative z-10 font-medium"
                      animate={{
                        color: isHovered ? "#FFFFFF" : "#374151"
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      {item.label}
                    </motion.span>

                    {/* Floating particles on hover */}
                    {isHovered && (
                      <>
                        {[...Array(4)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-white rounded-full"
                            initial={{
                              x: Math.random() * 60 - 30,
                              y: Math.random() * 30 - 15,
                              scale: 0
                            }}
                            animate={{
                              x: [null, (Math.random() - 0.5) * 40],
                              y: [null, -20 - Math.random() * 20],
                              scale: [0, 1, 0],
                              opacity: [0, 1, 0]
                            }}
                            transition={{
                              duration: 1 + Math.random() * 0.5,
                              delay: Math.random() * 0.3,
                              repeat: Infinity,
                              ease: "easeOut"
                            }}
                          />
                        ))}
                      </>
                    )}
                  </Wrapper>
                );
              };

              return <PillButton key={`${activeSection.key}-${item.label}-${index}`} />;
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}