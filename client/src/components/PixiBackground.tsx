import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import * as PIXI from 'pixi.js';
import { BlurFilter } from 'pixi.js';

interface PixiBackgroundProps {
  currentStep: number;
}

const PixiBackground = forwardRef<PIXI.Container, PixiBackgroundProps>(({ currentStep }, externalRef) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<PIXI.Application | null>(null);
  const cameraContainerRef = useRef<PIXI.Container>(new PIXI.Container());
  const viewBoxOffsetRef = useRef<PIXI.Container>(new PIXI.Container());
  const branchGraphicsRef = useRef<PIXI.Graphics>(new PIXI.Graphics());
  const glowGraphicsRef = useRef<PIXI.Graphics>(new PIXI.Graphics());

  // Expose the camera container so GSAP can animate its x, y, and scale
  useImperativeHandle(externalRef, () => cameraContainerRef.current);

  // Initialize Pixi App
  useEffect(() => {
    if (!canvasRef.current) return;

    let isMounted = true;
    const initPixi = async () => {
      const app = new PIXI.Application();
      await app.init({
        canvas: canvasRef.current!,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundAlpha: 0,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
        antialias: true
      });
      
      if (!isMounted) {
        app.destroy(true, { children: false });
        // Clean up the canvas DOM element cleanly
        return;
      }
      appRef.current = app;

      // Build scene graph
      app.stage.addChild(cameraContainerRef.current);

      // The SVG has viewBox="-1500 0 14000 4200". This mathematically shifts the 0,0 
      // coordinate 1500px to the right of the actual DOM element's left edge.
      // We replicate this offset in WebGL so both coordinate spaces align flawlessly.
      viewBoxOffsetRef.current.position.set(1500, 0);
      cameraContainerRef.current.addChild(viewBoxOffsetRef.current);
      
      const blurFilter = new BlurFilter();
      blurFilter.blur = 12; // Softer, wider glow
      glowGraphicsRef.current.filters = [blurFilter];

      viewBoxOffsetRef.current.addChild(glowGraphicsRef.current);
      viewBoxOffsetRef.current.addChild(glowGraphicsRef.current);
      viewBoxOffsetRef.current.addChild(branchGraphicsRef.current);
    };

    initPixi();

    const handleResize = () => {
      if (appRef.current) {
        appRef.current.renderer.resize(window.innerWidth, window.innerHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    // Cleanup on unmount
    return () => {
      isMounted = false;
      window.removeEventListener('resize', handleResize);
      if (appRef.current) {
        appRef.current.destroy(true, { children: false });
      }
    };
  }, []);

  // Update Branch Lines when currentStep changes
  useEffect(() => {
    const g = branchGraphicsRef.current;
    const gGlow = glowGraphicsRef.current;
    if (!g || !gGlow) return;

    g.clear();
    gGlow.clear();

    const drawPath = (d: number[], activeTarget: number, isDeadEnd: boolean = false) => {
      const isActive = currentStep >= activeTarget;
      const color = isDeadEnd ? 0xff0055 : 0x00f0ff;
      
      // Subtle background path (unrevealed)
      g.moveTo(d[0], d[1]);
      g.bezierCurveTo(d[2], d[3], d[4], d[5], d[6], d[7]);
      g.stroke({ width: 6, color: color, alpha: 0.1 });

      // Active foreground path
      if (isActive) {
        g.moveTo(d[0], d[1]);
        g.bezierCurveTo(d[2], d[3], d[4], d[5], d[6], d[7]);
        g.stroke({ width: 4, color: color, alpha: 1 }); // Sharp core
        
        gGlow.moveTo(d[0], d[1]);
        gGlow.bezierCurveTo(d[2], d[3], d[4], d[5], d[6], d[7]);
        gGlow.stroke({ width: 16, color: color, alpha: 0.65 }); // Glowing aura
      }
    };

    drawPath([-1000, 3800, -600, 3770, -400, 3530, 0, 3500], 1);
    drawPath([0, 3500, 400, 3470, 600, 3230, 1000, 3200], 2);
    drawPath([1000, 3200, 1560, 3160, 1840, 2840, 2400, 2800], 3);
    drawPath([2400, 2800, 2960, 2760, 3240, 2440, 3800, 2400], 4);
    drawPath([3800, 2400, 4120, 2450, 4280, 2850, 4600, 2900], 5, true); 
    drawPath([3800, 2400, 4360, 2360, 4640, 2040, 5200, 2000], 6);
    drawPath([5200, 2000, 5760, 1960, 6040, 1640, 6600, 1600], 7);
    drawPath([6600, 1600, 6920, 1650, 7080, 2050, 7400, 2100], 8, true);
    drawPath([6600, 1600, 7160, 1560, 7440, 1240, 8000, 1200], 9);
    drawPath([8000, 1200, 8560, 1160, 8840, 840, 9400, 800], 10);
    drawPath([9400, 800, 9960, 760, 10240, 440, 10800, 400], 11);
    drawPath([10800, 400, 11360, 360, 11640, 40, 12200, 0], 12);

  }, [currentStep]);

  return (
    <div className="fixed top-0 left-0 w-screen h-screen pointer-events-none z-0">
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
});

export default PixiBackground;
