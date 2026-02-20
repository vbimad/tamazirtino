import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import {
  Heart,
  Shield,
  Leaf,
  Landmark,
  Users,
  MapPin,
  Calendar,
  ThumbsUp,
  ArrowRight,
  Home,
  ChevronRight,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';
import { fadeInUp } from '../lib/animations';

// ---------------------------------------------------------------------------
// Animated Counter
// ---------------------------------------------------------------------------
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = Math.ceil(target / (duration / 16));
    const interval = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function AboutPage() {
  const { t, dir, settings } = useSettings();

  const stats = [
    {
      icon: Users,
      value: 500,
      suffix: '+',
      label: t('Happy Travelers', 'مسافر سعيد', 'Voyageurs satisfaits'),
      color: 'text-blue-600 bg-blue-50',
    },
    {
      icon: MapPin,
      value: 50,
      suffix: '+',
      label: t('Tours Offered', 'جولة متاحة', 'Circuits proposés'),
      color: 'text-[#FF5533] bg-orange-50',
    },
    {
      icon: Calendar,
      value: 10,
      suffix: '+',
      label: t('Years Experience', 'سنوات خبرة', 'Années d\'expérience'),
      color: 'text-green-600 bg-green-50',
    },
    {
      icon: ThumbsUp,
      value: 100,
      suffix: '%',
      label: t('Satisfaction', 'رضا العملاء', 'Satisfaction'),
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  const values = [
    {
      icon: Heart,
      title: t('Authenticity', 'الأصالة', 'Authenticité'),
      description: t(
        'We showcase the real Morocco — its people, traditions, and hidden gems far from tourist traps.',
        'نعرض المغرب الحقيقي — شعبه وتقاليده وجواهره المخفية بعيدًا عن الفخاخ السياحية.',
        'Nous montrons le vrai Maroc — son peuple, ses traditions et ses trésors cachés loin des pièges à touristes.'
      ),
      color: 'bg-red-50 text-red-600',
    },
    {
      icon: Shield,
      title: t('Safety', 'السلامة', 'Sécurité'),
      description: t(
        'Your safety is our top priority. Every tour is led by certified local guides with first-aid training.',
        'سلامتك هي أولويتنا القصوى. كل جولة يقودها مرشدون محليون معتمدون مدربون على الإسعافات الأولية.',
        'Votre sécurité est notre priorité absolue. Chaque circuit est dirigé par des guides locaux certifiés et formés aux premiers secours.'
      ),
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Leaf,
      title: t('Sustainability', 'الاستدامة', 'Durabilité'),
      description: t(
        'We are committed to eco-friendly tourism that preserves Morocco\'s natural beauty for future generations.',
        'نحن ملتزمون بالسياحة الصديقة للبيئة التي تحافظ على جمال المغرب الطبيعي للأجيال القادمة.',
        'Nous nous engageons pour un tourisme écologique qui préserve la beauté naturelle du Maroc pour les générations futures.'
      ),
      color: 'bg-green-50 text-green-600',
    },
    {
      icon: Landmark,
      title: t('Local Culture', 'الثقافة المحلية', 'Culture locale'),
      description: t(
        'Immerse yourself in Amazigh and Moroccan culture through food, music, and meaningful encounters.',
        'انغمس في الثقافة الأمازيغية والمغربية من خلال الطعام والموسيقى واللقاءات ذات المعنى.',
        'Plongez dans la culture amazighe et marocaine à travers la gastronomie, la musique et des rencontres authentiques.'
      ),
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  const team = [
    {
      name: 'Mohammed Ait Baha',
      role: t('Founder & CEO', 'المؤسس والرئيس التنفيذي', 'Fondateur & PDG'),
      bio: t(
        'Born in the Atlas Mountains, Mohammed founded Tamazirtino to share his homeland\'s beauty with the world.',
        'ولد في جبال الأطلس، أسس محمد تمازيرتينو لمشاركة جمال وطنه مع العالم.',
        'Né dans les montagnes de l\'Atlas, Mohammed a fondé Tamazirtino pour partager la beauté de sa terre natale avec le monde.'
      ),
      initials: 'MA',
      color: 'bg-[#FF5533] text-white',
    },
    {
      name: 'Fatima Zahra',
      role: t('Tour Manager', 'مديرة الجولات', 'Responsable des circuits'),
      bio: t(
        'With 8+ years in the tourism industry, Fatima ensures every tour is seamlessly organized.',
        'بخبرة تتجاوز 8 سنوات في صناعة السياحة، تضمن فاطمة تنظيم كل جولة بسلاسة.',
        'Avec plus de 8 ans dans l\'industrie du tourisme, Fatima veille à ce que chaque circuit soit parfaitement organisé.'
      ),
      initials: 'FZ',
      color: 'bg-blue-600 text-white',
    },
    {
      name: 'Hassan El Idrissi',
      role: t('Lead Guide', 'المرشد الرئيسي', 'Guide principal'),
      bio: t(
        'Hassan\'s deep knowledge of the Sahara and Moroccan history makes every tour unforgettable.',
        'معرفة حسن العميقة بالصحراء والتاريخ المغربي تجعل كل جولة لا تُنسى.',
        'La connaissance approfondie d\'Hassan du Sahara et de l\'histoire marocaine rend chaque circuit inoubliable.'
      ),
      initials: 'HE',
      color: 'bg-green-600 text-white',
    },
    {
      name: 'Amina Benali',
      role: t('Customer Relations', 'علاقات العملاء', 'Relations clients'),
      bio: t(
        'Amina\'s warm hospitality and multilingual skills ensure every traveler feels at home.',
        'ضيافة أمينة الدافئة ومهاراتها متعددة اللغات تضمن شعور كل مسافر وكأنه في بيته.',
        'L\'hospitalité chaleureuse d\'Amina et ses compétences multilingues garantissent que chaque voyageur se sente chez lui.'
      ),
      initials: 'AB',
      color: 'bg-purple-600 text-white',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col" dir={dir}>
      <SEO title="About | Tamazirtino" description="Learn about Tamazirtino, your trusted partner for exploring Morocco's tours, destinations, and culture." />
      <main className="flex-1 w-full">
        {/* ═══════════ Professional Hero Header ═══════════ */}
        <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
          {/* Decorative background */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
            <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          </div>

          {/* Floating icons */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <motion.div className="absolute top-8 end-[12%] text-white/10" animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
              <Heart className="w-16 h-16 sm:w-20 sm:h-20" />
            </motion.div>
            <motion.div className="absolute bottom-12 start-[8%] text-white/10" animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
              <Shield className="w-14 h-14 sm:w-16 sm:h-16" />
            </motion.div>
            <motion.div className="absolute top-14 start-[20%] text-white/[0.07]" animate={{ y: [0, -8, 0], x: [0, 6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}>
              <Landmark className="w-10 h-10 sm:w-14 sm:h-14" />
            </motion.div>
          </div>

          {/* Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
            {/* Breadcrumb */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-1.5 text-sm text-white/60 mb-6">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                <Home className="w-3.5 h-3.5" />
                {t('Home', 'الرئيسية', 'Accueil')}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white font-medium">{t('About', 'من نحن', 'À propos')}</span>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
                {t(`About ${(settings.site_name as string) || 'Tamazirtino'}`, `عن ${(settings.site_name as string) || 'تمازيرتينو'}`, `À propos de ${(settings.site_name as string) || 'Tamazirtino'}`)}
              </h1>
              <p className="text-white/70 text-sm sm:text-base max-w-lg">
                {t(
                  'Your gateway to authentic Moroccan experiences — from the Sahara to the Atlas Mountains.',
                  'بوابتك لتجارب مغربية أصيلة — من الصحراء إلى جبال الأطلس.',
                  'Votre porte d\'entrée vers des expériences marocaines authentiques — du Sahara aux montagnes de l\'Atlas.'
                )}
              </p>
            </motion.div>
          </div>

          {/* Bottom wave */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
              <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
            </svg>
          </div>
        </div>

        {/* Our Story */}
        <section className="py-20 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {t('Our Story', 'قصتنا', 'Notre histoire')}
              </h2>
              <div className="w-16 h-1 bg-[#FF5533] rounded-full mx-auto" />
            </motion.div>
            <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                {t(
                  'Founded over a decade ago in the heart of Marrakech, Tamazirtino was born from a deep love for Morocco and a desire to share its magic with the world. What started as a small family-run desert tour company has grown into one of Morocco\'s most trusted tourism experiences, offering everything from Sahara desert camps under the stars to guided treks through the Atlas Mountains.',
                  'تأسست تمازيرتينو قبل أكثر من عقد في قلب مراكش، من حب عميق للمغرب ورغبة في مشاركة سحره مع العالم. ما بدأ كشركة عائلية صغيرة لجولات الصحراء نما ليصبح واحدة من أكثر التجارب السياحية الموثوقة في المغرب، حيث نقدم كل شيء من معسكرات الصحراء تحت النجوم إلى الرحلات المصحوبة بمرشدين عبر جبال الأطلس.',
                  'Fondé il y a plus d\'une décennie au cœur de Marrakech, Tamazirtino est né d\'un amour profond pour le Maroc et du désir de partager sa magie avec le monde. Ce qui a commencé comme une petite entreprise familiale de circuits dans le désert est devenu l\'une des expériences touristiques les plus fiables du Maroc, offrant tout, des camps dans le désert du Sahara sous les étoiles aux randonnées guidées dans les montagnes de l\'Atlas.'
                )}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                {t(
                  'Our team of local experts, many of whom grew up in the very regions we explore, bring unmatched knowledge and passion to every journey. We believe in sustainable tourism that benefits local communities and preserves the natural and cultural heritage of Morocco. With years of experience and hundreds of happy travelers, we continue to craft authentic, life-changing experiences for every visitor who trusts us with their Moroccan adventure.',
                  'فريقنا من الخبراء المحليين، الذين نشأ كثير منهم في المناطق ذاتها التي نستكشفها، يجلبون معرفة وشغفًا لا مثيل لهما في كل رحلة. نؤمن بالسياحة المستدامة التي تفيد المجتمعات المحلية وتحافظ على التراث الطبيعي والثقافي للمغرب. مع سنوات من الخبرة ومئات المسافرين السعداء، نستمر في صياغة تجارب أصيلة تغير الحياة لكل زائر يأتمننا على مغامرته المغربية.',
                  'Notre équipe d\'experts locaux, dont beaucoup ont grandi dans les régions mêmes que nous explorons, apporte des connaissances et une passion inégalées à chaque voyage. Nous croyons en un tourisme durable qui profite aux communautés locales et préserve le patrimoine naturel et culturel du Maroc. Avec des années d\'expérience et des centaines de voyageurs satisfaits, nous continuons à créer des expériences authentiques et inoubliables pour chaque visiteur qui nous confie son aventure marocaine.'
                )}
              </motion.p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-gray-50 py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  custom={i}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className={`w-14 h-14 rounded-2xl ${stat.color} flex items-center justify-center mx-auto mb-4`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-1">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-gray-500 text-sm">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="text-center mb-14"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {t('Our Values', 'قيمنا', 'Nos valeurs')}
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                {t('The principles that guide everything we do.', 'المبادئ التي توجه كل ما نقوم به.', 'Les principes qui guident tout ce que nous faisons.')}
              </p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((val, i) => (
                <motion.div
                  key={val.title}
                  custom={i}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                >
                  <div className={`w-12 h-12 rounded-xl ${val.color} flex items-center justify-center mb-4`}>
                    <val.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{val.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{val.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="bg-gray-50 py-20 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="text-center mb-14"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {t('Meet Our Team', 'تعرف على فريقنا', 'Rencontrez notre équipe')}
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                {t('Passionate locals dedicated to making your trip extraordinary.', 'محليون شغوفون مكرسون لجعل رحلتك استثنائية.', 'Des passionnés locaux dédiés à rendre votre voyage extraordinaire.')}
              </p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {team.map((member, i) => (
                <motion.div
                  key={member.name}
                  custom={i}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                >
                  <div className={`w-20 h-20 rounded-full ${member.color} flex items-center justify-center mx-auto mb-4 text-2xl font-bold`}>
                    {member.initials}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-0.5">{member.name}</h3>
                  <p className="text-[#FF5533] text-sm font-medium mb-3">{member.role}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{member.bio}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-[#FF5533] to-[#FF8866] rounded-3xl p-10 md:p-16 text-white relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3" />
              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  {t('Ready for an Adventure?', 'مستعد للمغامرة؟', 'Prêt pour l\'aventure ?')}
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-lg mx-auto">
                  {t(
                    'Let us help you create unforgettable memories in the heart of Morocco.',
                    'دعنا نساعدك في إنشاء ذكريات لا تُنسى في قلب المغرب.',
                    'Laissez-nous vous aider à créer des souvenirs inoubliables au cœur du Maroc.'
                  )}
                </p>
                <Link to="/">
                  <motion.span
                    className="inline-flex items-center gap-2 bg-white text-[#FF5533] font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {t('Browse Tours', 'تصفح الجولات', 'Parcourir les circuits')}
                    <ArrowRight className="w-5 h-5" />
                  </motion.span>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
