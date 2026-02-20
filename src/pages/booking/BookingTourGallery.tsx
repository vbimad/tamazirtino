import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import type { BookingTourGalleryProps } from './types';

export function BookingTourGallery({
  tour,
  language,
}: BookingTourGalleryProps) {
  const allImages = useMemo(
    () => [tour.image, ...(tour.gallery || [])].filter(Boolean),
    [tour.image, tour.gallery],
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const hasMultiple = allImages.length > 1;

  const goNext = () => setActiveIdx((p) => (p + 1) % allImages.length);
  const goPrev = () => setActiveIdx((p) => (p - 1 + allImages.length) % allImages.length);
  const title = language === 'ar' ? tour.title_ar : tour.title_en;

  return (
    <>
      <div className="relative group overflow-hidden rounded-2xl">
        <motion.img
          key={activeIdx}
          src={allImages[activeIdx]}
          alt={title}
          className="w-full h-[200px] sm:h-[260px] object-cover cursor-pointer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          onClick={() => setShowLightbox(true)}
        />
        {hasMultiple && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            >
              <ChevronLeft className="w-4 h-4 text-gray-700" />
            </button>
            <button
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            >
              <ChevronRight className="w-4 h-4 text-gray-700" />
            </button>
            <div className="absolute bottom-2 right-2 px-2 py-1 rounded-full bg-black/50 text-white text-xs">
              {activeIdx + 1}/{allImages.length}
            </div>
          </>
        )}
        <button
          onClick={() => setShowLightbox(true)}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
        >
          <Expand className="w-3.5 h-3.5" />
        </button>
      </div>

      {hasMultiple && (
        <div className="flex gap-1.5 mt-2 overflow-x-auto">
          {allImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIdx(idx)}
              className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden transition-all border-2 ${
                idx === activeIdx
                  ? 'border-[#FF5533] ring-1 ring-[#FF5533]/30'
                  : 'border-transparent opacity-60 hover:opacity-90'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {showLightbox && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={() => setShowLightbox(false)}
        >
          <button
            onClick={() => setShowLightbox(false)}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/10 text-white text-sm">
            {activeIdx + 1} / {allImages.length}
          </div>
          <motion.img
            key={`lb-${activeIdx}`}
            src={allImages[activeIdx]}
            alt={title}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          />
          {hasMultiple && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </motion.div>
      )}
    </>
  );
}
