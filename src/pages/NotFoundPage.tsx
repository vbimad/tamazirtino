import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

/* ------------------------------------------------------------------ */
/*  Disco Floor — animated colored tiles under the lion               */
/* ------------------------------------------------------------------ */
function DiscoFloor() {
  const colors = [
    '#FF5533', '#FF6B4A', '#FFC107', '#8B5CF6',
    '#10B981', '#3B82F6', '#EC4899', '#F59E0B',
    '#FF5533', '#6366F1', '#14B8A6', '#F43F5E',
  ];
  const [seeds] = useState(() => Array.from({ length: colors.length }, () => ({
    durationOffset: Math.random() * 0.6,
  })));
  return (
    <div className="flex justify-center mt-2">
      <svg width="280" height="40" viewBox="0 0 280 40">
        {/* Floor perspective */}
        <defs>
          <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.9" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        {colors.map((color, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          return (
            <motion.rect
              key={i}
              x={col * 47 + 1}
              y={row * 20 + 1}
              width="45"
              height="18"
              rx="3"
              fill={color}
              animate={{
                opacity: [0.15, 0.6, 0.15],
                fill: [color, colors[(i + 3) % colors.length], color],
              }}
              transition={{
                duration: 0.8 + seeds[i].durationOffset,
                repeat: Infinity,
                delay: i * 0.12,
              }}
            />
          );
        })}
        {/* Fade overlay */}
        <rect width="280" height="40" fill="url(#floorFade)" opacity="0.3" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Confetti Burst                                                    */
