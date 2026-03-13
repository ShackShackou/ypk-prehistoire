import { useEffect, useRef } from "react";
import { usePerformance } from "../contexts/PerformanceContext";

const STEP_COLORS: { r: number; g: number; b: number }[] = [
  { r: 255, g: 100, b: 0 },
  { r: 50, g: 200, b: 50 },
  { r: 50, g: 180, b: 50 },
  { r: 255, g: 0, b: 85 },
  { r: 255, g: 150, b: 0 },
  { r: 160, g: 160, b: 170 },
  { r: 180, g: 220, b: 255 },
  { r: 255, g: 200, b: 50 },
  { r: 80, g: 200, b: 80 },
  { r: 255, g: 220, b: 80 },
];
const DEFAULT_COLOR = { r: 0, g: 240, b: 255 };

export default function ParticlesBackground({ currentStep }: { currentStep: number }) {
  const { isLite } = usePerformance();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mousePos = useRef({ x: -1000, y: -1000 });
  const colorRef = useRef(DEFAULT_COLOR);
  const targetColorRef = useRef(DEFAULT_COLOR);

  useEffect(() => {
    targetColorRef.current = currentStep >= 0 && currentStep < STEP_COLORS.length
      ? STEP_COLORS[currentStep]
      : DEFAULT_COLOR;
  }, [currentStep]);

  useEffect(() => {
    if (isLite) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particlesArray: Particle[] = [];

    const resizeP = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeP);
    resizeP();

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);

    class Particle {
      x: number; y: number; baseX: number; baseY: number;
      size: number; density: number; opacity: number; speedY: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.baseX = this.x;
        this.baseY = this.y;
        this.size = Math.random() * 1.2 + 0.3;
        this.density = (Math.random() * 30) + 1;
        this.opacity = Math.random() * 0.15 + 0.03;
        this.speedY = (Math.random() - 0.5) * 0.1 - 0.1;
      }

      update() {
        this.y += this.speedY;
        if (this.y < -10) this.y = canvas!.height + 10;

        let dx = mousePos.current.x - this.x;
        let dy = mousePos.current.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;

        const maxDistance = 150;
        let force = (maxDistance - distance) / maxDistance;

        if (distance < maxDistance) {
          let directionX = forceDirectionX * force * this.density * 0.6;
          let directionY = forceDirectionY * force * this.density * 0.6;
          this.x -= directionX;
          this.y -= directionY;
        } else {
          if (this.x !== this.baseX) {
            let dx = this.x - this.baseX;
            this.x -= dx / 50;
          }
        }
      }

      draw() {
        if (!ctx) return;
        const c = colorRef.current;
        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    // Reduced from 100 to 40 to massively reduce CPU/GPU draw calls on low-end PCs
    for (let i = 0; i < 40; i++) particlesArray.push(new Particle());

    let animationFrameId: number;
    let tick = 0;
    const animateP = () => {
      tick++;
      // Only process heavy rendering every 2nd frame (effective ~30fps lock for background)
      if (tick % 2 === 0) {
        const c = colorRef.current;
        const t = targetColorRef.current;
        colorRef.current = {
          r: c.r + (t.r - c.r) * 0.05,
          g: c.g + (t.g - c.g) * 0.05,
          b: c.b + (t.b - c.b) * 0.05,
        };

        ctx.fillStyle = 'rgba(2, 5, 15, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        particlesArray.forEach(p => { p.update(); p.draw(); });
      }
      animationFrameId = requestAnimationFrame(animateP);
    };
    animateP();

    return () => {
      window.removeEventListener('resize', resizeP);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isLite]);

  if (isLite) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-screen h-screen pointer-events-none z-0 opacity-80"
    />
  );
}