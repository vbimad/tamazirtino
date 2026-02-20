import { Star } from "lucide-react";
import tripadvisorBadge from "@/assets/tripadvisor-badge.webp";

const InfoCard = () => {
  return (
    <div className="absolute bottom-24 left-6 z-40 hidden md:block" style={{ animation: "fadeIn 0.6s ease-out 1s both" }}>
      <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 w-[140px] shadow-xl">
        {/* Next Destination */}
        <div className="text-[10px] uppercase tracking-widest text-white/60 mb-2">
          Next Trip
        </div>

        {/* Tripadvisor Badge */}
        <div className="flex justify-center mb-2">
          <div className="w-20 h-14 rounded-[50%] overflow-hidden border-2 border-white/10 shadow-md">
            <img
              src={tripadvisorBadge}
              alt="Tripadvisor Travelers Choice"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Destination Name */}
        <div className="text-center font-bold text-sm tracking-wide mb-3 border-b border-white/10 pb-3 text-white">
          MARRAKECH
        </div>

        {/* Rating */}
        <div className="flex items-center justify-center gap-1 mb-2">
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
        </div>

        {/* Info */}
        <div className="text-center text-[10px] text-white/50 uppercase tracking-wider">
          Top Rated
          <br />
          Destination
        </div>
      </div>
    </div>
  );
};

export default InfoCard;
