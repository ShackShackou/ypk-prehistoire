import { useState, useRef } from "react";

interface BigBangIntroProps {
  onComplete: () => void;
  onTriggerMusic?: () => void;
}

export default function BigBangIntro({ onComplete, onTriggerMusic }: BigBangIntroProps) {
  const [phase, setPhase] = useState<'waiting' | 'exploding' | 'done'>('waiting');
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    if (phase !== 'waiting') return;
    onTriggerMusic?.();
    setPhase('exploding');

    // After explosion animation, notify parent
    setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 1800);
  };

  if (phase === 'done') return null;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        backgroundColor: '#000',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: phase === 'waiting' ? 'pointer' : 'default',
        overflow: 'hidden',
        animation: phase === 'exploding' ? 'bigBangFadeOut 0.8s ease-in 1.0s forwards' : undefined,
      }}
      onClick={handleClick}
    >
      <style>{`
        @keyframes singularityPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 20px 8px rgba(255,255,255,0.6), 0 0 60px 20px rgba(255,200,100,0.3); }
          50% { transform: scale(1.3); box-shadow: 0 0 30px 12px rgba(255,255,255,0.8), 0 0 80px 30px rgba(255,200,100,0.5); }
        }
        @keyframes bigBangFlash {
          0% { transform: scale(0); opacity: 1; }
          30% { transform: scale(8); opacity: 1; }
          60% { transform: scale(40); opacity: 0.8; }
          100% { transform: scale(120); opacity: 0; }
        }
        @keyframes bigBangRing {
          0% { transform: scale(0); opacity: 1; border-width: 4px; }
          50% { opacity: 0.8; border-width: 2px; }
          100% { transform: scale(80); opacity: 0; border-width: 0.5px; }
        }
        @keyframes bigBangParticle {
          0% { transform: translate(0,0) scale(1); opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes bigBangFadeOut {
          0% { opacity: 1; }
          100% { opacity: 0; pointer-events: none; }
        }
        @keyframes screenShake {
          0% { transform: translate(0, 0); }
          10% { transform: translate(-8px, 6px); }
          20% { transform: translate(6px, -8px); }
          30% { transform: translate(-6px, 4px); }
          40% { transform: translate(4px, -4px); }
          50% { transform: translate(-2px, 2px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes speedLine {
          0% { opacity: 0; transform: rotate(var(--r, 0deg)) scaleX(0); }
          15% { opacity: 1; }
          50% { opacity: 0.8; }
          100% { opacity: 0; }
        }
        @keyframes robotFlyBy {
          0% { 
            transform: translate(-50%, -50%) scale(0.02); 
            opacity: 0;
          }
          8% { 
            opacity: 1;
          }
          100% { 
            transform: translate(-50%, -50%) scale(14); 
            opacity: 0;
          }
        }
        .singularity-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: radial-gradient(circle, #FFFFFF 0%, #FFE0A0 40%, #FFA500 70%, transparent 100%);
          animation: singularityPulse 2.5s ease-in-out infinite;
          position: relative;
          z-index: 2;
          transition: transform 0.3s ease;
        }
        .singularity-dot:hover {
          transform: scale(1.8) !important;
        }
      `}</style>

      {/* The singularity — tiny pulsing dot */}
      {phase === 'waiting' && (
        <div className="singularity-dot" />
      )}

      {/* Explosion effects */}
      {phase === 'exploding' && (
        <>
          {/* Screen shake container */}
          <div style={{
            position: 'absolute', inset: 0,
            animation: 'screenShake 0.5s ease-out 0.05s',
          }}>
            {/* Central flash — brighter */}
            <div style={{
              position: 'absolute',
              left: '50%', top: '50%',
              marginLeft: '-15px', marginTop: '-15px',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #FFFFFF 0%, #FFF9C4 20%, #FFD54F 40%, #FF6F00 70%, transparent 100%)',
              animation: 'bigBangFlash 2s cubic-bezier(0.1, 0.8, 0.2, 1) forwards',
            }} />

            {/* Secondary white blast */}
            <div style={{
              position: 'absolute',
              left: '50%', top: '50%',
              marginLeft: '-20px', marginTop: '-20px',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(200,220,255,0.4) 40%, transparent 70%)',
              animation: 'bigBangFlash 1.5s cubic-bezier(0.05, 0.9, 0.2, 1) 0.1s forwards',
            }} />

            {/* Shockwave rings — more rings */}
            {[0, 0.1, 0.2, 0.35, 0.5, 0.7].map((delay, i) => (
              <div key={i} style={{
                position: 'absolute',
                left: '50%', top: '50%',
                marginLeft: '-10px', marginTop: '-10px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                border: `${3 - i * 0.3}px solid rgba(255,255,255,${0.8 - i * 0.1})`,
                animation: `bigBangRing ${1.8 + i * 0.2}s cubic-bezier(0.1, 0.9, 0.2, 1) ${delay}s forwards`,
              }} />
            ))}

            {/* Speed lines / streaks radiating from center — full screen */}
            {Array.from({ length: 36 }).map((_, i) => {
              const angle = (i / 36) * 360;
              const length = 800 + Math.random() * 600;
              const width = 1 + Math.random() * 2.5;
              const delay = Math.random() * 0.15;
              return (
                <div key={`sl-${i}`} style={{
                  position: 'absolute',
                  left: '50%', top: '50%',
                  marginLeft: `${-length / 2}px`,
                  marginTop: `${-width / 2}px`,
                  width: `${length}px`,
                  height: `${width}px`,
                  background: `linear-gradient(90deg, transparent, rgba(255,200,100,0.3), rgba(255,255,255,0.9), rgba(255,200,100,0.3), transparent)`,
                  transform: `rotate(${angle}deg)`,
                  animation: `speedLine 1s ease-out ${delay}s both`,
                }} />
              );
            })}

            {/* Flying particles — 80 for more density */}
            {Array.from({ length: 80 }).map((_, i) => {
              const angle = (i / 80) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
              const dist = 400 + Math.random() * 1200;
              const size = 1.5 + Math.random() * 5;
              const dx = Math.cos(angle) * dist;
              const dy = Math.sin(angle) * dist;
              const dur = 0.8 + Math.random() * 1.5;
              const delay = Math.random() * 0.4;
              const colors = ['#FFFFFF', '#FFE082', '#FF8A65', '#CE93D8', '#81D4FA', '#A5D6A7', '#FFF176', '#FF7043'];
              const color = colors[Math.floor(Math.random() * colors.length)];

              return (
                <div key={`p-${i}`} style={{
                  position: 'absolute',
                  left: '50%', top: '50%',
                  marginLeft: `${-size / 2}px`, marginTop: `${-size / 2}px`,
                  width: `${size}px`,
                  height: `${size}px`,
                  borderRadius: '50%',
                  backgroundColor: color,
                  boxShadow: `0 0 ${size * 3}px ${color}`,
                  animation: `bigBangParticle ${dur}s ease-out ${delay}s forwards`,
                  transform: `translate(${dx}px, ${dy}px)`,
                }} />
              );
            })}
          </div>

          {/* Robot panic fly-by */}
          <img
            src="/robot-panic-static.svg"
            alt=""
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '250px',
              height: '250px',
              pointerEvents: 'none',
              animation: 'robotFlyBy 0.7s linear 1.2s forwards',
              opacity: 0,
              zIndex: 10,
              filter: 'drop-shadow(0 0 20px rgba(255,200,100,0.8))',
            }}
          />
        </>
      )}
    </div>
  );
}
