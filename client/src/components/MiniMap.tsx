import { useEffect, useRef, useState, useCallback, useMemo } from "react";

interface MiniMapProps {
  transform: { x: number, y: number, scale: number };
  onTransformChange: (transform: { x: number, y: number, scale: number }) => void;
  isOpen: boolean;
}

export default function MiniMap({ transform, onTransformChange, isOpen }: MiniMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [vpSize, setVpSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setVpSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { context, sceneW, sceneH, svgOffsetX, svgOffsetY } = useMemo(() => {
    let ctx = 'tree';
    if (transform.x < -20000) ctx = 'phylo';
    else if (transform.x > 20000) ctx = 'migration';

    const configs: Record<string, { sceneW: number; sceneH: number; svgOffsetX: number; svgOffsetY: number }> = {
      tree: { sceneW: 8880, sceneH: 4200, svgOffsetX: -2280, svgOffsetY: 0 },
      phylo: { sceneW: 4000, sceneH: 2000, svgOffsetX: 50000, svgOffsetY: 1000 },
      migration: { sceneW: 3000, sceneH: 1500, svgOffsetX: -50000, svgOffsetY: 1000 },
    };

    return { context: ctx, ...configs[ctx] };
  }, [transform.x]);

  const mapW = 120;
  const mapH = 120;

  const vpW = vpSize.w;
  const vpH = vpSize.h;

  const viewRectW = (vpW / transform.scale) * (mapW / sceneW);
  const viewRectH = (vpH / transform.scale) * (mapH / sceneH);

  const sceneX = ((vpW / 2) - transform.x) / transform.scale;
  const sceneY = ((vpH / 2) - transform.y) / transform.scale;

  const localSceneX = sceneX - 2280 - svgOffsetX;
  const localSceneY = sceneY - svgOffsetY;

  const rectX = (localSceneX / sceneW) * mapW - (viewRectW / 2);
  const rectY = (localSceneY / sceneH) * mapH - (viewRectH / 2);

  const updateFromMap = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!mapRef.current) return;

    const rect = mapRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const targetLocalSceneX = (clickX / mapW) * sceneW;
    const targetLocalSceneY = (clickY / mapH) * sceneH;

    const targetSvgX = targetLocalSceneX + svgOffsetX;
    const targetSvgY = targetLocalSceneY + svgOffsetY;

    const targetScale = transform.scale;
    const pixelX = (targetSvgX + 2280) * targetScale;
    const pixelY = targetSvgY * targetScale;

    const transX = (vpW / 2) - pixelX;
    const transY = (vpH / 2) - pixelY;

    onTransformChange({
      x: transX,
      y: transY,
      scale: targetScale
    });
  }, [sceneW, sceneH, svgOffsetX, svgOffsetY, transform.scale, vpW, vpH, onTransformChange]);

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e: MouseEvent) => updateFromMap(e);
    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, updateFromMap]);

  return (
    <div
      className="minimap-ui fixed z-[95] bg-black/60 backdrop-blur-md border border-neon-cyan/50 rounded-full overflow-hidden shadow-[0_0_20px_rgba(0,240,255,0.2)] cursor-pointer hover:border-neon-cyan hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all duration-300 pointer-events-auto"
      style={{
        width: mapW, height: mapH, bottom: '4rem', left: '2rem',
        filter: isOpen ? 'blur(2px)' : 'none',
        opacity: isOpen ? 0.4 : 1,
      }}
      ref={mapRef}
      onMouseDown={(e) => { setIsDragging(true); updateFromMap(e); }}
    >
      {/* Radar sweeping line effect */}
      <div className="absolute inset-0 rounded-full border border-neon-cyan/30 pointer-events-none animate-spin-slow" style={{ background: 'conic-gradient(from 0deg, transparent 70%, rgba(0, 240, 255, 0.2) 100%)' }} />
      <div className="absolute inset-0 opacity-40 rounded-full" style={{ backgroundImage: 'radial-gradient(#00F0FF 1px, transparent 1px)', backgroundSize: '15px 15px' }} />

      {context === 'tree' && (
        <svg width="100%" height="100%" viewBox="-2280 0 8880 4200" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none opacity-50">
          <path d="M -1780 4040 C -1400 3900 -1100 3750 -640 3620 L 500 3200 L 1200 2800 L 1900 2400 L 2600 2000 L 3300 1600 L 4000 1200 L 4700 800 L 5400 400" fill="none" stroke="#00F0FF" strokeWidth="40" strokeLinecap="round" />
          <path d="M 1900 2400 C 2050 2600 2150 2800 2300 2900" fill="none" stroke="#FF0055" strokeWidth="40" strokeLinecap="round" />
          <path d="M 3300 1600 C 3450 1800 3550 1950 3700 2100" fill="none" stroke="#FF0055" strokeWidth="40" strokeLinecap="round" />

          <circle cx="-1780" cy="4040" r="80" fill="#A855F7" />
          <circle cx="-640" cy="3620" r="80" fill="#FFD700" />
          <circle cx="500" cy="3200" r="80" fill="#FFF" />
          <circle cx="1200" cy="2800" r="80" fill="#FFF" />
          <circle cx="1900" cy="2400" r="80" fill="#FFF" />
          <circle cx="2300" cy="2900" r="80" fill="#FF0055" />
          <circle cx="2600" cy="2000" r="80" fill="#FFF" />
          <circle cx="3300" cy="1600" r="80" fill="#FFF" />
          <circle cx="3700" cy="2100" r="80" fill="#FF0055" />
          <circle cx="4000" cy="1200" r="80" fill="#FFF" />
          <circle cx="4700" cy="800" r="80" fill="#FFF" />
          <circle cx="5400" cy="400" r="80" fill="#FFF" />
        </svg>
      )}

      {context === 'phylo' && (
        <svg width="100%" height="100%" viewBox="0 0 4000 2000" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none opacity-60">
          <path d="M 200 1600 C 1000 1600 1200 400 3800 400" fill="none" stroke="#00F0FF" strokeWidth="20" strokeLinecap="round" />
          <path d="M 1200 1000 C 1800 1000 2200 1600 2800 1600" fill="none" stroke="#00F0FF" strokeWidth="20" strokeLinecap="round" opacity="0.5" />
          <path d="M 1800 1300 C 2400 1300 2600 700 3200 700" fill="none" stroke="#00F0FF" strokeWidth="20" strokeLinecap="round" opacity="0.5" />
        </svg>
      )}

      {context === 'migration' && (
        <svg width="100%" height="100%" viewBox="0 0 3000 1500" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none opacity-60">
          <ellipse cx="600" cy="750" rx="300" ry="500" fill="rgba(0, 240, 255, 0.2)" />
          <ellipse cx="1500" cy="650" rx="400" ry="300" fill="rgba(0, 240, 255, 0.2)" />
          <ellipse cx="2400" cy="650" rx="400" ry="200" fill="rgba(0, 240, 255, 0.2)" />
          <ellipse cx="2600" cy="1100" rx="300" ry="200" fill="rgba(0, 240, 255, 0.2)" />

          <path d="M 1600 750 L 1400 500 L 600 400 L 700 900" fill="none" stroke="#FFD700" strokeWidth="15" strokeDasharray="20,10" />
          <path d="M 1600 750 L 2300 650 L 2500 1100" fill="none" stroke="#00F0FF" strokeWidth="15" strokeDasharray="20,10" />
        </svg>
      )}

      <div
        className="absolute border-[1.5px] border-neon-gold shadow-[0_0_10px_inset_#FFD700] transition-none pointer-events-none rounded-sm"
        style={{
          left: rectX, top: rectY,
          width: Math.max(viewRectW, 8),
          height: Math.max(viewRectH, 8),
          backgroundColor: 'rgba(255, 215, 0, 0.15)'
        }}
      />
    </div>
  );
}