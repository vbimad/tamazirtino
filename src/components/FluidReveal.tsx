import { useRef, useCallback, useEffect, useState } from "react";
import heroDesert from "@/assets/hero_desert.webp";
import heroActivities from "@/assets/hero_activities.webp";

const BASE_MASK_RADIUS = 100;
const MAX_MASK_RADIUS = 200;
const LERP_FACTOR = 0.1;
const SIZE_LERP_FACTOR = 0.08;

const FluidReveal = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const maskPos = useRef({ x: -300, y: -300 });
  const targetPos = useRef({ x: -300, y: -300 });
  const velocity = useRef({ x: 0, y: 0 });
  const prevPos = useRef({ x: -300, y: -300 });
  const animFrame = useRef<number>(0);
  const pathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const timeRef = useRef(0);
  const opacityRef = useRef(0);
  const lastValidPos = useRef({ x: 0, y: 0 });
  const currentRadius = useRef(BASE_MASK_RADIUS);
  const targetRadius = useRef(BASE_MASK_RADIUS);
  const [isHovering, setIsHovering] = useState(false);
  const stop1Ref = useRef<HTMLElement | null>(null);
  const stop2Ref = useRef<HTMLElement | null>(null);
  const stop3Ref = useRef<HTMLElement | null>(null);

  const generateDropletPath = useCallback((cx: number, cy: number, baseRadius: number, speed: number, time: number) => {
    const points: { x: number; y: number }[] = [];
    const numPoints = 32;

    const moveAngle = Math.atan2(velocity.current.y, velocity.current.x);
    const stretchAmount = Math.min(speed * 0.5, 40);

    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;

      const wobble1 = Math.sin(angle * 3 + time * 0.08) * 8;
      const wobble2 = Math.sin(angle * 5 + time * 0.12) * 4;
      const wobble3 = Math.cos(angle * 2 + time * 0.05) * 6;

      const speedWobble = Math.sin(angle * 4 + time * 0.15) * speed * 0.8;

      const angleDiff = angle - moveAngle;
      const stretchFactor = Math.cos(angleDiff) * stretchAmount;
      const squishFactor = Math.sin(angleDiff) * stretchAmount * 0.3;

      const totalWobble = wobble1 + wobble2 + wobble3 + speedWobble;
      const radius = baseRadius + totalWobble + stretchFactor - squishFactor;

      points.push({
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
      });
    }

    let d = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length; i++) {
      const p0 = points[(i - 1 + points.length) % points.length];
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];
      const p3 = points[(i + 2) % points.length];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    d += " Z";
    return d;
  }, []);

  // Use ref to read isHovering inside rAF without stale closure
  const isHoveringRef = useRef(isHovering);
  useEffect(() => { isHoveringRef.current = isHovering; }, [isHovering]);

  useEffect(() => {
    // Skip animation if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      timeRef.current++;

      if (isHoveringRef.current) {
        opacityRef.current = Math.min(opacityRef.current + 0.08, 1);
      } else {
        opacityRef.current = Math.max(opacityRef.current - 0.02, 0);
      }

      if (!isHoveringRef.current && opacityRef.current > 0) {
        targetPos.current = { ...lastValidPos.current };
      }

      const dx = targetPos.current.x - maskPos.current.x;
      const dy = targetPos.current.y - maskPos.current.y;
      maskPos.current.x += dx * LERP_FACTOR;
      maskPos.current.y += dy * LERP_FACTOR;

      velocity.current.x = maskPos.current.x - prevPos.current.x;
      velocity.current.y = maskPos.current.y - prevPos.current.y;
      prevPos.current.x = maskPos.current.x;
      prevPos.current.y = maskPos.current.y;

      const speed = Math.sqrt(velocity.current.x ** 2 + velocity.current.y ** 2);

      const speedBonus = Math.min(speed * 3, MAX_MASK_RADIUS - BASE_MASK_RADIUS);
      targetRadius.current = BASE_MASK_RADIUS + speedBonus;

      currentRadius.current += (targetRadius.current - currentRadius.current) * SIZE_LERP_FACTOR;

      const effectiveRadius = currentRadius.current * opacityRef.current;

      const dropletPath = generateDropletPath(
        maskPos.current.x,
        maskPos.current.y,
        effectiveRadius,
        speed,
        timeRef.current
      );

      if (pathRef.current) {
        pathRef.current.setAttribute("d", dropletPath);
        pathRef.current.setAttribute("opacity", String(opacityRef.current));
      }

      if (glowPathRef.current) {
        const glowPath = generateDropletPath(
          maskPos.current.x,
          maskPos.current.y,
          effectiveRadius + 20,
          speed,
          timeRef.current
        );
        glowPathRef.current.setAttribute("d", glowPath);
        glowPathRef.current.setAttribute("opacity", String(opacityRef.current));
      }

      const speedFactor = Math.min(speed / 10, 1);
      // Cache DOM lookups to avoid querying every frame
      if (!stop1Ref.current) stop1Ref.current = document.getElementById("droplet-stop-1");
      if (!stop2Ref.current) stop2Ref.current = document.getElementById("droplet-stop-2");
      if (!stop3Ref.current) stop3Ref.current = document.getElementById("droplet-stop-3");

      if (stop1Ref.current && stop2Ref.current && stop3Ref.current) {
        const r = Math.round(245 + speedFactor * 10);
        const g = Math.round(158 - speedFactor * 100);
        const b = 11;
        stop1Ref.current.setAttribute("stop-color", `rgb(${r}, ${g}, ${b})`);
        stop2Ref.current.setAttribute("stop-color", `rgb(${r}, ${g}, ${b})`);
        stop3Ref.current.setAttribute("stop-color", `rgb(${r - 20}, ${g - 20}, ${b})`);
      }

      animFrame.current = requestAnimationFrame(tick);
    };

    if (!prefersReducedMotion) {
      animFrame.current = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(animFrame.current);
  }, [generateDropletPath]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      targetPos.current.x = x;
      targetPos.current.y = y;
      lastValidPos.current = { x, y };
    },
    []
  );

  const handleMouseEnter = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovering(true);
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      maskPos.current = { x, y };
      targetPos.current = { x, y };
      lastValidPos.current = { x, y };
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* SVG Definitions */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <defs>
          <radialGradient id="droplet-glow-gradient" cx="50%" cy="50%" r="50%">
            <stop id="droplet-stop-1" offset="0%" stopColor="#f59e0b" stopOpacity="0" />
            <stop id="droplet-stop-2" offset="50%" stopColor="#f59e0b" stopOpacity="0.6" />
            <stop id="droplet-stop-3" offset="80%" stopColor="#ea580c" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#c2410c" stopOpacity="0" />
          </radialGradient>

          <filter id="droplet-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="15" />
          </filter>

          <mask id="droplet-mask">
            <rect width="100%" height="100%" fill="black" />
            <path
              ref={pathRef}
              fill="white"
              style={{
                transition: isHovering ? "none" : "d 0.5s ease-out",
              }}
            />
          </mask>
        </defs>
      </svg>

      {/* Background image (desert) */}
      <img
        src={heroDesert}
        alt="Desert landscape"
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />

      {/* Glow effect */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-[15]"
        style={{
          opacity: isHovering ? 1 : 0,
          transition: "opacity 0.4s ease",
        }}
      >
        <path
          ref={glowPathRef}
          fill="url(#droplet-glow-gradient)"
          filter="url(#droplet-blur)"
        />
      </svg>

      {/* Revealed image (activities) */}
      <img
        src={heroActivities}
        alt="Desert activities"
        className="absolute inset-0 w-full h-full object-cover z-[15]"
        draggable={false}
        style={{
          mask: "url(#droplet-mask)",
          WebkitMask: "url(#droplet-mask)"
        }}
      />
    </div>
  );
};

export default FluidReveal;
