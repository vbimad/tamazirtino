import { Smartphone, Ticket, Zap, ShieldCheck, Sparkles, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSettings } from '../contexts/SettingsContext';
import { toast } from 'sonner';

export function AppDownloadSection() {
  const { t } = useSettings();
  return (
    <section className="relative overflow-hidden bg-white py-12 sm:py-24">
      {/* Dynamic Background Elements - Clean & Light */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#FF5533]/5 blur-[100px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#FF5533]/3 blur-[100px] rounded-full" />
        
        {/* Futuristic Subtle Grid */}
        <div 
          className="absolute inset-0 opacity-[0.05]" 
          style={{ 
            backgroundImage: `linear-gradient(#FF5533 1px, transparent 1px), linear-gradient(90deg, #FF5533 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
        
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
          
          {/* Content Side */}
          <motion.div 
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              key="badge"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF5533]/10 border border-[#FF5533]/20 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4 text-[#FF5533]" />
              <span className="text-[#FF5533] text-xs font-bold tracking-[0.2em] uppercase">{t('The Future of Travel', 'مستقبل السفر', "L'avenir du voyage")}</span>
            </motion.div>
            
            <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-gray-900 mb-6 leading-tight tracking-tight">
              {t('Ready for the', 'جاهز لـ', 'Prêt pour la')} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF5533] via-[#FF8855] to-[#FF5533] bg-[length:200%_auto] animate-gradient">
                {t('Next Adventure?', 'المغامرة القادمة؟', 'prochaine aventure ?')}
              </span>
            </h2>
            
            <p className="text-gray-600 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {t('Experience the world with the most advanced travel app. Instant digital keys, AI-powered guides, and exclusive mobile-only deals across Morocco and the globe.', 'اكتشف العالم مع أحدث تطبيق سفر. مفاتيح رقمية فورية، أدلة بالذكاء الاصطناعي، وعروض حصرية للهاتف في المغرب والعالم.', "Explorez le monde avec l'application de voyage la plus avancée. Clés numériques instantanées, guides IA et offres exclusives mobiles au Maroc et dans le monde.")}
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              <motion.button
                onClick={() => toast.info(t('Coming Soon! The app is under development.', 'قريبًا! التطبيق قيد التطوير.', "Bientôt disponible ! L'application est en cours de développement."))}
                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-[#FF5533] text-white rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_20px_40px_-10px_rgba(255,85,51,0.3)]"
                whileHover={{ y: -5 }}
              >
                <Download className="w-5 h-5" />
                <span>{t('Get It Now', 'حمّله الآن', 'Télécharger maintenant')}</span>
              </motion.button>
              
              <motion.div className="flex items-center gap-4 px-6 py-4 rounded-2xl border border-gray-200 bg-white shadow-sm backdrop-blur-md">
                <div className="flex -space-x-3">
                  {[101, 102, 103].map((i) => (
                    <div key={`user-avatar-${i}`} className="w-8 h-8 rounded-full border-2 border-white bg-gray-100" />
                  ))}
                </div>
                <div className="text-sm">
                  <span className="text-gray-900 block font-bold">{t('1.2M+ Travelers', '+1.2 مليون مسافر', '1,2M+ voyageurs')}</span>
                  <span className="text-gray-500 text-xs">{t('Rated 4.9/5 Stars', 'تقييم 4.9/5 نجوم', 'Noté 4.9/5 étoiles')}</span>
                </div>
              </motion.div>
            </div>

            {/* Platform Badges */}
            <div className="mt-12 flex justify-center lg:justify-start gap-8">
              <div className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-all cursor-pointer group">
                <Smartphone className="w-5 h-5 text-gray-900 group-hover:text-[#FF5533]" />
                <span className="text-gray-900 text-sm font-bold">{t('iOS Store', 'متجر iOS', 'App Store')}</span>
              </div>
              <div className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-all cursor-pointer group">
                <Zap className="w-5 h-5 text-gray-900 group-hover:text-[#FF5533]" />
                <span className="text-gray-900 text-sm font-bold">{t('Google Play', 'جوجل بلاي', 'Google Play')}</span>
              </div>
            </div>
          </motion.div>

          {/* Sci-Fi Visual Side - Light Theme */}
          <div className="flex-1 relative perspective-1000">
            <motion.div
              key="phone-container"
              className="relative z-10 mx-auto w-full max-w-[320px]"
              initial={{ opacity: 0, rotateY: 30, rotateX: 10, y: 50 }}
              whileInView={{ opacity: 1, rotateY: -15, rotateX: 10, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Phone Frame - High-End White/Silver Finish */}
              <div className="relative aspect-[9/19] rounded-[3rem] border-8 border-gray-100 bg-white shadow-2xl overflow-hidden ring-1 ring-gray-200">
                {/* Internal App UI Mockup */}
                <div className="absolute inset-0 p-4 pt-12 flex flex-col gap-4 bg-gray-50/50">
                  <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-4" />
                  <div className="h-40 rounded-3xl bg-white shadow-sm flex items-center justify-center p-4">
                     <div className="w-full h-full bg-[#FF5533]/5 rounded-2xl border border-dashed border-[#FF5533]/20 flex items-center justify-center">
                        <Smartphone className="w-12 h-12 text-[#FF5533]" />
                     </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 rounded-full bg-gray-200 w-2/3" />
                    <div className="h-3 rounded-full bg-gray-100 w-full" />
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-3">
                    <div className="h-12 rounded-xl bg-[#FF5533]/10" />
                    <div className="h-12 rounded-xl bg-gray-100" />
                  </div>
                </div>
                
              </div>

              {/* Floating Holographic Cards - White Glassmorphism - Hidden on mobile */}
              <AnimatePresence>
                {/* Ticket Card */}
                <motion.div
                  key="ticket-card"
                  className="hidden sm:block absolute top-10 -right-20 w-48 p-5 rounded-2xl bg-white/80 backdrop-blur-xl border border-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] z-30"
                  animate={{ 
                    y: [0, -20, 0],
                    rotateZ: [0, 5, 0]
                  }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-1.5 bg-[#FF5533] rounded-lg">
                      <Ticket className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[10px] font-extrabold text-[#FF5533] uppercase tracking-widest">{t('Digital Tour Pass', 'تذكرة جولة رقمية', 'Pass numérique')}</span>
                  </div>
                  <div className="text-xl font-black text-gray-900 mb-1">CMN ➔ AGA</div>
                  <div className="text-[10px] text-gray-500 font-medium">{t('Valid until Dec 2050', 'صالح حتى ديسمبر 2050', 'Valable jusqu\'au déc. 2050')}</div>
                </motion.div>

                {/* Secure Card */}
                <motion.div
                  key="secure-card"
                  className="hidden sm:block absolute bottom-20 -left-20 w-44 p-5 rounded-2xl bg-[#FF5533] text-white shadow-[0_20px_40px_rgba(255,85,51,0.2)] z-30"
                  animate={{ 
                    y: [0, 20, 0],
                    rotateZ: [0, -3, 0]
                  }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-[10px] font-bold">{t('Secure ID Verified', 'تم التحقق من الهوية', 'Identité vérifiée')}</span>
                  </div>
                  <div className="h-1 w-full bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-3/4 rounded-full" />
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Static decorative rings */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160%] h-[160%] -z-10 pointer-events-none">
                <div className="absolute inset-0 border border-[#FF5533]/10 rounded-full" style={{ borderStyle: 'dashed' }} />
                <div className="absolute inset-[10%] border border-[#FF5533]/5 rounded-full" />
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}