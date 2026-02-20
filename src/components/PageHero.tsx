import { Link } from 'react-router-dom';
import { motion, type TargetAndTransition, type Transition } from 'motion/react';
import { Home, ChevronRight } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface Breadcrumb {
  label: string;
  to?: string;
}

interface FloatingIcon {
  icon: React.ReactNode;
  className: string;
  animate: TargetAndTransition;
  transition: Transition;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumbs: Breadcrumb[];
  /** Optional right-side badge content (e.g. count + icon) */
  rightContent?: React.ReactNode;
  /** Optional floating decorative icons (max 2 rendered for performance) */
  floatingIcons?: FloatingIcon[];
  /** Wave fill color, defaults to "#F9FAFB" (gray-50) */
  waveFill?: string;
  /** Extra content rendered after the title block */
  children?: React.ReactNode;
}

export default function PageHero({
  title,
  subtitle,
  breadcrumbs,
  rightContent,
  floatingIcons,
  waveFill = '#F9FAFB',
  children,
}: PageHeroProps) {
  const { t } = useSettings();

  // Limit floating icons to 2 for performance
  const icons = floatingIcons?.slice(0, 2) ?? [];

  return (
    <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      {/* Floating icons (max 2 for performance) */}
      {icons.length > 0 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {icons.map((fi, i) => (
            <motion.div
              key={i}
              className={fi.className}
              animate={fi.animate}
              transition={fi.transition}
            >
              {fi.icon}
            </motion.div>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-1.5 text-sm text-white/60 mb-6"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            {t('Home', 'الرئيسية', 'Accueil')}
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <ChevronRight className="w-3 h-3" />
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-white transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-white font-medium">{crumb.label}</span>
              )}
            </span>
          ))}
        </motion.div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
              {title}
            </h1>
            {subtitle && (
              <p className="text-white/70 text-sm sm:text-base max-w-lg">
                {subtitle}
              </p>
            )}
          </motion.div>

          {rightContent && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="flex items-center gap-3"
            >
              {rightContent}
            </motion.div>
          )}
        </div>

        {children}
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
          <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill={waveFill} />
        </svg>
      </div>
    </div>
  );
}
