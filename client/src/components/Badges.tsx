import { useState, useEffect, useRef, useCallback } from "react";
import { X, Trophy } from "lucide-react";

const BADGE_DATA: { name: string; icon: string; funnyDesc: string }[] = [
  { name: "Astronome", icon: "🔭", funnyDesc: "Tu as touché le Big Bang ! Recule un peu quand même..." },
  { name: "Explorateur", icon: "🧭", funnyDesc: "Le cosmos n'a plus de secrets pour toi !" },
  { name: "Paléontologue", icon: "🦴", funnyDesc: "Tu déterres des os comme un pro. Attention aux malédictions." },
  { name: "Anatomiste", icon: "🧠", funnyDesc: "Tu connais plus d'os que ton médecin." },
  { name: "Pyromane", icon: "🔥", funnyDesc: "Le feu n'attend pas ! Mais les pompiers si." },
  { name: "Tailleur de Pierre", icon: "🪨", funnyDesc: "Clac clac ! Tu fais du silex comme un chef." },
  { name: "Chasseur de Mythes", icon: "❄️", funnyDesc: "Snowball Earth ? Plus de secrets pour toi." },
  { name: "Artiste Rupestre", icon: "🎨", funnyDesc: "Picasso de la grotte. Magnifique." },
  { name: "Archer Préhistorique", icon: "🏹", funnyDesc: "Robin des Bois version -40 000 ans." },
  { name: "Premier Agriculteur", icon: "🌾", funnyDesc: "L'ABONDANCE ! Tu as inventé l'agriculture." },
];

const TOTAL_STEPS = BADGE_DATA.length;

interface BadgesProps {
  currentStep: number;
  showList?: boolean;
  onCloseList?: () => void;
}

export default function Badges({ currentStep, showList = false, onCloseList }: BadgesProps) {
  const [visitedSteps, setVisitedSteps] = useState<Set<number>>(new Set());
  const [activeBadge, setActiveBadge] = useState<number | null>(null);
  const [badgeVisible, setBadgeVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showBadge = useCallback((stepIndex: number) => {
    setActiveBadge(stepIndex);
    setBadgeVisible(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setBadgeVisible(false);
      timeoutRef.current = setTimeout(() => {
        setActiveBadge(null);
      }, 500);
    }, 2500);
  }, []);

  const badgeDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (currentStep < 0 || currentStep >= TOTAL_STEPS) return;
    if (!visitedSteps.has(currentStep)) {
      if (badgeDelayRef.current) clearTimeout(badgeDelayRef.current);
      const step = currentStep;
      badgeDelayRef.current = setTimeout(() => {
        setVisitedSteps((prev) => {
          const next = new Set(prev);
          next.add(step);
          return next;
        });
        showBadge(step);
      }, 3000);
    }
    return () => {
      if (badgeDelayRef.current) clearTimeout(badgeDelayRef.current);
    };
  }, [currentStep, visitedSteps, showBadge]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const progressPercent = (visitedSteps.size / TOTAL_STEPS) * 100;

  return (
    <>
      <div
        data-testid="xp-progress-bar-container"
        style={{
          display: "none", // User requested to remove this yellow line
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "4px",
          zIndex: 9999,
          background: "rgba(255, 215, 0, 0.1)",
        }}
      >
        <div
          data-testid="xp-progress-bar"
          style={{
            height: "100%",
            width: `${progressPercent}%`,
            background: "linear-gradient(90deg, #FFD700, #FFA500)",
            boxShadow: "0 0 8px #FFD700, 0 0 20px rgba(255, 215, 0, 0.4)",
            transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </div>

      {activeBadge !== null && (
        <div
          data-testid={`badge-popup-${activeBadge}`}
          style={{
            position: "fixed",
            top: "20px",
            right: badgeVisible ? "20px" : "-320px",
            zIndex: 9998,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "14px 20px",
            background: "rgba(6, 15, 30, 0.9)",
            border: "1px solid #FFD700",
            borderRadius: "12px",
            boxShadow: "0 0 15px rgba(255, 215, 0, 0.3), 0 0 30px rgba(255, 215, 0, 0.1)",
            backdropFilter: "blur(10px)",
            transition: "right 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
            cursor: "default",
            pointerEvents: "none",
          }}
        >
          <span style={{ fontSize: "32px" }}>{BADGE_DATA[activeBadge].icon}</span>
          <div>
            <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "2px", color: "rgba(255, 215, 0, 0.7)", marginBottom: "2px" }}>
              Badge débloqué
            </div>
            <div style={{ fontSize: "16px", fontWeight: 700, color: "#FFD700", textShadow: "0 0 8px rgba(255, 215, 0, 0.5)", fontFamily: "'Montserrat', sans-serif" }}>
              {BADGE_DATA[activeBadge].name}
            </div>
          </div>
        </div>
      )}

      {/* Trophy List Panel */}
      {showList && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 6000,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
        }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} onClick={onCloseList} />
          <div style={{
            position: 'relative', zIndex: 1,
            width: '420px', maxHeight: '80vh', overflowY: 'auto',
            background: 'rgba(6, 15, 30, 0.95)',
            border: '1px solid rgba(255, 215, 0, 0.3)',
            borderRadius: '16px',
            boxShadow: '0 0 40px rgba(255, 215, 0, 0.15)',
            backdropFilter: 'blur(20px)',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '16px 20px', borderBottom: '1px solid rgba(255, 215, 0, 0.15)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={20} color="#FFD700" />
                <span style={{ color: '#FFD700', fontFamily: "'Orbitron', sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>
                  Trophées
                </span>
                <span style={{ color: 'rgba(255,215,0,0.5)', fontSize: 12, marginLeft: 8 }}>
                  {visitedSteps.size}/{TOTAL_STEPS}
                </span>
              </div>
              <button onClick={onCloseList} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '8px 0' }}>
              {BADGE_DATA.map((badge, i) => {
                const unlocked = visitedSteps.has(i);
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 20px',
                    opacity: unlocked ? 1 : 0.35,
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    transition: 'opacity 0.3s',
                  }}>
                    <span style={{ fontSize: 28, filter: unlocked ? 'none' : 'grayscale(1)' }}>
                      {unlocked ? badge.icon : '🔒'}
                    </span>
                    <div>
                      <div style={{ color: unlocked ? '#FFD700' : '#666', fontWeight: 700, fontSize: 13, fontFamily: "'Montserrat', sans-serif" }}>
                        {badge.name}
                      </div>
                      <div style={{ color: unlocked ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)', fontSize: 11, marginTop: 2 }}>
                        {unlocked ? badge.funnyDesc : '???'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