/* ------------------------------------------------------------------ */
function Confetti() {
  const [pieces] = useState(() => [...Array(30)].map((_, i) => ({
    id: i,
    x: 140 + (Math.random() - 0.5) * 60,
    color: ['#FF5533', '#FFC107', '#8B5CF6', '#10B981', '#3B82F6', '#EC4899'][i % 6],
    angle: Math.random() * 360,
    distance: 80 + Math.random() * 160,
    size: 4 + Math.random() * 6,
    duration: 2 + Math.random() * 2,
    delay: Math.random() * 1.5,
  })));
  return (
    <>
      {pieces.map((p) => {
        const rad = (p.angle * Math.PI) / 180;
        const endX = p.x + Math.cos(rad) * p.distance;
        const endY = 150 + Math.sin(rad) * p.distance;
        return (
          <motion.div
            key={p.id}
            className="absolute pointer-events-none"
            style={{
              width: p.size,
              height: p.size * 0.6,
              backgroundColor: p.color,
              borderRadius: p.size > 7 ? '50%' : '1px',
              left: '50%',
              top: '40%',
            }}
            animate={{
              x: [0, endX - p.x],
              y: [0, endY - 150, endY - 50],
              rotate: [0, p.angle * 2],
              opacity: [1, 1, 0],
              scale: [0, 1.2, 0.6],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeOut',
            }}
          />
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Spotlight beams                                                   */
/* ------------------------------------------------------------------ */
function Spotlights() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Left spotlight */}
      <motion.div
        className="absolute -top-20 left-1/4 w-40 h-[500px] opacity-[0.04]"
        style={{
          background: 'linear-gradient(180deg, #FF5533, transparent)',
          clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
        }}
        animate={{ rotate: [-15, 15, -15], x: [-30, 30, -30] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Right spotlight */}
      <motion.div
        className="absolute -top-20 right-1/4 w-40 h-[500px] opacity-[0.04]"
        style={{
          background: 'linear-gradient(180deg, #8B5CF6, transparent)',
          clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
        }}
        animate={{ rotate: [15, -15, 15], x: [30, -30, 30] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      />
      {/* Center spotlight */}
      <motion.div
        className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-[500px] opacity-[0.03]"
        style={{
          background: 'linear-gradient(180deg, #FFC107, transparent)',
          clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
        }}
        animate={{ scaleX: [1, 1.3, 1], opacity: [0.03, 0.06, 0.03] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dancing Lion – SVG + aggressive Framer Motion                     */
/* ------------------------------------------------------------------ */
function DancingLion() {
  const beatDuration = 0.45; // faster beat

  return (
    <div className="relative">
      <motion.div
        className="relative w-72 h-72 sm:w-96 sm:h-96"
        animate={{ y: [0, -18, 0, -10, 0] }}
        transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 400 420" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Shadow on floor */}
          <motion.ellipse
            cx="200" cy="390" rx="80" ry="12"
            fill="#00000012"
            animate={{ rx: [80, 100, 70, 95, 80], ry: [12, 8, 14, 9, 12] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* =================== MANE =================== */}
          <motion.g
            animate={{ rotate: [0, 8, -8, 5, -5, 0] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '200px', originY: '140px' }}
          >
            {[...Array(14)].map((_, i) => {
              const angle = (i * (360 / 14)) * (Math.PI / 180);
              const cx = 200 + Math.cos(angle) * 75;
              const cy = 128 + Math.sin(angle) * 75;
              return (
                <motion.circle
                  key={`mane-${i}`}
                  cx={cx} cy={cy} r={26}
                  fill={i % 3 === 0 ? '#A85C08' : i % 3 === 1 ? '#C2710C' : '#D4860F'}
                  animate={{ r: [26, 32, 26], opacity: [0.85, 1, 0.85] }}
                  transition={{ duration: beatDuration, repeat: Infinity, delay: i * 0.03 }}
                />
              );
            })}
            <circle cx="200" cy="128" r="56" fill="#D4860F" />
          </motion.g>

          {/* =================== BODY — squash & stretch =================== */}
          <motion.g
            animate={{
              scaleY: [1, 0.88, 1.06, 0.92, 1],
              scaleX: [1, 1.08, 0.95, 1.05, 1],
              y: [0, 8, -4, 5, 0],
            }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '200px', originY: '260px' }}
          >
            <ellipse cx="200" cy="248" rx="60" ry="52" fill="#F5A623" />
            <ellipse cx="200" cy="260" rx="38" ry="32" fill="#FCD882" />
            {/* Belly button */}
            <ellipse cx="200" cy="265" rx="4" ry="5" fill="#E8961A" opacity="0.5" />
          </motion.g>

          {/* =================== TAIL — whip & snap =================== */}
          <motion.g
            animate={{ rotate: [0, 40, -25, 35, -10, 0] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '260px', originY: '228px' }}
          >
            <motion.path
              d="M260 228 Q315 185 305 140 Q298 120 316 112"
              stroke="#D4860F"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
              animate={{
                d: [
                  'M260 228 Q315 185 305 140 Q298 120 316 112',
                  'M260 228 Q330 175 318 130 Q312 105 330 95',
                  'M260 228 Q300 195 295 150 Q290 130 308 120',
                  'M260 228 Q315 185 305 140 Q298 120 316 112',
                ],
              }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />
            <motion.circle
              cx="316" cy="110" r="11"
              fill="#A85C08"
              animate={{ r: [11, 14, 11] }}
              transition={{ duration: beatDuration, repeat: Infinity }}
            />
          </motion.g>

          {/* =================== LEFT LEG — kick dance =================== */}
          <motion.g
            animate={{ rotate: [20, -35, 25, -30, 20] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '172px', originY: '285px' }}
          >
            <rect x="164" y="285" width="18" height="52" rx="9" fill="#F5A623" />
            <ellipse cx="173" cy="340" rx="14" ry="9" fill="#D4860F" />
          </motion.g>

          {/* =================== RIGHT LEG — opposite kick =================== */}
          <motion.g
            animate={{ rotate: [-25, 30, -20, 35, -25] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '228px', originY: '285px' }}
          >
            <rect x="220" y="285" width="18" height="52" rx="9" fill="#F5A623" />
            <ellipse cx="229" cy="340" rx="14" ry="9" fill="#D4860F" />
          </motion.g>

          {/* =================== LEFT ARM — wild wave =================== */}
          <motion.g
            animate={{ rotate: [-50, 45, -40, 55, -50] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '145px', originY: '215px' }}
          >
            <rect x="118" y="215" width="16" height="48" rx="8" fill="#F5A623" />
            <ellipse cx="126" cy="266" rx="12" ry="8" fill="#D4860F" />
          </motion.g>

          {/* =================== RIGHT ARM — wild wave opposite =================== */}
          <motion.g
            animate={{ rotate: [55, -50, 45, -55, 55] }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '255px', originY: '215px' }}
          >
            <rect x="262" y="215" width="16" height="48" rx="8" fill="#F5A623" />
            <ellipse cx="270" cy="266" rx="12" ry="8" fill="#D4860F" />
          </motion.g>

          {/* =================== HEAD — groove bobbing =================== */}
          <motion.g
            animate={{
              rotate: [-8, 8, -6, 10, -8],
              y: [0, -3, 2, -4, 0],
            }}
            transition={{ duration: beatDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '200px', originY: '140px' }}
          >
            {/* Face */}
            <circle cx="200" cy="128" r="48" fill="#F5A623" />

            {/* Ears — bounce */}
            <motion.g
              animate={{ rotate: [0, -12, 0, 12, 0] }}
              transition={{ duration: beatDuration, repeat: Infinity }}
              style={{ originX: '158px', originY: '100px' }}
            >
              <circle cx="158" cy="92" r="15" fill="#F5A623" />
              <circle cx="158" cy="92" r="8" fill="#FCA" />
            </motion.g>
            <motion.g
              animate={{ rotate: [0, 12, 0, -12, 0] }}
              transition={{ duration: beatDuration, repeat: Infinity }}
              style={{ originX: '242px', originY: '100px' }}
            >
              <circle cx="242" cy="92" r="15" fill="#F5A623" />
              <circle cx="242" cy="92" r="8" fill="#FCA" />
            </motion.g>

            {/* Sunglasses — cool lion */}
            <rect x="168" y="115" width="64" height="22" rx="11" fill="#1a1a2e" opacity="0.9" />
            <rect x="171" y="118" width="24" height="16" rx="8" fill="#2D1B4E" />
            <rect x="205" y="118" width="24" height="16" rx="8" fill="#2D1B4E" />
            {/* Lens shine */}
            <motion.rect
              x="175" y="120" width="8" height="4" rx="2"
              fill="white" opacity="0.4"
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <motion.rect
              x="209" y="120" width="8" height="4" rx="2"
              fill="white" opacity="0.4"
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
            />
            {/* Bridge */}
            <rect x="195" y="122" width="10" height="4" rx="2" fill="#1a1a2e" opacity="0.7" />

            {/* Cheeks */}
            <motion.circle
              cx="168" cy="142" r="10" fill="#FCBF7B" opacity="0.5"
              animate={{ r: [10, 12, 10] }}
              transition={{ duration: beatDuration, repeat: Infinity }}
            />
            <motion.circle
              cx="232" cy="142" r="10" fill="#FCBF7B" opacity="0.5"
              animate={{ r: [10, 12, 10] }}
              transition={{ duration: beatDuration, repeat: Infinity }}
            />

            {/* Nose */}
            <ellipse cx="200" cy="140" rx="9" ry="6" fill="#2D1B07" />
            <ellipse cx="200" cy="138" rx="3.5" ry="2" fill="#5A3E1B" />

            {/* Mouth — BIG happy singing */}
            <motion.path
              d="M186 150 Q200 172 214 150"
              stroke="#2D1B07"
              strokeWidth="2.5"
              fill="#C0392B"
              animate={{
                d: [
                  'M186 150 Q200 172 214 150',
                  'M184 150 Q200 178 216 150',
                  'M188 150 Q200 168 212 150',
                  'M184 150 Q200 176 216 150',
                  'M186 150 Q200 172 214 150',
                ],
              }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />
            {/* Tongue */}
            <motion.ellipse
              cx="200" cy="162" rx="6" ry="5"
              fill="#E74C4C"
              animate={{ ry: [5, 8, 4, 7, 5], rx: [6, 5, 7, 5, 6] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />
            {/* Teeth */}
            <rect x="195" y="150" width="4" height="5" rx="1" fill="white" opacity="0.9" />
            <rect x="201" y="150" width="4" height="5" rx="1" fill="white" opacity="0.9" />

            {/* Whiskers — animated */}
            <motion.line
              x1="155" y1="138" x2="125" y2="130"
              stroke="#2D1B07" strokeWidth="1.5"
              animate={{ y2: [130, 126, 134, 130] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />
            <motion.line
              x1="155" y1="144" x2="123" y2="146"
              stroke="#2D1B07" strokeWidth="1.5"
              animate={{ y2: [146, 150, 142, 146] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />
            <motion.line
              x1="245" y1="138" x2="275" y2="130"
              stroke="#2D1B07" strokeWidth="1.5"
              animate={{ y2: [130, 126, 134, 130] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />
            <motion.line
              x1="245" y1="144" x2="277" y2="146"
              stroke="#2D1B07" strokeWidth="1.5"
              animate={{ y2: [146, 150, 142, 146] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
            />

            {/* Crown / party hat */}
            <motion.g
              animate={{ rotate: [-5, 5, -5], y: [-2, 2, -2] }}
              transition={{ duration: beatDuration * 2, repeat: Infinity }}
              style={{ originX: '200px', originY: '82px' }}
            >
              <polygon points="180,88 190,62 200,80 210,58 220,88" fill="#FFC107" />
              <polygon points="180,88 190,62 200,80 210,58 220,88" fill="url(#crownShine)" />
              <circle cx="190" cy="65" r="4" fill="#FF5533" />
              <circle cx="210" cy="60" r="4" fill="#8B5CF6" />
              <circle cx="200" cy="78" r="3" fill="#10B981" />
              <defs>
                <linearGradient id="crownShine" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </linearGradient>
              </defs>
            </motion.g>
          </motion.g>

          {/* =================== MUSICAL NOTES — more & bigger =================== */}
          {[
            { x: 70, delay: 0, size: 24 },
            { x: 310, delay: 0.3, size: 20 },
            { x: 340, delay: 0.7, size: 26 },
            { x: 50, delay: 0.5, size: 22 },
            { x: 130, delay: 1.0, size: 18 },
            { x: 270, delay: 1.3, size: 20 },
            { x: 360, delay: 0.9, size: 16 },
            { x: 30, delay: 1.6, size: 22 },
          ].map((note, i) => (
            <motion.text
              key={`note-${i}`}
              x={note.x}
              y={250}
              fontSize={note.size}
              fill={i % 3 === 0 ? '#FF5533' : i % 3 === 1 ? '#8B5CF6' : '#FFC107'}
              animate={{
                y: [250, 40],
                x: [note.x, note.x + (i % 2 === 0 ? 30 : -30)],
                opacity: [0.8, 0],
                rotate: [0, i % 2 === 0 ? 30 : -30],
              }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                delay: note.delay,
                ease: 'easeOut',
              }}
            >
              {['\u266A', '\u266B', '\u266C', '\u2669'][i % 4]}
            </motion.text>
          ))}

          {/* =================== SPARKLES =================== */}
          {[
            { x: 90, y: 80, delay: 0 },
            { x: 300, y: 70, delay: 0.4 },
            { x: 330, y: 170, delay: 0.8 },
            { x: 60, y: 190, delay: 1.2 },
            { x: 160, y: 50, delay: 0.6 },
            { x: 250, y: 55, delay: 1.0 },
          ].map((s, i) => (
            <motion.g
              key={`star-${i}`}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.3, 1.4, 0.3],
                rotate: [0, 360],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: s.delay,
              }}
              style={{ originX: `${s.x}px`, originY: `${s.y}px` }}
            >
              {/* 4-point star */}
              <motion.path
                d={`M${s.x},${s.y - 8} L${s.x + 3},${s.y - 3} L${s.x + 8},${s.y} L${s.x + 3},${s.y + 3} L${s.x},${s.y + 8} L${s.x - 3},${s.y + 3} L${s.x - 8},${s.y} L${s.x - 3},${s.y - 3} Z`}
                fill={i % 2 === 0 ? '#FFC107' : '#FF5533'}
              />
            </motion.g>
          ))}

          {/* =================== SWEAT DROP — he's dancing hard =================== */}
          <motion.g
            animate={{ y: [0, 20], opacity: [0.7, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: 0.5 }}
          >
            <ellipse cx="248" cy="105" rx="4" ry="6" fill="#87CEEB" opacity="0.6" />
          </motion.g>
        </svg>
      </motion.div>

      {/* Disco floor beneath */}
      <DiscoFloor />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating background particles                                     */
/* ------------------------------------------------------------------ */
function FloatingParticles() {
  const [seeds] = useState(() => Array.from({ length: 30 }, () => ({
    width: 3 + Math.random() * 10,
    height: 3 + Math.random() * 10,
    left: Math.random() * 100,
    top: Math.random() * 100,
    yMid: -80 - Math.random() * 100,
    x0: (Math.random() - 0.5) * 40,
    x1: (Math.random() - 0.5) * 80,
    x2: (Math.random() - 0.5) * 40,
    duration: 3 + Math.random() * 4,
    delay: Math.random() * 3,
  })));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {seeds.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: s.width,
            height: s.height,
            left: `${s.left}%`,
            top: `${s.top}%`,
            background: ['#FF553325', '#F5A62325', '#8B5CF620', '#3B82F618', '#EC489920', '#10B98118'][i % 6],
          }}
          animate={{
            y: [0, s.yMid, 0],
            x: [s.x0, s.x1, s.x2],
            opacity: [0.2, 0.7, 0.2],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Bouncing 404 digits                                               */
/* ------------------------------------------------------------------ */
function Bouncing404() {
  const digits = ['4', '0', '4'];
  return (
    <div className="flex justify-center items-end gap-1 mb-2">
      {digits.map((d, i) => (
        <motion.span
          key={i}
          className="text-8xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FF5533] to-[#FF6B4A] leading-none select-none"
          animate={{
            y: [0, -15, 0],
            scale: [1, 1.08, 1],
            rotate: i === 1 ? [0, 10, -10, 0] : [0, -5, 5, 0],
          }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: i * 0.15,
            ease: 'easeInOut',
          }}
        >
          {d}
        </motion.span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main 404 Page                                                     */
/* ------------------------------------------------------------------ */
export default function NotFoundPage() {
  const { t, dir } = useSettings();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 flex flex-col overflow-hidden" dir={dir}>
      {/* Animated orange accent */}
      <motion.div
        className="h-1 bg-gradient-to-r from-[#FF5533] via-[#FFC107] to-[#8B5CF6]"
        style={{ backgroundSize: '200% 100%' }}
        animate={{ backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      />

      <div className="flex-1 flex items-center justify-center relative px-4 py-10">
        {/* Background effects */}
        <Spotlights />
        <FloatingParticles />
        <Confetti />

        <div className="relative z-10 max-w-2xl w-full text-center">
          {/* Dancing Lion */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 60 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, type: 'spring', stiffness: 80 }}
            className="flex justify-center mb-4"
          >
            <DancingLion />
          </motion.div>

          {/* Bouncing 404 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Bouncing404 />
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
              {t('Oops! Page Not Found', 'عفواً! الصفحة غير موجودة', 'Oups ! Page introuvable')}
            </h2>
            <p className="text-gray-500 text-base sm:text-lg mb-8 max-w-md mx-auto">
              {t(
                "Looks like our lion danced his way to a dead end! Let's get you back on track.",
                'يبدو أن أسدنا رقص حتى وصل لطريق مسدود! دعنا نعيدك للمسار الصحيح.',
                'On dirait que notre lion a dansé jusqu\'à une impasse ! Remettons-vous sur la bonne voie.',
              )}
            </p>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link to="/">
              <motion.button
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#FF5533] text-white rounded-xl font-semibold shadow-lg shadow-[#FF5533]/25 hover:bg-[#e84a2a] transition-colors"
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
              >
                <Home className="w-5 h-5" />
                {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
              </motion.button>
            </Link>

            <Link to="/tours">
              <motion.button
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-gray-700 rounded-xl font-semibold border border-gray-200 shadow-sm hover:border-[#FF5533] hover:text-[#FF5533] transition-colors"
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
              >
                <Search className="w-5 h-5" />
                {t('Browse Tours', 'تصفح الجولات', 'Parcourir les circuits')}
              </motion.button>
            </Link>

            <button onClick={() => window.history.back()}>
              <motion.span
                className="inline-flex items-center gap-2 px-7 py-3.5 text-gray-500 hover:text-[#FF5533] font-medium transition-colors"
                whileHover={{ x: -5 }}
              >
                <ArrowLeft className="w-5 h-5" />
                {t('Go Back', 'رجوع', 'Retour')}
              </motion.span>
            </button>
          </motion.div>

          {/* Fun footer text */}
          <motion.p
            className="mt-10 text-xs text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            {t(
              'Error 404 — Even the king of the jungle gets lost sometimes',
              'خطأ 404 — حتى ملك الغابة يضيع أحياناً',
              'Erreur 404 — Même le roi de la jungle se perd parfois',
            )}
          </motion.p>
        </div>
      </div>

    </div>
  );
}
