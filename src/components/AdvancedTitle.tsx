import { motion } from 'motion/react';
import { useState, ReactNode, createElement } from 'react';
import { LucideIcon } from 'lucide-react';

interface AdvancedTitleProps {
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
}

export function AdvancedTitle({ children, icon, className = "" }: AdvancedTitleProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className={`relative inline-flex items-center gap-4 cursor-pointer py-2 px-6 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.8,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      whileHover={{ scale: 1.05 }}
    >
      {/* Elegant glow effect on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl blur-xl"
        style={{
          background: "radial-gradient(circle, rgba(255,85,51,0.3), transparent 70%)",
          zIndex: -1,
        }}
        animate={{
          opacity: isHovered ? 0.8 : 0,
          scale: isHovered ? 1.2 : 1,
        }}
        transition={{
          duration: 0.5,
          ease: "easeOut"
        }}
      />

      {/* Icon with smooth rotation (only if icon is provided) */}
      {icon && (
        <motion.div
          className="relative"
          animate={{
            rotate: isHovered ? 360 : 0,
          }}
          transition={{
            rotate: { duration: 2, ease: "easeInOut" },
          }}
        >
          {/* Icon soft glow */}
          <motion.div
            className="absolute inset-0 blur-sm"
            animate={{
              opacity: isHovered ? 0.6 : 0.3,
              scale: isHovered ? 1.2 : 1,
            }}
            transition={{
              duration: 0.5,
              ease: "easeOut"
            }}
          >
            {createElement(icon, { className: "w-7 h-7 text-[#FF5533]" })}
          </motion.div>

          {/* Main Icon */}
          {createElement(icon, { className: "w-7 h-7 text-[#FF5533] relative z-10" })}
        </motion.div>
      )}

      {/* Text with elegant gradient */}
      <motion.h2
        className="text-3xl font-light relative z-10"
        style={{
          background: "linear-gradient(135deg, #FF5533 0%, #FF6B4A 50%, #FF8C64 100%)",
          backgroundSize: "200% 200%",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
        animate={{
          backgroundPosition: isHovered 
            ? ["0% 50%", "100% 50%"]
            : "0% 50%",
        }}
        transition={{
          backgroundPosition: {
            duration: 2,
            ease: "easeInOut"
          }
        }}
      >
        {children}
      </motion.h2>

      {/* Elegant underline on hover */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#FF5533] via-[#FF6B4A] to-[#FF8C64]"
        initial={{ scaleX: 0 }}
        animate={{
          scaleX: isHovered ? 1 : 0,
        }}
        transition={{
          duration: 0.5,
          ease: "easeOut"
        }}
        style={{ transformOrigin: "center" }}
      />
    </motion.div>
  );
}