import { useRef, useEffect, useCallback } from "react";

interface Point {
  x: number;
  y: number;
  originX: number;
  originY: number;
}

const AnimatedLines = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const animFrame = useRef<number>(0);
  const pathsRef = useRef<(SVGPathElement | null)[]>([]);
  const pointsRef = useRef<Point[][]>([]);
  const initialized = useRef(false);

  const generatePath = useCallback((points: Point[]): string => {
    if (points.length < 2) return "";

    let d = `M ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      d += ` Q ${points[i].x} ${points[i].y} ${xc} ${yc}`;
    }

    const last = points[points.length - 1];
    d += ` L ${last.x} ${last.y}`;

    return d;
  }, []);

  const initializePoints = useCallback(() => {
    if (!svgRef.current || initialized.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const lines: Point[][] = [];
    const numLines = 8;

    for (let l = 0; l < numLines; l++) {
      const points: Point[] = [];
      const numPoints = 12;
      const baseY = (height / (numLines + 1)) * (l + 1) + (Math.random() - 0.5) * 100;

      for (let i = 0; i < numPoints; i++) {
        const x = (width / (numPoints - 1)) * i;
        const y = baseY + Math.sin(i * 0.5 + l) * 50;
        points.push({ x, y, originX: x, originY: y });
      }
      lines.push(points);
    }

    pointsRef.current = lines;
    initialized.current = true;
  }, []);

  useEffect(() => {
    // Skip animation if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    initializePoints();

    const tick = () => {
      const influence = 150;
      const strength = 40;

      pointsRef.current.forEach((points, lineIndex) => {
        points.forEach((point) => {
          const dx = mousePos.current.x - point.originX;
          const dy = mousePos.current.y - point.originY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < influence) {
            const factor = (1 - dist / influence) * strength;
            const angle = Math.atan2(dy, dx);
            point.x = point.originX - Math.cos(angle) * factor;
            point.y = point.originY - Math.sin(angle) * factor;
          } else {
            point.x += (point.originX - point.x) * 0.1;
            point.y += (point.originY - point.y) * 0.1;
          }
        });

        const path = pathsRef.current[lineIndex];
        if (path) {
          path.setAttribute("d", generatePath(points));
        }
      });

      animFrame.current = requestAnimationFrame(tick);
    };

    if (!prefersReducedMotion) {
      animFrame.current = requestAnimationFrame(tick);
    }

    const handleResize = () => {
      initialized.current = false;
      initializePoints();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animFrame.current);
      window.removeEventListener("resize", handleResize);
    };
  }, [initializePoints, generatePath]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <path
          key={i}
          ref={(el) => { pathsRef.current[i] = el; }}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

export default AnimatedLines;
