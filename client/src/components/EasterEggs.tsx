import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    triggerToasty: () => void;
    triggerRaptor: () => void;
  }
}

export default function EasterEggs() {
  const [toastyPhase, setToastyPhase] = useState<'hidden' | 'in' | 'out'>('hidden');
  const [showRaptor, setShowRaptor] = useState(false);
  const toastyBusy = useRef(false);
  const raptorBusy = useRef(false);

  useEffect(() => {
    let t1: number, t2: number, t3: number;

    window.triggerToasty = () => {
      if (toastyBusy.current) return;
      toastyBusy.current = true;

      setToastyPhase('in');

      // Delay audio to match the physical appearance on screen
      setTimeout(() => {
        const audio = new Audio('/toasty.mp3');
        audio.play().catch(() => { });
      }, 700);

      t1 = window.setTimeout(() => {
        setToastyPhase('out');
      }, 1500);

      t2 = window.setTimeout(() => {
        setToastyPhase('hidden');
        toastyBusy.current = false;
      }, 2000);
    };

    window.triggerRaptor = () => {
      if (raptorBusy.current) return;
      raptorBusy.current = true;
      setShowRaptor(true);

      t3 = window.setTimeout(() => {
        setShowRaptor(false);
        raptorBusy.current = false;
      }, 3000);
    };

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      delete (window as any).triggerToasty;
      delete (window as any).triggerRaptor;
    };
  }, []);

  return (
    <>
      {/* TOASTY — slides in from right, then slides back out to the right */}
      <div
        className="fixed bottom-0 z-[9999] pointer-events-none"
        style={{
          right: '-20px',
          bottom: '-20px', // Slide in from extreme corner
          transition: toastyPhase === 'in'
            ? 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            : toastyPhase === 'out'
              ? 'transform 0.4s cubic-bezier(0.6, 0.04, 0.98, 0.33)'
              : 'none',
          transform: toastyPhase === 'in'
            ? 'translateX(0px) translateY(0px)'
            : 'translateX(300px) translateY(100px)',
        }}
      >
        <img src="/toasty.png" alt="Toasty!" className="w-56" />
      </div>

      {/* RAPTOR — runs across screen */}
      <div
        className="fixed bottom-0 z-[9998] pointer-events-none"
        style={{
          right: showRaptor ? '110vw' : '-400px',
          transition: showRaptor
            ? 'right 2s linear'
            : 'none',
        }}
      >
        <img src="/raptor.png" alt="Raptor" className="h-[400px]" />
      </div>
    </>
  );
}