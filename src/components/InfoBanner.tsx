import { CheckCircle, Calendar, Shield, LucideIcon } from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';

interface FeatureCardProps {
  feature: {
    icon: LucideIcon;
    title: string;
    description: string;
  };
  index: number;
}

const FeatureCard = ({ feature, index }: FeatureCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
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
      viewport={{ once: true, amount: 0.05 }}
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
            <feature.icon
              className="w-5 h-5 relative z-10"
              style={{
                color: "#FF5533",
                filter: "drop-shadow(0 1px 3px rgba(255,85,51,0.3))"
              }}
            />

          </motion.div>

          {/* Floating particles around icon - reduced to 2 */}
          {isHovered && (
            <>
              {[...Array(2)].map((_, i) => {
                const angle = (i / 2) * Math.PI * 2;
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
        </div>

        {/* Title */}
        <motion.h3
          className="relative font-semibold text-gray-900 mb-1"
          animate={{
            color: isHovered ? "#FF5533" : "#111827"
          }}
          transition={{ duration: 0.3 }}
        >
          {feature.title}
        </motion.h3>

        {/* Description */}
        <p className="relative text-sm text-gray-600">
          {feature.description}
        </p>
      </div>

      {/* Corner shine effect - simplified */}
      <motion.div
        className="absolute top-0 right-0 w-16 h-16 pointer-events-none"
        style={{
          background: "linear-gradient(135deg, transparent, rgba(255,255,255,0.3))",
          transform: "translate(50%, -50%)",
          borderRadius: "50%"
        }}
        animate={{
          opacity: isHovered ? 0.8 : 0,
          scale: isHovered ? 1.3 : 1
        }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
};

export function InfoBanner() {
  const { tk } = useSettings();
  const features = [
    {
      icon: CheckCircle,
      title: tk('info.top_rated'),
      description: tk('info.top_rated_desc'),
    },
    {
      icon: Calendar,
      title: tk('info.flexible_options'),
      description: tk('info.flexible_options_desc'),
    },
    {
      icon: Shield,
      title: tk('info.skip_the_line'),
      description: tk('info.skip_the_line_desc'),
    },
  ];

  return (
    <div className="bg-gray-50 border-y border-gray-200 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <FeatureCard key={index} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}