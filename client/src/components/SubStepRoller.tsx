import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { soundEngine } from "../lib/soundEngine";
import { EvolutionStep } from "../data/evolutionData";
import { usePerformance } from "../contexts/PerformanceContext";

interface SubStepRollerProps {
  step: EvolutionStep;
  subStepIndex: number;
  setSubStepIndex: (index: number) => void;
}

type GestureMode = "idle" | "press" | "drag";

type WheelItem = {
  title: string;
  meta: string;
  content: string;
  image?: string;
};

const ITEM_HEIGHT = 124;
const VISIBLE_ROWS = 7;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;
const SNAP_CENTER_OFFSET = Math.floor(VISIBLE_ROWS / 2) * ITEM_HEIGHT;
const DRAG_THRESHOLD = 8;
const VELOCITY_MULTIPLIER = 24;
const MOMENTUM_THRESHOLD = 0.28;
const MOMENTUM_DECAY = 0.955;
const MOMENTUM_STOP = 0.1;

export const SubStepRoller: React.FC<SubStepRollerProps> = ({ step, subStepIndex, setSubStepIndex }) => {
  const { isLite } = usePerformance();
  const [dragY, setDragY] = useState(0);
  const [expandedArticle, setExpandedArticle] = useState<number | null>(null);

  const items = useMemo<WheelItem[]>(
    () =>
      (step.subSteps ?? []).map((sub, index) => ({
        title: sub.title,
        meta: `${step.date} · focus ${String(index + 1).padStart(2, "0")}`,
        content: sub.description,
        image: sub.img,
      })),
    [step],
  );

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const lastPointerYRef = useRef(0);
  const lastTimestampRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  const smoothScrollRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | null>(null);
  const gestureModeRef = useRef<GestureMode>("idle");
  const pointerDownYRef = useRef(0);
  const pointerDownOffsetRef = useRef(0);
  const pressedCardIndexRef = useRef<number | null>(null);
  const captureActiveRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);

  const selectedIndex = Math.max(0, Math.min(subStepIndex, items.length - 1));
  const progress = items.length > 1 ? selectedIndex / (items.length - 1) : 0;

  const clampOffset = (value: number) => {
    const min = -(Math.max(0, items.length - 1) * ITEM_HEIGHT);
    return Math.min(0, Math.max(min, value));
  };

  const stopAnimations = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (smoothScrollRef.current) {
      cancelAnimationFrame(smoothScrollRef.current);
      smoothScrollRef.current = null;
    }
  };

  const setOffset = (value: number) => {
    const next = clampOffset(value);
    offsetRef.current = next;
    setDragY(next);
  };

  const selectIndex = (index: number) => {
    const safeIndex = Math.max(0, Math.min(index, items.length - 1));
    if (safeIndex !== subStepIndex) {
      soundEngine.playHover();
      setSubStepIndex(safeIndex);
    }
  };

  const snapToNearest = () => {
    const rawIndex = Math.round(Math.abs(offsetRef.current) / ITEM_HEIGHT);
    const nextIndex = Math.max(0, Math.min(items.length - 1, rawIndex));
    velocityRef.current = 0;
    setOffset(-(nextIndex * ITEM_HEIGHT));
    selectIndex(nextIndex);
  };

  const startMomentum = () => {
    stopAnimations();

    const tick = () => {
      const nextVelocity = velocityRef.current * MOMENTUM_DECAY;
      velocityRef.current = nextVelocity;

      if (Math.abs(nextVelocity) < MOMENTUM_STOP) {
        snapToNearest();
        return;
      }

      setOffset(offsetRef.current + nextVelocity);
      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);
  };

  const animateToIndex = (targetIndex: number) => {
    stopAnimations();

    const safeIndex = Math.max(0, Math.min(targetIndex, items.length - 1));
    const targetOffset = -(safeIndex * ITEM_HEIGHT);
    const startOffset = offsetRef.current;
    const distance = targetOffset - startOffset;
    const duration = Math.min(720, 280 + Math.abs(distance) * 0.38);
    const startTime = performance.now();
    const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const localProgress = Math.min(1, elapsed / duration);
      const eased = easeOutQuint(localProgress);

      setOffset(startOffset + distance * eased);

      if (localProgress < 1) {
        smoothScrollRef.current = requestAnimationFrame(tick);
      } else {
        smoothScrollRef.current = null;
        setOffset(targetOffset);
        selectIndex(safeIndex);
        velocityRef.current = 0;
      }
    };

    smoothScrollRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    stopAnimations();
    const nextOffset = -(selectedIndex * ITEM_HEIGHT);
    offsetRef.current = nextOffset;
    setDragY(nextOffset);
  }, [selectedIndex, step.id]);

  useEffect(() => {
    return () => {
      stopAnimations();
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    };
  }, []);

  const resetGesture = () => {
    gestureModeRef.current = "idle";
    pressedCardIndexRef.current = null;
    activePointerIdRef.current = null;
    captureActiveRef.current = false;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const cardEl = target?.closest("[data-card-index]") as HTMLElement | null;
    const cardIndex = cardEl ? Number(cardEl.dataset.cardIndex) : null;

    stopAnimations();
    gestureModeRef.current = "press";
    pointerDownYRef.current = e.clientY;
    pointerDownOffsetRef.current = offsetRef.current;
    lastPointerYRef.current = e.clientY;
    lastTimestampRef.current = performance.now();
    velocityRef.current = 0;
    pressedCardIndexRef.current = Number.isFinite(cardIndex as number) ? cardIndex : null;
    activePointerIdRef.current = e.pointerId;
    captureActiveRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId || gestureModeRef.current === "idle") return;

    const delta = e.clientY - pointerDownYRef.current;
    if (gestureModeRef.current === "press" && Math.abs(delta) > DRAG_THRESHOLD) {
      gestureModeRef.current = "drag";
      e.currentTarget.setPointerCapture(e.pointerId);
      captureActiveRef.current = true;
      pressedCardIndexRef.current = null;
    }

    if (gestureModeRef.current !== "drag") return;

    e.preventDefault();
    setOffset(pointerDownOffsetRef.current + delta);

    const now = performance.now();
    const dt = Math.max(1, now - lastTimestampRef.current);
    const dy = e.clientY - lastPointerYRef.current;
    velocityRef.current = (dy / dt) * VELOCITY_MULTIPLIER;
    lastPointerYRef.current = e.clientY;
    lastTimestampRef.current = now;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;

    const mode = gestureModeRef.current;
    const pressedIndex = pressedCardIndexRef.current;

    if (captureActiveRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    resetGesture();

    if (mode === "drag") {
      if (Math.abs(velocityRef.current) > MOMENTUM_THRESHOLD) {
        startMomentum();
      } else {
        snapToNearest();
      }
      return;
    }

    if (mode !== "press" || pressedIndex === null) return;

    if (pressedIndex !== selectedIndex) {
      setExpandedArticle(null);
      animateToIndex(pressedIndex);
      return;
    }

    soundEngine.playClick();
    setExpandedArticle((prev) => (prev === pressedIndex ? null : pressedIndex));
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (captureActiveRef.current && activePointerIdRef.current === e.pointerId) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetGesture();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    stopAnimations();
    setOffset(offsetRef.current - e.deltaY * 0.5);
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => snapToNearest(), 120);
  };

  if (items.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[110] pointer-events-none flex items-center justify-center"
      style={{ animation: "uiFadeIn 0.7s ease forwards" }}
    >
      <div className="pointer-events-auto flex items-start gap-8">
          <div className="flex w-[72px] shrink-0 items-center justify-center pt-[142px]">
            <div className="relative h-[620px] w-[24px]">
              <div className="absolute -inset-x-3 -inset-y-2 rounded-full bg-[#030816]/80 backdrop-blur-md" />
              <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-cyan-400/18" />

              {items.map((item, index) => {
                const top = items.length > 1 ? (index / (items.length - 1)) * 100 : 0;
                const active = index === selectedIndex;
                return (
                  <button
                    key={item.title}
                    type="button"
                    aria-label={`Aller à ${item.title}`}
                    onClick={() => {
                      setExpandedArticle(null);
                      animateToIndex(index);
                    }}
                    className={`absolute left-1/2 -translate-x-1/2 rounded-full transition-all duration-300 ${
                      active
                        ? "h-3 w-3 bg-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.55)]"
                        : "h-2 w-2 bg-cyan-300/35 hover:bg-cyan-200/80"
                    }`}
                    style={{ top: `calc(${top}% - ${active ? 6 : 4}px)` }}
                  />
                );
              })}

              <motion.div
                className="pointer-events-none absolute left-1/2 rounded-full border border-cyan-300/80 bg-[#020814] shadow-[0_0_28px_rgba(34,211,238,0.28)]"
                style={{ width: 20, height: 20, marginLeft: -10 }}
                animate={{ top: `calc(${progress * 100}% - 10px)` }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
              />
            </div>
          </div>

          <div
            className="relative overflow-hidden select-none touch-none rounded-[36px]"
            style={{
              height: WHEEL_HEIGHT,
              width: 620,
              perspective: 1400,
              perspectiveOrigin: "50% 50%",
              touchAction: "none",
              overscrollBehavior: "none",
              background: "rgba(3, 8, 22, 0.70)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onWheel={handleWheel}
          >
            <div
              className="absolute inset-x-0 top-0"
              style={{
                transform: `translateY(${dragY + SNAP_CENTER_OFFSET}px)`,
                transformStyle: "preserve-3d",
                willChange: "transform",
              }}
            >
              {items.map((item, index) => {
                const currentCenter = index * ITEM_HEIGHT + dragY;
                const normalized = currentCenter / ITEM_HEIGHT;
                const distance = Math.abs(currentCenter);
                const rotateX = Math.max(-70, Math.min(70, -normalized * 13));
                const translateZ = Math.max(-260, 160 - Math.abs(normalized) * 78);
                const scale = Math.max(0.62, 1 - distance / 1450);
                const opacity = Math.max(0.12, 1 - distance / 860);
                const blurPx = isLite ? 0 : Math.min(Math.abs(normalized) * 1.8, 8);
                const isActive = index === selectedIndex;
                const expandedThis = expandedArticle === index && isActive;

                return (
                  <div
                    key={item.title}
                    className="flex w-full items-center justify-center"
                    style={{
                      height: ITEM_HEIGHT,
                      transform: `rotateX(${rotateX}deg) translateZ(${translateZ}px) scale(${scale})`,
                      opacity,
                      filter: blurPx > 0.1 ? `blur(${blurPx}px)` : undefined,
                      transformStyle: "preserve-3d",
                    }}
                  >
                    <article
                      data-card-index={index}
                      className="relative w-[540px] cursor-pointer rounded-[30px] text-left"
                      style={{ transform: "translateZ(0)" }}
                    >
                      <div
                        className={`rounded-[30px] px-8 py-7 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive
                            ? "bg-[#0b2a36]/92 text-cyan-100 ring-1 ring-cyan-400/55 shadow-[0_0_34px_rgba(34,211,238,0.18)]"
                            : "bg-cyan-500/[0.05] text-cyan-100/85"
                        }`}
                        style={{
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          transform: "translateZ(0)",
                          touchAction: "none",
                        }}
                      >
                        <div
                          className={`text-[12px] uppercase tracking-[0.18em] ${
                            isActive ? "text-cyan-300/90" : "text-cyan-400/55"
                          }`}
                        >
                          {item.meta}
                        </div>
                        <h3 className="mt-3 text-[26px] font-semibold leading-tight">{item.title}</h3>

                        <AnimatePresence initial={false}>
                          {expandedThis && (
                            <motion.div
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: "auto", marginTop: 20 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden border-t border-cyan-400/15 pt-5"
                            >
                              <p
                                className="text-[16px] leading-8 text-cyan-50/92"
                                dangerouslySetInnerHTML={{ __html: item.content }}
                              />
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="mt-5 max-h-[220px] w-full rounded-[22px] border border-cyan-300/18 object-cover"
                                />
                              ) : null}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
      </div>
    </div>
  );
};
