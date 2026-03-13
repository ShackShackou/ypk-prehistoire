import { useState, useEffect, useCallback } from "react";
import { startListeningForAnswers, stopListeningForAnswers, activePlayers } from "../lib/twitchChat";

interface QuizQuestion {
  question: string;
  choices: string[];
  correct: number;
}

const quizData: QuizQuestion[] = [
  {
    question: "Quel âge a l'univers ?",
    choices: ["4,5 milliards d'années", "13,8 milliards d'années", "100 milliards d'années"],
    correct: 1,
  },
  {
    question: "Quel pourcentage de la masse du système solaire est contenu dans le Soleil ?",
    choices: ["50%", "75%", "99,86%"],
    correct: 2,
  },
  {
    question: "Que stabilise la Lune pour la Terre ?",
    choices: ["La température du noyau", "L'inclinaison de l'axe et le climat", "La vitesse de rotation"],
    correct: 1,
  },
  {
    question: "Que signifie Toumaï ?",
    choices: ["Premier homme", "Espoir de vie", "Marcheur debout"],
    correct: 1,
  },
  {
    question: "Quel est le volume crânien de Lucy ?",
    choices: ["600 cm³", "380-430 cm³", "1200 cm³"],
    correct: 1,
  },
  {
    question: "Pourquoi le Paranthrope s'est-il éteint ?",
    choices: ["Trop petit cerveau", "Trop spécialisé dans son régime", "Chassé par Sapiens"],
    correct: 1,
  },
  {
    question: "Quelle innovation majeure est attribuée à Homo Erectus ?",
    choices: ["L'agriculture", "La maîtrise du feu", "L'écriture"],
    correct: 1,
  },
  {
    question: "Qu'est-ce que la méthode Levallois ?",
    choices: ["Une technique de chasse", "Une technique de taille de pierre", "Une méthode de cuisson"],
    correct: 1,
  },
  {
    question: "Quel pourcentage d'ADN néandertalien portent les Européens ?",
    choices: ["10%", "0%", "Environ 2%"],
    correct: 2,
  },
  {
    question: "Qu'est-ce que l'art pariétal ?",
    choices: ["La sculpture sur os", "Les peintures sur les parois des grottes", "Les gravures sur poterie"],
    correct: 1,
  },
  {
    question: "Quelle arme révolutionnaire apparaît au Mésolithique ?",
    choices: ["Le propulseur", "L'arc et les flèches", "La fronde"],
    correct: 1,
  },
  {
    question: "Quel monument mégalithique date du Néolithique ?",
    choices: ["Le Colisée", "Stonehenge", "Les Pyramides de Gizeh"],
    correct: 1,
  },
];

interface QuizProps {
  stepIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function Quiz({ stepIndex, isOpen, onClose }: QuizProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [tick, setTick] = useState(0); // Used to force re-renders on score updates

  const question = quizData[stepIndex];

  useEffect(() => {
    let updateInterval: NodeJS.Timeout;

    if (isOpen && question) {
      setSelected(null);
      setAnswered(false);

      // Tell twitchChat to listen for 1, 2, 3 and A, B, C
      const validAnswers = question.choices.map((_, i) => (i + 1).toString())
        .concat(['a', 'b', 'c'].slice(0, question.choices.length));

      startListeningForAnswers(validAnswers, question.correct, () => {
        // Trigger a light re-render to update scores
      });

      // Poll active players every half second to keep the leaderboard fresh
      updateInterval = setInterval(() => {
        setTick(t => t + 1);
      }, 500);

    } else {
      stopListeningForAnswers();
    }

    return () => {
      stopListeningForAnswers();
      if (updateInterval) clearInterval(updateInterval);
    };
  }, [isOpen, stepIndex, question]);

  const handleAnswer = useCallback(
    (index: number) => {
      if (answered) return;
      setSelected(index);
      setAnswered(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    },
    [answered, onClose],
  );

  if (!isOpen || !question) return null;

  const isCorrect = selected === question.correct;

  return (
    <div
      data-testid="quiz-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(6px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !answered) onClose();
      }}
    >
      <div
        data-testid="quiz-panel"
        style={{
          background: "rgba(6, 15, 30, 0.92)",
          border: "1px solid rgba(0, 240, 255, 0.4)",
          borderRadius: 16,
          padding: "36px 32px 28px",
          maxWidth: 520,
          width: "90%",
          boxShadow: "0 0 40px rgba(0, 240, 255, 0.15), inset 0 0 60px rgba(0, 240, 255, 0.03)",
          animation: "quizFadeIn 0.3s ease-out",
        }}
      >
        <style>{`
          @keyframes quizFadeIn {
            from { opacity: 0; transform: scale(0.92) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          @keyframes quizShake {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-8px); }
            40% { transform: translateX(8px); }
            60% { transform: translateX(-6px); }
            80% { transform: translateX(6px); }
          }
        `}</style>

        <div
          style={{
            fontSize: 12,
            textTransform: "uppercase",
            letterSpacing: 3,
            color: "#00F0FF",
            marginBottom: 8,
            fontWeight: 600,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <span>Quiz — Étape {stepIndex + 1}</span>
          <span style={{ color: '#FFD700', fontSize: 10, letterSpacing: 1 }}>Tapez 1, 2 ou 3 dans le chat pour jouer !</span>
        </div>

        <div
          data-testid="quiz-question"
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: "#E2E8F0",
            marginBottom: 24,
            lineHeight: 1.5,
            fontFamily: "'Montserrat', sans-serif",
          }}
        >
          {question.question}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {question.choices.map((choice, i) => {
            let bg = "rgba(0, 240, 255, 0.06)";
            let border = "1px solid rgba(0, 240, 255, 0.2)";
            let shadow = "none";
            let anim = "";

            if (answered && i === selected) {
              if (isCorrect) {
                bg = "rgba(0, 255, 100, 0.15)";
                border = "1px solid rgba(0, 255, 100, 0.6)";
                shadow = "0 0 20px rgba(0, 255, 100, 0.3)";
              } else {
                bg = "rgba(255, 0, 85, 0.15)";
                border = "1px solid rgba(255, 0, 85, 0.6)";
                shadow = "0 0 20px rgba(255, 0, 85, 0.3)";
                anim = "quizShake 0.4s ease-out";
              }
            }
            if (answered && i === question.correct && !isCorrect) {
              bg = "rgba(0, 255, 100, 0.1)";
              border = "1px solid rgba(0, 255, 100, 0.4)";
            }

            return (
              <button
                key={i}
                data-testid={`quiz-choice-${i}`}
                onClick={() => handleAnswer(i)}
                style={{
                  background: bg,
                  border,
                  borderRadius: 10,
                  padding: "8px 14px",
                  color: "#E2E8F0",
                  fontSize: 14,
                  textAlign: "left",
                  cursor: answered ? "default" : "pointer",
                  transition: "all 0.2s",
                  boxShadow: shadow,
                  animation: anim,
                  fontFamily: "'Inter', sans-serif",
                }}
                onMouseEnter={(e) => {
                  if (!answered) {
                    (e.target as HTMLElement).style.background = "rgba(0, 240, 255, 0.12)";
                    (e.target as HTMLElement).style.borderColor = "rgba(0, 240, 255, 0.5)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!answered) {
                    (e.target as HTMLElement).style.background = bg;
                    (e.target as HTMLElement).style.borderColor = "rgba(0, 240, 255, 0.2)";
                  }
                }}
              >
                {choice}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            data-testid="quiz-feedback"
            style={{
              marginTop: 18,
              textAlign: "center",
              fontSize: 15,
              fontWeight: 600,
              color: isCorrect ? "#00FF64" : "#FF0055",
            }}
          >
            {isCorrect ? "✓ Bonne réponse !" : "✗ Mauvaise réponse"}
          </div>
        )}
      </div>

      {/* Twitch Leaderboard Panel */}
      <div
        style={{
          marginLeft: 20,
          background: "rgba(6, 15, 30, 0.92)",
          border: "1px solid rgba(0, 240, 255, 0.4)",
          borderRadius: 16,
          padding: "20px 24px",
          width: 250,
          maxHeight: "80vh",
          overflowY: "auto",
          boxShadow: "0 0 20px rgba(0, 240, 255, 0.1)",
          animation: "quizFadeIn 0.4s ease-out",
        }}
      >
        <h3 style={{
          color: "#00F0FF",
          fontSize: 14,
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 16,
          fontWeight: 600,
          borderBottom: "1px solid rgba(0, 240, 255, 0.2)",
          paddingBottom: 8
        }}> Classement Twitch </h3>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {Object.entries(activePlayers())
            .sort(([, scoreA], [, scoreB]) => scoreB - scoreA)
            .slice(0, 10)
            .map(([player, score], idx) => (
              <div key={player} style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 12px",
                background: idx === 0 ? "rgba(255, 215, 0, 0.15)" : "rgba(0, 240, 255, 0.05)",
                border: idx === 0 ? "1px solid rgba(255, 215, 0, 0.4)" : "1px solid transparent",
                borderRadius: 8,
                fontSize: 13,
                color: "#E2E8F0"
              }}>
                <span style={{ fontWeight: idx < 3 ? "bold" : "normal" }}>
                  {idx === 0 ? "🥇 " : idx === 1 ? "🥈 " : idx === 2 ? "🥉 " : ""}
                  {player}
                </span>
                <span style={{ color: "#00F0FF", fontWeight: "bold" }}>{score} pts</span>
              </div>
            ))}
          {Object.keys(activePlayers()).length === 0 && (
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, textAlign: "center", marginTop: 20 }}>
              Tapez <b>!join</b> dans le chat Twitch pour participer !
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
