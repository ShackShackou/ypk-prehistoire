import { EvolutionStep } from "../data/evolutionData";
import { useEffect, useRef, useCallback, useState } from "react";
import gsap from "gsap";
import { soundEngine } from "../lib/soundEngine";
import { TheiaCinematic } from './TheiaCinematic';
import { PhyloScene } from './PhyloScene';
import { MigrationScene } from './MigrationScene';
import { RobotReact } from './RobotAssets';
import { usePerformance } from "../contexts/PerformanceContext";
import {
  CLOSE_VIEW_SCALE,
  getCameraTransformForPoint,
  getTravelCameraTransform,
  getTravelAnimationProgressBetweenMarkers,
  getTravelBlendProgress,
  getTravelBrakedProgress,
  getTravelMarkerTimelineProgress,
  getTravelPhaseMarkers,
  getTravelPhaseState,
  getTravelPointProgress,
  getTravelRobotOpacity,
  getTravelRobotOrientation,
  STEP_SCENE_FOCUS_OFFSET_X,
  STEP_SCENE_FOCUS_OFFSET_Y,
  TRAVEL_CAMERA_FOCUS_OFFSET_X,
  TRAVEL_CAMERA_FOCUS_OFFSET_Y,
  TRAVEL_HIDDEN_PATH_EDGE_PADDING,
  TRAVEL_ROBOT_ANCHOR_X,
  TRAVEL_ROBOT_ANCHOR_Y,
  TRAVEL_ROBOT_PATH_OFFSET_Y,
  TRAVEL_ROBOT_SCALE,
  TRAVEL_SPEEDLINES_DELAY_RATIO,
  TRAVEL_PATH_EDGE_PADDING,
  TREE_VIEWBOX_X_OFFSET,
} from "../utils/travelMath";

interface EvolutionTreeProps {
  currentStep: number;
  displayStep: number;
  stepsData: EvolutionStep[];
  revealedSteps: Set<number>;
  onNodeClick: (index: number) => void;
  onNodeActivate: (index: number) => void;
  transform: { x: number, y: number, scale: number };
  onTransformChange: (transform: { x: number, y: number, scale: number }) => void;
  onTravelComplete?: (index: number) => void;
  activationKey?: number;
  subStepMode?: boolean;
  subStepIndex?: number;
  onSubStepClick?: (subIndex: number) => void;
  onClickBackground?: () => void;
  onReplayTheia?: () => void;
  onReplayAnimation?: (index: number) => void;
}

const TRAVEL_SPEEDLINE_SPECS = Array.from({ length: 24 }, (_, index) => {
  const band = index - 12;
  const y1 = band * 360;
  const y2 = y1 + ((index % 5) - 2) * (52 + (index % 3) * 18);
  const lengths = [9200, 10800, 12200, 13800, 15400];
  const widths = [4, 6, 8, 12, 16];
  const colors = ["#FFFFFF", "#D8FBFF", "#B0F0FF", "#00F0FF"];

  return {
    id: `travel-speedline-${index}`,
    x1: 4800,
    y1,
    x2: -lengths[index % lengths.length],
    y2,
    stroke: colors[index % colors.length],
    strokeWidth: widths[(index * 2) % widths.length],
    opacity: 0.22 + (index % 4) * 0.1,
  };
});

export default function EvolutionTree({ currentStep, displayStep, stepsData, revealedSteps, onNodeClick, onNodeActivate, transform, onTransformChange, onTravelComplete, activationKey = 0, subStepMode = false, subStepIndex = 0, onSubStepClick, onClickBackground, onReplayTheia, onReplayAnimation }: EvolutionTreeProps) {
  const { isLite } = usePerformance();
  const isDragging = useRef(false);
  const hasDragged = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const currentTrans = useRef(transform);
  const svgRef = useRef<SVGSVGElement>(null);
  const rafId = useRef<number>(0);
  const isWheeling = useRef(false);
  const wheelTimeout = useRef<NodeJS.Timeout | null>(null);
  const wheelSyncTimeout = useRef<NodeJS.Timeout | null>(null);
  const [expandedSubstep, setExpandedSubstep] = useState<number | null>(null);
  const robotRef = useRef<SVGGElement>(null);
  const robotHeadingRef = useRef<SVGGElement>(null);
  const robotDirectionRef = useRef<SVGGElement>(null);
  const robotContentRef = useRef<SVGGElement>(null);
  const speedlinesRef = useRef<SVGGElement>(null);
  const travelMaskStartRef = useRef<SVGCircleElement>(null);
  const travelMaskEndRef = useRef<SVGCircleElement>(null);
  const travelEnergyHeadRef = useRef<SVGCircleElement>(null);
  const speedTlRef = useRef<gsap.core.Timeline | null>(null);
  const speedlinesActiveRef = useRef(false);
  const travelJustEndedRef = useRef(false);
  const [isTraveling, setIsTraveling] = useState(false);
  const [showSpeedlines, setShowSpeedlines] = useState(false);

  const setSpeedlinesActive = useCallback((active: boolean) => {
    const effective = active && !isLite;
    if (speedlinesActiveRef.current === effective) return;
    speedlinesActiveRef.current = effective;
    setShowSpeedlines(effective);
  }, [isLite]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (isLite) {
      svg.pauseAnimations();
    } else {
      svg.unpauseAnimations();
    }
  }, [isLite]);

  const clearTravelMaskCircle = useCallback((maskRef: { current: SVGCircleElement | null }) => {
    if (!maskRef.current) return;
    maskRef.current.setAttribute("r", "0");
  }, []);

  const getStepSceneMaskData = useCallback((stepIdx: number) => {
    if (!svgRef.current) return null;

    const sceneMask = document.querySelector(`#node-${stepIdx} circle[fill="#020611"]`) as SVGCircleElement | null;
    if (!sceneMask) {
      return null;
    }

    const svgPoint = svgRef.current.createSVGPoint();
    const cx = Number(sceneMask.getAttribute("cx") ?? 0);
    const cy = Number(sceneMask.getAttribute("cy") ?? 0);
    const radius = Number(sceneMask.getAttribute("r") ?? 0);
    const matrix = sceneMask.getCTM();

    if (!matrix || radius <= 0) {
      return null;
    }

    svgPoint.x = cx;
    svgPoint.y = cy;
    const viewportCenter = svgPoint.matrixTransform(matrix);

    const edgePoint = svgRef.current.createSVGPoint();
    edgePoint.x = cx + radius;
    edgePoint.y = cy;
    const edge = edgePoint.matrixTransform(matrix);
    const transformedRadius = Math.hypot(edge.x - viewportCenter.x, edge.y - viewportCenter.y) + 80;

    const center = { x: viewportCenter.x - TREE_VIEWBOX_X_OFFSET, y: viewportCenter.y };

    return { center, transformedRadius };
  }, []);

  const syncTravelMaskCircle = useCallback((stepIdx: number, maskRef: { current: SVGCircleElement | null }) => {
    if (!svgRef.current || !maskRef.current) return;

    const sceneMaskData = getStepSceneMaskData(stepIdx);
    if (!sceneMaskData) {
      clearTravelMaskCircle(maskRef);
      return;
    }

    maskRef.current.setAttribute("cx", `${sceneMaskData.center.x}`);
    maskRef.current.setAttribute("cy", `${sceneMaskData.center.y}`);
    maskRef.current.setAttribute("r", `${sceneMaskData.transformedRadius}`);
  }, [clearTravelMaskCircle, getStepSceneMaskData]);

  const getPathHeading = useCallback((pathEl: SVGPathElement, pathLength: number, pointProgress: number, reverse: boolean) => {
    const currentLength = pathLength * pointProgress;
    const sampleDistance = Math.min(48, Math.max(pathLength * 0.015, 18));
    const fromLength = Math.max(0, currentLength - sampleDistance);
    const toLength = Math.min(pathLength, currentLength + sampleDistance);
    const fromPoint = pathEl.getPointAtLength(reverse ? toLength : fromLength);
    const toPoint = pathEl.getPointAtLength(reverse ? fromLength : toLength);

    return Math.atan2(toPoint.y - fromPoint.y, toPoint.x - fromPoint.x) * (180 / Math.PI);
  }, []);

  const setRobotPose = useCallback((x: number, y: number, rotation: number, opacity: number) => {
    if (!robotRef.current || !robotHeadingRef.current || !robotDirectionRef.current) return;

    const { uprightRotation, facingSign } = getTravelRobotOrientation(rotation);

    robotRef.current.style.transform = "";
    robotRef.current.style.transformOrigin = "";
    robotRef.current.setAttribute("transform", `translate(${x} ${y})`);
    robotRef.current.style.opacity = `${opacity}`;
    robotHeadingRef.current.style.transform = "";
    robotHeadingRef.current.style.transformOrigin = "";
    robotHeadingRef.current.setAttribute("transform", `rotate(${uprightRotation})`);
    robotDirectionRef.current.style.transform = "";
    robotDirectionRef.current.style.transformOrigin = "";
    robotDirectionRef.current.setAttribute("transform", `scale(${facingSign} 1)`);
  }, []);

  // GSAP-driven speedlines (Chris Gannon drawSVG style)
  useEffect(() => {
    if (!speedlinesRef.current) return;
    const lines = speedlinesRef.current.querySelectorAll('line');
    if (showSpeedlines) {
      if (speedTlRef.current) speedTlRef.current.kill();
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.005 });

      lines.forEach((line, index) => {
        const len = (line as SVGLineElement).getTotalLength?.() || 14000;
        const speed = 0.014 + (index % 7) * 0.006;
        const fade = Math.max(0.008, speed * 0.22);
        const offset = (index % 9) * 0.006;
        const lineOpacity = Number(line.getAttribute("data-opacity") ?? "1");

        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len, opacity: lineOpacity });

        tl.to(line, {
          strokeDashoffset: 0,
          duration: speed,
          ease: 'power3.out',
        }, offset);
        tl.to(line, {
          strokeDasharray: `0 ${len}`,
          duration: fade,
          ease: 'none',
          onComplete: () => {
            gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
          },
        }, offset + speed);
      });

      speedTlRef.current = tl;
    } else {
      if (speedTlRef.current) { speedTlRef.current.kill(); speedTlRef.current = null; }
      lines.forEach(line => gsap.set(line, { opacity: 0 }));
    }
    return () => { if (speedTlRef.current) speedTlRef.current.kill(); };
  }, [showSpeedlines]);
  const prevStepRef = useRef(currentStep);
  const activeTransitionRef = useRef<{ from: number; to: number } | null>(null);

  useEffect(() => {
    setExpandedSubstep(null);
  }, [currentStep, subStepMode]);

  useEffect(() => {
    currentTrans.current = transform;
    if (!svgRef.current) return;

    if (isDragging.current || isWheeling.current || travelJustEndedRef.current) {
      travelJustEndedRef.current = false;
      gsap.set(svgRef.current, {
        x: transform.x,
        y: transform.y,
        scale: transform.scale,
        transformOrigin: "0 0",
        overwrite: true
      });
    } else {
      gsap.to(svgRef.current, {
        x: transform.x,
        y: transform.y,
        scale: transform.scale,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto",
        transformOrigin: "0 0"
      });
    }
  }, [transform]);

  useEffect(() => {
    if (svgRef.current) {
      gsap.set(svgRef.current, {
        x: currentTrans.current.x,
        y: currentTrans.current.y,
        scale: currentTrans.current.scale,
        transformOrigin: "0 0"
      });
    }
    return () => {
      if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
      if (wheelSyncTimeout.current) clearTimeout(wheelSyncTimeout.current);
      if (speedTlRef.current) speedTlRef.current.kill();
      if (svgRef.current) gsap.killTweensOf(svgRef.current);
    };
  }, []);

  const getPathId = (fromIdx: number, toIdx: number) => {
    const pair = `${fromIdx}-${toIdx}`;
    const reversePair = `${toIdx}-${fromIdx}`;
    const map: Record<string, string> = {
        '0-1': '#path-0-1', '1-2': '#path-1-2', '2-3': '#path-1', '3-4': '#path-2',
        '4-5': '#path-3', '4-6': '#path-4', '6-7': '#path-5', '7-8': '#path-6',
        '7-9': '#path-7', '9-10': '#path-8', '10-11': '#path-9', '11-12': '#path-10',
    };
    if (map[pair]) return { id: map[pair], reverse: false };
    if (map[reversePair]) return { id: map[reversePair], reverse: true };
    return null;
  };

  // Handle travel animation between steps
  useEffect(() => {
    const activeTransition = activeTransitionRef.current;
    const fromIdx = activeTransition && activeTransition.to === currentStep
      ? activeTransition.from
      : prevStepRef.current;
    const toIdx = currentStep;

    if (!robotRef.current) return;

    const robotNode = robotRef.current;
    let preZoomTween: gsap.core.Tween | null = null;
    let travelTween: gsap.core.Tween | null = null;
    let energyEl: SVGPathElement | null = null;
    let cancelled = false;

    const cleanupTravelArtifacts = () => {
      setSpeedlinesActive(false);
      clearTravelMaskCircle(travelMaskStartRef);
      clearTravelMaskCircle(travelMaskEndRef);

      if (energyEl) {
        energyEl.style.transition = '';
        energyEl.style.strokeDasharray = '0 99999';
        energyEl.style.strokeDashoffset = '0';
        energyEl.style.opacity = '0';
      }

      if (travelEnergyHeadRef.current) {
        travelEnergyHeadRef.current.setAttribute("opacity", "0");
      }
    };

    if (fromIdx !== toIdx) {
      activeTransitionRef.current = { from: fromIdx, to: toIdx };
      const pathData = getPathId(fromIdx, toIdx);

      if (pathData) {
        const pathEl = document.querySelector(pathData.id) as SVGPathElement | null;
        const destStep = stepsData[toIdx];
        if (pathEl && destStep) {
          setIsTraveling(true);
          setSpeedlinesActive(false);
          gsap.killTweensOf(robotNode);
          if (svgRef.current) gsap.killTweensOf(svgRef.current);

          const PRE_ZOOM_DURATION = 0.35;
          const TRAVEL_DURATION = 3.35;
          const travelScale = CLOSE_VIEW_SCALE;
          const targetScale = CLOSE_VIEW_SCALE;
          const pathLength = pathEl.getTotalLength();
          const viewport = { width: window.innerWidth, height: window.innerHeight };
          const markers = getTravelPhaseMarkers(
            pathLength,
            TRAVEL_PATH_EDGE_PADDING,
            TRAVEL_HIDDEN_PATH_EDGE_PADDING,
            pathData.reverse,
            TRAVEL_SPEEDLINES_DELAY_RATIO,
          );
          const spawnPoint = pathEl.getPointAtLength(pathLength * markers.spawn);
          const startHeading = getPathHeading(pathEl, pathLength, markers.spawn, pathData.reverse);
          const revealProgressRatio = getTravelMarkerTimelineProgress(markers.reveal, markers);
          const speedlinesProgressRatio = getTravelMarkerTimelineProgress(markers.speedlines, markers);
          const hideProgressRatio = getTravelMarkerTimelineProgress(markers.hide, markers);
          const preTravelProgress = Math.max(0, Math.min(1, revealProgressRatio + 0.012));
          const progressState = { value: preTravelProgress };
          const focusBlendStart = getTravelAnimationProgressBetweenMarkers(markers.reveal, markers.hide, markers, 0.70);
          const focusBlendEnd = getTravelAnimationProgressBetweenMarkers(markers.hide, markers.settle, markers, 0.85);
          const scaleBlendStart = getTravelAnimationProgressBetweenMarkers(markers.reveal, markers.hide, markers, 0.75);
          const scaleBlendEnd = getTravelAnimationProgressBetweenMarkers(markers.hide, markers.settle, markers, 0.85);
          const approachBrakeStart = getTravelAnimationProgressBetweenMarkers(markers.reveal, markers.hide, markers, 0.85);
          const sourceStep = stepsData[fromIdx];
          const sourceFocusPoint = sourceStep
            ? { x: sourceStep.x, y: sourceStep.y }
            : null;
          const departTrackStart = revealProgressRatio;
          const departTrackEnd = revealProgressRatio + (speedlinesProgressRatio - revealProgressRatio) * 0.75;
          const destFocusPoint = { x: destStep.x, y: destStep.y };
          energyEl = document.querySelector(pathData.id + 'e') as SVGPathElement | null;
          if (energyEl) {
            energyEl.style.transition = 'none';
            energyEl.style.opacity = '1';
            energyEl.style.strokeDasharray = '0 99999';
            energyEl.style.strokeDashoffset = '0';
          }

          syncTravelMaskCircle(fromIdx, travelMaskStartRef);
          syncTravelMaskCircle(toIdx, travelMaskEndRef);

          if (robotContentRef.current) {
            gsap.set(robotContentRef.current, { scaleX: 1 });
          }

          const renderTravelFrame = (progress: number) => {
            const clampedProgress = Math.max(0, Math.min(1, progress));
            const motionProgress = clampedProgress;
            const pointProgress = getTravelPointProgress(markers.spawn, markers.settle, motionProgress);
            const phaseState = getTravelPhaseState(pointProgress, markers);
            const point = pathEl.getPointAtLength(pathLength * pointProgress);
            const heading = getPathHeading(pathEl, pathLength, pointProgress, pathData.reverse);
            const energyLength = Math.max(0.001, Math.min(pathLength, pathLength * pointProgress));
            const trackedPoint = {
              x: point.x,
              y: point.y - TRAVEL_ROBOT_PATH_OFFSET_Y,
            };
            const departBlend = getTravelBlendProgress(clampedProgress, departTrackStart, departTrackEnd);
            const cameraTrackPoint = sourceFocusPoint
              ? {
                  x: sourceFocusPoint.x + (trackedPoint.x - sourceFocusPoint.x) * departBlend,
                  y: sourceFocusPoint.y + (trackedPoint.y - sourceFocusPoint.y) * departBlend,
                }
              : trackedPoint;

            const robotOpacity = getTravelRobotOpacity(pointProgress, markers);
            setRobotPose(point.x, point.y, heading, robotOpacity);
            syncTravelMaskCircle(fromIdx, travelMaskStartRef);
            syncTravelMaskCircle(toIdx, travelMaskEndRef);
            setSpeedlinesActive(phaseState.speedlinesVisible);

            if (energyEl) {
              energyEl.style.strokeDasharray = `${energyLength} ${pathLength}`;
              energyEl.style.strokeDashoffset = '0';
            }

            if (travelEnergyHeadRef.current) {
              travelEnergyHeadRef.current.setAttribute("cx", `${point.x}`);
              travelEnergyHeadRef.current.setAttribute("cy", `${point.y}`);
              travelEnergyHeadRef.current.setAttribute("opacity", phaseState.robotVisible ? "1" : "0");
            }

            return getTravelCameraTransform({
              pathPoint: cameraTrackPoint,
              destinationPoint: destFocusPoint,
              viewport,
              progress: clampedProgress,
              travelScale,
              finalScale: targetScale,
              travelFocusOffsetX: TRAVEL_CAMERA_FOCUS_OFFSET_X,
              travelFocusOffsetY: TRAVEL_CAMERA_FOCUS_OFFSET_Y,
              sceneFocusOffsetX: STEP_SCENE_FOCUS_OFFSET_X,
              sceneFocusOffsetY: STEP_SCENE_FOCUS_OFFSET_Y,
              focusBlendStart,
              focusBlendEnd,
              scaleBlendStart,
              scaleBlendEnd,
            });
          };

          const preTravelCamera = renderTravelFrame(preTravelProgress);

          const spawnOpacity = getTravelRobotOpacity(markers.spawn, markers);
          setRobotPose(spawnPoint.x, spawnPoint.y, startHeading, spawnOpacity);

          const preZoomState = { ...currentTrans.current, motion: 0 };
          preZoomTween = gsap.to(preZoomState, {
            x: preTravelCamera.x,
            y: preTravelCamera.y,
            scale: preTravelCamera.scale,
            motion: preTravelProgress,
            duration: PRE_ZOOM_DURATION,
            ease: "none",
            onUpdate: () => {
              if (cancelled) return;
              renderTravelFrame(preZoomState.motion);
              applyTransformDirect(preZoomState);
            },
          });

          travelTween = gsap.to(progressState, {
            value: 1,
            duration: TRAVEL_DURATION,
            delay: PRE_ZOOM_DURATION,
            ease: "none",
            onUpdate: () => {
              if (cancelled) return;
              applyTransformDirect(renderTravelFrame(progressState.value));
            },
            onComplete: () => {
              if (cancelled) return;

              setSpeedlinesActive(false);
              robotNode.style.opacity = '0';

              const finalTransform = getCameraTransformForPoint(
                destFocusPoint,
                viewport,
                targetScale,
                STEP_SCENE_FOCUS_OFFSET_X,
                STEP_SCENE_FOCUS_OFFSET_Y,
              );
              cleanupTravelArtifacts();
              setIsTraveling(false);
              travelJustEndedRef.current = true;
              applyTransformDirect(finalTransform);
              prevStepRef.current = toIdx;
              activeTransitionRef.current = null;
              onTransformChange(finalTransform);
              onTravelComplete?.(toIdx);
            },
          });
        }
      } else {
        const step = stepsData[toIdx];
        if (step) {
          setRobotPose(step.x, step.y, 0, 0);
          const viewport = { width: window.innerWidth, height: window.innerHeight };
          const destTransform = getCameraTransformForPoint(
            { x: step.x, y: step.y }, viewport, CLOSE_VIEW_SCALE,
            STEP_SCENE_FOCUS_OFFSET_X, STEP_SCENE_FOCUS_OFFSET_Y
          );
          applyTransformDirect(destTransform);
          onTransformChange(destTransform);
          prevStepRef.current = toIdx;
          activeTransitionRef.current = null;
          onTravelComplete?.(toIdx);
        }
      }
    } else {
      const step = stepsData[toIdx];
      cleanupTravelArtifacts();
      if (step) {
        setRobotPose(step.x, step.y, 0, 0);
      }
      prevStepRef.current = toIdx;
      activeTransitionRef.current = null;
    }

    return () => {
      cancelled = true;
      preZoomTween?.kill();
      travelTween?.kill();
      setIsTraveling(false);
      cleanupTravelArtifacts();
      gsap.killTweensOf(robotNode);
    };
  }, [
    clearTravelMaskCircle,
    currentStep,
    onTravelComplete,
    stepsData,
    syncTravelMaskCircle,
  ]);

  const applyTransformDirect = useCallback((t: { x: number, y: number, scale: number }) => {
    currentTrans.current = t;
    if (!svgRef.current) return;
    gsap.set(svgRef.current, {
      x: t.x,
      y: t.y,
      scale: t.scale,
      transformOrigin: "0 0",
      overwrite: "auto"
    });
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('#info-panel') || target.closest('#controls') || target.closest('.timeline-node') || target.closest('.minimap-ui')) return;
    isDragging.current = true;
    hasDragged.current = false;
    startPos.current = { x: e.clientX, y: e.clientY };
    if (svgRef.current) gsap.killTweensOf(svgRef.current);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasDragged.current = true;

    const newT = { x: currentTrans.current.x + dx, y: currentTrans.current.y + dy, scale: currentTrans.current.scale };
    currentTrans.current = newT;
    startPos.current = { x: e.clientX, y: e.clientY };

    // Apply directly to DOM via GSAP (skip React state during drag for perf, use 'set' for zero lag)
    applyTransformDirect(newT);
  };

  const handleMouseUp = () => {
    if (isDragging.current) {
      isDragging.current = false;
      // Final sync to React state
      onTransformChange(currentTrans.current);

      // Snap to nearest node when zoomed in
      const t = currentTrans.current;
      if (t.scale > 0.5 && hasDragged.current) {
        const vpW = window.innerWidth;
        const vpH = window.innerHeight;
        // Convert viewport center to SVG coordinates
        // pixelX = (svgX + 1500) * scale + transX  =>  svgX = (vpCenterX - transX) / scale - 1500
        const svgCenterX = (vpW / 2 - t.x) / t.scale - 1500;
        const svgCenterY = (vpH / 2 - t.y) / t.scale;

        let closestIdx = -1;
        let closestDist = Infinity;
        const SNAP_THRESHOLD = 600; // SVG coordinate units

        stepsData.forEach((step, i) => {
          const dx = step.x - svgCenterX;
          const dy = step.y - svgCenterY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = i;
          }
        });

        if (closestIdx >= 0 && closestIdx !== currentStep && closestDist < SNAP_THRESHOLD) {
          onNodeActivate(closestIdx);
        }
      }
    }
  };

  const handleNodeClick = (index: number) => {
    if (hasDragged.current) return;
    onNodeClick(index);
  };

  const handleNodeActivate = (index: number) => {
    if (hasDragged.current) return;
    onNodeActivate(index);
  };

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (hasDragged.current) return;
    const target = e.target as HTMLElement;
    // Only close if we clicked directly on the background (svg or grid), not on a node or UI
    if (target.id === "tree-canvas" || target.id === "viewport" || target.tagName === "rect") {
      onClickBackground?.();
    }
  };

  const visualCurrentStep =
    isTraveling && activeTransitionRef.current
      ? activeTransitionRef.current.from
      : displayStep;

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!svgRef.current) return;

    const zoomFactor = e.deltaY > 0 ? 0.85 : 1.15;
    let newScale = currentTrans.current.scale * zoomFactor;
    if (newScale < 0.05) newScale = 0.05;
    if (newScale > 5.0) newScale = 5.0;

    const mx = e.clientX;
    const my = e.clientY;
    const scaleRatio = newScale / currentTrans.current.scale;
    const newTx = mx - (mx - currentTrans.current.x) * scaleRatio;
    const newTy = my - (my - currentTrans.current.y) * scaleRatio;
    const newT = { x: newTx, y: newTy, scale: newScale };

    currentTrans.current = newT;
    isWheeling.current = true;
    if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
    wheelTimeout.current = setTimeout(() => { isWheeling.current = false; }, 150);

    // Apply immediately to DOM for instant visual feedback
    gsap.to(svgRef.current, {
      x: newT.x,
      y: newT.y,
      scale: newT.scale,
      duration: 0.25,
      ease: "power2.out",
      overwrite: "auto",
      transformOrigin: "0 0"
    });

    // Debounce React state sync to prevent massive re-renders during zoom
    if (wheelSyncTimeout.current) clearTimeout(wheelSyncTimeout.current);
    wheelSyncTimeout.current = setTimeout(() => {
      onTransformChange(newT);
    }, 150);
  };

  return (
    <div id="viewport" className="w-screen h-screen absolute top-0 left-0 cursor-none"
      onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel} onClick={handleBackgroundClick}>
      <svg ref={svgRef} id="tree-canvas" viewBox="-2780 0 15280 4200" xmlns="http://www.w3.org/2000/svg"
        style={{ willChange: 'transform', contain: 'layout style', overflow: 'visible' }}
        className={`w-[15280px] h-[4200px] origin-top-left ${revealedSteps.has(visualCurrentStep) ? 'scene-focused' : ''}`}>

        <defs>
          <radialGradient id="glow-blue" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#00F0FF" stopOpacity="0.2" /><stop offset="100%" stopColor="#00F0FF" stopOpacity="0" /></radialGradient>
          <radialGradient id="glow-red" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#FF0055" stopOpacity="0.2" /><stop offset="100%" stopColor="#FF0055" stopOpacity="0" /></radialGradient>
          <filter id="glow-f"><feMerge><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="explosion-f"><feMerge><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <linearGradient id="fire-g" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#FF5500" /><stop offset="50%" stopColor="#FFD700" /><stop offset="100%" stopColor="#FFF" stopOpacity="0.6" /></linearGradient>
          <linearGradient id="skin-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C19A6B" /><stop offset="100%" stopColor="#A0784C" /></linearGradient>
          <mask
            id="travel-robot-occlusion-mask"
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            x="-6000"
            y="-2000"
            width="32000"
            height="10000"
          >
            <rect x="-6000" y="-2000" width="32000" height="10000" fill="white" />
            <circle ref={travelMaskStartRef} cx="0" cy="0" r="0" fill="black" />
            <circle ref={travelMaskEndRef} cx="0" cy="0" r="0" fill="black" />
          </mask>
        </defs>

        {/* ═══════════════ DIAGONAL BRANCH PATHS ═══════════════ */}
        <g id="paths-bg">
          {displayStep < 1 && <path d="M -2880 4040 C -2184 4000 -1336 3660 -640 3620" className="branch-bg" />}
          {displayStep < 2 && <path d="M -640 3620 C 56 3580 904 3240 1600 3200" className="branch-bg" />}
          {displayStep < 3 && <path d="M 1600 3200 C 2496 3160 2944 2840 3840 2800" className="branch-bg" />}
          {displayStep < 4 && <path d="M 3840 2800 C 4736 2760 5184 2440 6080 2400" className="branch-bg" />}
          {displayStep < 5 && <path d="M 6080 2400 C 6592 2450 6848 2850 7360 2900" className="branch-bg" />}
          {displayStep < 6 && <path d="M 6080 2400 C 6976 2360 7424 2040 8320 2000" className="branch-bg" />}
          {displayStep < 7 && <path d="M 8320 2000 C 9216 1960 9664 1640 10560 1600" className="branch-bg" />}
          {displayStep < 8 && <path d="M 10560 1600 C 11072 1650 11328 2050 11840 2100" className="branch-bg" />}
          {displayStep < 9 && <path d="M 10560 1600 C 11456 1560 11904 1240 12800 1200" className="branch-bg" />}
          {displayStep < 10 && <path d="M 12800 1200 C 13696 1160 14144 840 15040 800" className="branch-bg" />}
          {displayStep < 11 && <path d="M 15040 800 C 15936 760 16384 440 17280 400" className="branch-bg" />}
          {displayStep < 12 && <path d="M 17280 400 C 18176 360 18624 40 19520 0" className="branch-bg" />}
        </g>
        <g id="paths-fg">
          <path id="path-0-1" d="M -2880 4040 C -2184 4000 -1336 3660 -640 3620" className={`branch-active ${displayStep >= 1 ? 'drawn' : ''}`} />
          <path id="path-0-1e" d="M -2880 4040 C -2184 4000 -1336 3660 -640 3620" className="branch-energy" />
          <path id="path-1-2" d="M -640 3620 C 56 3580 904 3240 1600 3200" className={`branch-active ${displayStep >= 2 ? 'drawn' : ''}`} />
          <path id="path-1-2e" d="M -640 3620 C 56 3580 904 3240 1600 3200" className="branch-energy" />
          <path id="path-1" d="M 1600 3200 C 2496 3160 2944 2840 3840 2800" className={`branch-active ${displayStep >= 3 ? 'drawn' : ''}`} />
          <path id="path-1e" d="M 1600 3200 C 2496 3160 2944 2840 3840 2800" className="branch-energy" />
          <path id="path-2" d="M 3840 2800 C 4736 2760 5184 2440 6080 2400" className={`branch-active ${displayStep >= 4 ? 'drawn' : ''}`} />
          <path id="path-2e" d="M 3840 2800 C 4736 2760 5184 2440 6080 2400" className="branch-energy" />
          <path id="path-3" d="M 6080 2400 C 6592 2450 6848 2850 7360 2900" className={`branch-dead ${displayStep >= 5 ? 'drawn' : ''}`} />
          <path id="path-3e" d="M 6080 2400 C 6592 2450 6848 2850 7360 2900" className="branch-energy dead-energy" />
          <path id="path-4" d="M 6080 2400 C 6976 2360 7424 2040 8320 2000" className={`branch-active ${displayStep >= 6 ? 'drawn' : ''}`} />
          <path id="path-4e" d="M 6080 2400 C 6976 2360 7424 2040 8320 2000" className="branch-energy" />
          <path id="path-5" d="M 8320 2000 C 9216 1960 9664 1640 10560 1600" className={`branch-active ${displayStep >= 7 ? 'drawn' : ''}`} />
          <path id="path-5e" d="M 8320 2000 C 9216 1960 9664 1640 10560 1600" className="branch-energy" />
          <path id="path-6" d="M 10560 1600 C 11072 1650 11328 2050 11840 2100" className={`branch-dead ${displayStep >= 8 ? 'drawn' : ''}`} />
          <path id="path-6e" d="M 10560 1600 C 11072 1650 11328 2050 11840 2100" className="branch-energy dead-energy" />
          <path id="path-7" d="M 10560 1600 C 11456 1560 11904 1240 12800 1200" className={`branch-active ${displayStep >= 9 ? 'drawn' : ''}`} />
          <path id="path-7e" d="M 10560 1600 C 11456 1560 11904 1240 12800 1200" className="branch-energy" />
          <path id="path-8" d="M 12800 1200 C 13696 1160 14144 840 15040 800" className={`branch-active ${displayStep >= 10 ? 'drawn' : ''}`} />
          <path id="path-8e" d="M 12800 1200 C 13696 1160 14144 840 15040 800" className="branch-energy" />
          <path id="path-9" d="M 15040 800 C 15936 760 16384 440 17280 400" className={`branch-active ${displayStep >= 11 ? 'drawn' : ''}`} />
          <path id="path-9e" d="M 15040 800 C 15936 760 16384 440 17280 400" className="branch-energy" />
          <path id="path-10" d="M 17280 400 C 18176 360 18624 40 19520 0" className={`branch-active ${displayStep >= 12 ? 'drawn' : ''}`} />
          <path id="path-10e" d="M 17280 400 C 18176 360 18624 40 19520 0" className="branch-energy" />
        </g>
        <circle
          ref={travelEnergyHeadRef}
          cx="0"
          cy="0"
          r="15"
          fill="#B0F0FF"
          opacity="0"
          style={{
            pointerEvents: 'none',
            filter: isLite ? 'none' : 'blur(0.8px) drop-shadow(0 0 8px rgba(139,248,255,0.92)) drop-shadow(0 0 16px rgba(0,240,255,0.42))',
          }}
        />


        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 0 : BIG BANG — Naissance de l'Univers                         */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-0" className={`node-group unlocked ${visualCurrentStep === 0 ? 'active-now' : ''}`} transform="translate(-2880, 4040)" onClick={() => handleNodeClick(0)}>
          <circle cx="0" cy="0" r="200" fill="url(#glow-blue)" pointerEvents="none" />
          <circle className="node-ring" r="55" stroke="#A855F7" />
          <circle className="node-core" r="24" fill="#030816" stroke="#A855F7" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(0); }} style={{ cursor: 'pointer' }} />
          <circle cx="0" cy="-90" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -80)" className="char-idle" style={{ opacity: revealedSteps.has(0) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(0) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 0) { e.stopPropagation(); onReplayAnimation?.(0); } }}>
            {/* Explosion cosmique */}
            <circle cx="0" cy="0" r="60" fill="#A855F7" opacity="0.15" filter="url(#glow-f)">
              <animate attributeName="r" values="30;60;50;65;55" dur="3s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.1;0.2;0.15;0.25;0.1" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle cx="0" cy="0" r="25" fill="#FFD700" opacity="0.3" filter="url(#glow-f)">
              <animate attributeName="r" values="15;30;20;35;15" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="0" cy="0" r="8" fill="#FFF" opacity="0.8" filter="url(#glow-f)" />
            {/* Rayons d'expansion */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <line key={`ray-${i}`}
                x1="0" y1="0"
                x2={Math.cos(angle * Math.PI / 180) * 80}
                y2={Math.sin(angle * Math.PI / 180) * 80}
                stroke="#A855F7" strokeWidth="1" opacity="0.3" strokeDasharray="4 8">
                <animate attributeName="stroke-dashoffset" values="0;-50" dur={`${1.5 + i * 0.2}s`} repeatCount="indefinite" />
              </line>
            ))}
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 1 : SYSTÈME SOLAIRE — Formation planétaire                    */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-1" className={`node-group ${revealedSteps.has(1) ? 'unlocked' : ''} ${visualCurrentStep === 1 ? 'active-now' : ''}`} transform="translate(-640, 3620)" onClick={() => handleNodeClick(1)}>
          <circle cx="0" cy="0" r="180" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(1) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="52" stroke="#FFD700" style={{ opacity: revealedSteps.has(1) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#FFD700" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(1); }} style={{ cursor: 'pointer' }} />
          <circle cx="0" cy="-70" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -60)" className="char-idle" style={{ opacity: revealedSteps.has(1) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(1) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 1) { e.stopPropagation(); onReplayAnimation?.(1); } }}>
            {/* Soleil central */}
            <circle cx="0" cy="0" r="25" fill="#FFD700" opacity="0.6" filter="url(#glow-f)">
              <animate attributeName="r" values="22;28;25" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="0" cy="0" r="12" fill="#FFF" opacity="0.5" />
            {/* Orbites */}
            {[35, 50, 65].map((r, i) => (
              <circle key={`orbit-${i}`} cx="0" cy="0" r={r} fill="none" stroke="rgba(255,215,0,0.2)" strokeWidth="0.5" strokeDasharray="3 5" />
            ))}
            {/* Planètes */}
            <circle cx="35" cy="0" r="3" fill="#60A5FA">
              <animateTransform attributeName="transform" type="rotate" values="0 0 0; 360 0 0" dur="4s" repeatCount="indefinite" />
            </circle>
            <circle cx="0" cy="-50" r="5" fill="#00F0FF">
              <animateTransform attributeName="transform" type="rotate" values="0 0 0; 360 0 0" dur="8s" repeatCount="indefinite" />
            </circle>
            <circle cx="-65" cy="0" r="4" fill="#FF6B6B">
              <animateTransform attributeName="transform" type="rotate" values="0 0 0; 360 0 0" dur="12s" repeatCount="indefinite" />
            </circle>
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 2 : IMPACT DE THÉIA — Cinematic space collision              */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-2" className={`node-group ${revealedSteps.has(2) ? 'unlocked' : ''} ${visualCurrentStep === 2 ? 'active-now' : ''}`} transform="translate(1600, 3200)" onClick={() => handleNodeClick(2)}>
          <circle cx="0" cy="0" r="180" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(2) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle
            cx="0"
            cy="-10"
            r="190"
            fill="#020611"
            style={{
              filter: isLite ? 'none' : 'blur(24px)',
              opacity: 0.95,
            }}
            pointerEvents="none"
          />
          <circle className="node-ring" r="52" stroke="#00F0FF" style={{ opacity: revealedSteps.has(2) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(2); }} style={{ cursor: 'pointer' }} />

        </g>

        {/* ======== THEIA CINEMATIC (3 ACTS) ======== */}
        <g style={{ opacity: 1, pointerEvents: 'auto' }} transform="translate(1600, 3200)" id="theia-cinematic-layer">
          <TheiaCinematic
            onComplete={() => {
              console.log('Theia cinematic complete');
            }}
            activationKey={activationKey}
            onReplay={onReplayTheia}
          />
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 1 : TOUMAÏ — L'Aube de la Bipédie (Diorama SVG Qualité Pro)    */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-3" className={`node-group ${revealedSteps.has(3) ? 'unlocked' : ''} ${visualCurrentStep === 3 ? 'active-now' : ''}`} transform="translate(3840, 2800)" onClick={() => handleNodeClick(3)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(3) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(3) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(3); }} style={{ cursor: 'pointer' }} />

          {/* Contenu SVG Masqué par défaut (Révélé au clic) */}
          <circle cx="0" cy="-90" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -80)" className="char-idle" style={{ opacity: revealedSteps.has(3) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(3) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 3) { e.stopPropagation(); onReplayAnimation?.(3); } }}>

            {/* --- DÉCOR : Arbre et Savane --- */}
            <path d="M -90 40 Q 0 50 90 40 L 90 60 L -90 60 Z" fill="#2E4A22" /> {/* Sol d'herbe sombre */}

            {/* Tronc d'arbre courbé */}
            <path d="M -60 40 Q -50 -20 -10 -60 L -5 -55 Q -40 -15 -45 40 Z" fill="#4A3424" />
            <path d="M -50 -30 Q -20 -40 20 -45 L 20 -40 Q -15 -35 -45 -25 Z" fill="#3D291D" /> {/* Branche */}

            {/* Feuillage stylisé (Flat Design) */}
            <circle cx="-10" cy="-65" r="25" fill="#385C2A" />
            <circle cx="15" cy="-80" r="30" fill="#2B4D1F" />
            <circle cx="35" cy="-55" r="20" fill="#456B34" />
            <circle cx="-30" cy="-85" r="22" fill="#1C3814" />

            {/* --- PERSONNAGE : TOUMAÏ (Sahelanthropus) --- */}
            {/* L'animation GSAP/CSS va le faire se redresser lentement */}
            <g id="toumai-character">
              <animateTransform id="anim-3" attributeName="transform" type="translate" values="-10 20; -5 10; 0 -5" dur="3s" begin="indefinite" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1; 0.4 0 0.2 1" />

              {/* Ombre portée dynamique sous lui */}
              <ellipse cx="0" cy="40" rx="20" ry="5" fill="#15260F" opacity="0.6">
                <animate attributeName="rx" values="25; 18; 15" dur="3s" begin="anim-3.begin" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1; 0.4 0 0.2 1" />
              </ellipse>

              {/* Buste / Dos velu */}
              <path d="M -15 15 Q 0 -10 15 15 Q 0 25 -15 15 Z" fill="#2E1A11">
                <animateTransform attributeName="transform" type="rotate" values="-40; -20; 0" dur="3s" begin="anim-3.begin" fill="freeze" />
              </path>

              {/* Bras gauche (en appui au sol puis se lève) */}
              <path d="M -10 5 Q -20 20 -15 35" fill="none" stroke="#25140D" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M -10 5 Q -20 20 -15 35; M -10 5 Q -25 15 -10 40; M -10 5 Q -20 15 -10 25" dur="3s" begin="anim-3.begin" fill="freeze" />
              </path>

              {/* Jambes (Arquées puis s'étendent) */}
              {/* Jambe Arrière */}
              <path d="M 5 15 Q -5 30 0 40" fill="none" stroke="#1A0E09" strokeWidth="8" strokeLinecap="round">
                <animate attributeName="d" values="M 5 15 Q -5 30 0 40; M 5 15 Q 5 30 5 45; M 5 15 Q 10 30 5 45" dur="3s" begin="anim-3.begin" fill="freeze" />
              </path>
              {/* Jambe Avant */}
              <path d="M -5 15 Q -15 30 -5 40" fill="none" stroke="#2E1A11" strokeWidth="8" strokeLinecap="round">
                <animate attributeName="d" values="M -5 15 Q -15 30 -5 40; M -5 15 Q -5 30 -5 45; M -5 15 Q -5 30 -5 45" dur="3s" begin="anim-3.begin" fill="freeze" />
              </path>

              {/* Tête & Visage robuste */}
              <g>
                <animateTransform attributeName="transform" type="rotate" values="30; 10; 0" dur="3s" begin="anim-3.begin" fill="freeze" />
                <animateTransform attributeName="transform" type="translate" values="-15 -5; -8 -8; 0 -10" dur="3s" begin="anim-3.begin" fill="freeze" additive="sum" />

                {/* Crâne étiré vers l'arrière */}
                <ellipse cx="2" cy="-5" rx="14" ry="10" fill="#2E1A11" />
                {/* Museau prognathe */}
                <ellipse cx="10" cy="2" rx="8" ry="6" fill="#4A2E1F" />
                {/* Arcade sourcilière proéminente */}
                <path d="M 2 -4 Q 10 -6 18 -2" fill="none" stroke="#1A0E09" strokeWidth="3" strokeLinecap="round" />
                {/* Œil d'éveil */}
                <circle cx="10" cy="-1" r="2" fill="#FFF" />
                <circle cx="11" cy="-1" r="1" fill="#000" />
              </g>

              {/* Bras droit (se soulève avec curiosité) */}
              <path d="M 5 5 Q 15 20 25 35" fill="none" stroke="#382218" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M 5 5 Q 15 20 25 35; M 5 5 Q 25 20 20 30; M 5 5 Q 30 0 25 -10" dur="3s" begin="anim-3.begin" fill="freeze" />
              </path>
            </g>

            {/* Effet : Rayon de lumière céleste soulignant l'éveil (apparaît à la fin) */}
            <polygon points="-20,-100 40,-100 20,60 -40,60" fill="url(#glow-blue)" opacity="0">
              <animate attributeName="opacity" values="0;0;0.1;0.3" dur="4s" begin="anim-3.begin" fill="freeze" />
            </polygon>

            <text x="35" y="-10" fill="#00F0FF" className="fx-text" opacity="0" fontSize="14">
              [ Premier pas... ]
              <animate attributeName="opacity" values="0;0;0;1" dur="3.5s" begin="anim-3.begin" fill="freeze" />
            </text>
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 2 : LUCY — Australopithèque (Diorama SVG Qualité Pro)          */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-4" className={`node-group ${revealedSteps.has(4) ? 'unlocked' : ''} ${visualCurrentStep === 4 ? 'active-now' : ''}`} transform="translate(6080, 2400)" onClick={() => handleNodeClick(4)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(4) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(4) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(4); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-90" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -80)" className="char-idle" style={{ opacity: revealedSteps.has(4) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(4) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 4) { e.stopPropagation(); onReplayAnimation?.(4); } }}>

            {/* --- DÉCOR : Aride & Rocheux (Hadar, Ethiopie) --- */}
            {/* Sol */}
            <path d="M -90 40 Q 0 45 90 40 L 90 60 L -90 60 Z" fill="#755B3D" />
            <path d="M -60 45 Q 10 52 70 45 L 70 60 L -60 60 Z" fill="#5A4329" />

            {/* Rochers en background */}
            <path d="M -80 40 L -60 10 L -40 25 L -20 15 L 0 40 Z" fill="#8B6A47" />
            <path d="M 30 40 L 50 20 L 80 40 Z" fill="#6B4D31" />
            {/* Poussière au vent */}
            <circle cx="-50" cy="0" r="1" fill="#D2B48C" opacity="0.6"><animateTransform attributeName="transform" type="translate" values="0 0; 120 -20" dur="4s" repeatCount="indefinite" /></circle>
            <circle cx="20" cy="-10" r="1.5" fill="#D2B48C" opacity="0.4"><animateTransform attributeName="transform" type="translate" values="0 0; 90 -10" dur="3s" repeatCount="indefinite" /></circle>

            {/* --- PERSONNAGE : LUCY --- */}
            <g id="lucy-character">
              {/* Ombre portée */}
              <ellipse cx="0" cy="40" rx="18" ry="4" fill="#3D291D" opacity="0.7">
                <animate attributeName="cx" values="0; -5; 0; 5; 0" dur="2.4s" repeatCount="indefinite" />
              </ellipse>

              {/* Animation globale de marche chaloupée (balancement) */}
              <animateTransform id="anim-4" attributeName="transform" type="rotate" values="-5; 5; -5" dur="2.4s" begin="indefinite" fill="freeze" repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0; 0 -4; 0 0" dur="2.4s" begin="anim-4.begin" fill="freeze" repeatCount="indefinite" additive="sum" />

              {/* Buste penché en avant */}
              <path d="M -15 0 Q 0 -15 15 -5 Q 12 15 -12 20 Z" fill="#523221" />
              <ellipse cx="0" cy="5" rx="8" ry="12" fill="#6B4330" opacity="0.5" />

              {/* Jambe Arrière (Droite) */}
              <path d="M 0 15 Q 15 30 5 40" fill="none" stroke="#3D2316" strokeWidth="8" strokeLinecap="round">
                <animate attributeName="d" values="M 0 15 Q 15 30 5 40; M 0 15 Q -5 30 -10 40; M 0 15 Q 15 30 5 40" dur="2.4s" begin="anim-2.begin" fill="freeze" repeatCount="indefinite" />
              </path>

              {/* Jambe Avant (Gauche) */}
              <path d="M -5 15 Q -20 25 -10 40" fill="none" stroke="#523221" strokeWidth="8" strokeLinecap="round">
                <animate attributeName="d" values="M -5 15 Q -20 25 -10 40; M -5 15 Q 10 25 5 40; M -5 15 Q -20 25 -10 40" dur="2.4s" begin="anim-2.begin" fill="freeze" repeatCount="indefinite" />
              </path>

              {/* Bras Droit (en arrière, équilibre) */}
              <path d="M 10 -5 Q 25 10 30 25" fill="none" stroke="#3D2316" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M 10 -5 Q 25 10 30 25; M 10 -5 Q 15 10 0 25; M 10 -5 Q 25 10 30 25" dur="2.4s" begin="anim-2.begin" fill="freeze" repeatCount="indefinite" />
              </path>

              {/* Bras Gauche (en avant, tient une racine) */}
              <path d="M -10 -5 Q -25 5 -20 20" fill="none" stroke="#523221" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M -10 -5 Q -25 5 -20 20; M -10 -5 Q -5 15 15 25; M -10 -5 Q -25 5 -20 20" dur="2.4s" begin="anim-2.begin" fill="freeze" repeatCount="indefinite" />
              </path>
              {/* Racine tenue (suit la main gauche approchée) */}
              <path d="M -22 18 Q -28 25 -32 20" fill="none" stroke="#A67B5B" strokeWidth="3" strokeLinecap="round">
                <animate attributeName="d" values="M -22 18 Q -28 25 -32 20; M 13 23 Q 18 30 25 35; M -22 18 Q -28 25 -32 20" dur="2.4s" begin="anim-2.begin" fill="freeze" repeatCount="indefinite" />
              </path>

              {/* Tête */}
              <g>
                <animateTransform attributeName="transform" type="rotate" values="5; -5; 5" dur="2.4s" begin="anim-2.begin" fill="freeze" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values="-18 -20" additive="sum" />
                {/* Crâne de face mais penché */}
                <circle cx="12" cy="5" r="14" fill="#523221" />
                {/* Bourrelet sus-orbitaire */}
                <rect x="2" y="-2" width="20" height="6" fill="#3D2316" rx="3" />
                {/* Mâchoire avancée */}
                <path d="M 6 15 Q 12 24 18 15 Z" fill="#6B4330" />
                {/* Yeux */}
                <circle cx="7" cy="4" r="2" fill="#FFF" />
                <circle cx="17" cy="4" r="2" fill="#FFF" />
                <circle cx="6" cy="4" r="1" fill="#000" />
                <circle cx="16" cy="4" r="1" fill="#000" />
              </g>
            </g>

            {/* Particules de chaleur montantes (Désert de l'Afar) */}
            <g fill="#FFF" opacity="0.1">
              <circle cx="-50" cy="50" r="4"><animate attributeName="cy" values="50; -50" dur="3s" repeatCount="indefinite" /></circle>
              <circle cx="10" cy="40" r="3"><animate attributeName="cy" values="40; -60" dur="4s" repeatCount="indefinite" begin="1s" /></circle>
              <circle cx="60" cy="50" r="5"><animate attributeName="cy" values="50; -40" dur="2.5s" repeatCount="indefinite" begin="2s" /></circle>
            </g>
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 3 : PARANTHROPE — L'Impasse (Diorama SVG Qualité Pro)          */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-5" className={`node-group ${revealedSteps.has(5) ? 'unlocked' : ''} is-dead ${visualCurrentStep === 5 ? 'active-now' : ''}`} transform="translate(7360, 2900)" onClick={() => handleNodeClick(5)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-red)" pointerEvents="none" style={{ opacity: revealedSteps.has(5) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#FF0055" style={{ opacity: revealedSteps.has(5) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#FF0055" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(5); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-90" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -80)" className="char-idle" style={{ opacity: revealedSteps.has(5) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(5) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 5) { e.stopPropagation(); onReplayAnimation?.(5); } }}>

            {/* --- DÉCOR : Forêt très dense / Impasse écologique --- */}
            {/* Sol */}
            <path d="M -90 40 Q 0 35 90 40 L 90 60 L -90 60 Z" fill="#1C3018" />
            <path d="M -60 45 Q 10 40 70 45 L 70 60 L -60 60 Z" fill="#12240E" />

            {/* Buissons épineux (Trop d'adaptation) */}
            <circle cx="-45" cy="40" r="20" fill="#203E19" />
            <circle cx="-25" cy="50" r="15" fill="#172E11" />
            <path d="M -50 20 L -40 30 M -35 15 L -30 25 M -60 30 L -50 35" stroke="#4A653F" strokeWidth="2" strokeLinecap="round" />

            <circle cx="55" cy="45" r="25" fill="#1B3514" />
            <circle cx="75" cy="55" r="18" fill="#11240D" />

            {/* Branches mortes encadrantes (Impasse) */}
            <path d="M -90 -50 Q -50 -30 -30 10 L -40 10 Q -60 -20 -90 -40 Z" fill="#2E1C12" />
            <path d="M 90 -40 Q 60 -30 40 20 L 50 20 Q 70 -20 90 -30 Z" fill="#24150D" />

            {/* --- PERSONNAGE : PARANTHROPE (Robuste) --- */}
            {/* Crâne de type Gorille, Crête Sagittale, Mâchoires immenses */}
            <g id="paranthropus-character">
              {/* Ombre portée */}
              <ellipse cx="0" cy="40" rx="28" ry="6" fill="#0A1408" opacity="0.8">
                <animate attributeName="rx" values="28; 26; 28" dur="1.5s" repeatCount="indefinite" />
              </ellipse>

              <animateTransform id="anim-5" attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="1.5s" begin="indefinite" fill="freeze" repeatCount="indefinite" />

              {/* Buste hyper trapu */}
              <rect x="-24" y="-20" width="48" height="40" fill="#3A251B" rx="10" />
              <path d="M -20 -20 Q 0 -10 20 -20 Q 24 20 0 20 Q -24 20 -20 -20 Z" fill="#4B3125" />

              {/* Ventre arrondi de végétarien */}
              <ellipse cx="0" cy="15" rx="18" ry="12" fill="#523528" opacity="0.4" />

              {/* Jambes courtes et trapues */}
              <path d="M -10 20 Q -15 30 -20 40" fill="none" stroke="#251610" strokeWidth="12" strokeLinecap="round" />
              <path d="M 10 20 Q 15 30 20 40" fill="none" stroke="#251610" strokeWidth="12" strokeLinecap="round" />
              {/* Pieds */}
              <ellipse cx="-22" cy="42" rx="6" ry="3" fill="#1A0E0A" />
              <ellipse cx="22" cy="42" rx="6" ry="3" fill="#1A0E0A" />

              {/* Bras énormes reposant au sol */}
              <path d="M -22 -10 Q -35 15 -25 40" fill="none" stroke="#3A251B" strokeWidth="10" strokeLinecap="round" />
              <path d="M 22 -10 Q 35 15 25 40" fill="none" stroke="#3A251B" strokeWidth="10" strokeLinecap="round" />

              {/* Tête massive — La Spécialisation Extrême */}
              <g>
                <animateTransform attributeName="transform" type="rotate" values="2; -2; 2" dur="1.5s" begin="anim-5.begin" fill="freeze" repeatCount="indefinite" />

                {/* Crâne de face très large */}
                <ellipse cx="0" cy="-35" rx="18" ry="22" fill="#4B3125" />

                {/* Crête Sagittale (Attache des muscles de la mâchoire) */}
                <path d="M -5 -55 Q 0 -65 5 -55 Z" fill="#3A251B" />

                {/* Arcade sourcilière formant une visière continue (Torus) */}
                <rect x="-14" y="-40" width="28" height="6" fill="#251610" rx="3" />

                {/* Petits yeux enfoncés */}
                <circle cx="-7" cy="-34" r="1.5" fill="#FFF" />
                <circle cx="7" cy="-34" r="1.5" fill="#FFF" />
                <circle cx="-7" cy="-34" r="0.8" fill="#000" />
                <circle cx="7" cy="-34" r="0.8" fill="#000" />

                {/* Mâchoire et zygomatiques colossaux */}
                <ellipse cx="-16" cy="-22" rx="5" ry="8" fill="#5D3A2C" /> {/* Pommette G */}
                <ellipse cx="16" cy="-22" rx="5" ry="8" fill="#5D3A2C" /> {/* Pommette D */}

                {/* Animation: Mâchoire qui broie (Chewing) */}
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0 0; 0 3; 0 0; -2 1; 2 1; 0 0" dur="1.5s" begin="anim-5.begin" fill="freeze" repeatCount="indefinite" />
                  <path d="M -14 -20 Q 0 -10 14 -20 L 10 -10 Q 0 -5 -10 -10 Z" fill="#3A251B" />
                  <path d="M -8 -17 Q 0 -16 8 -17" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>
            </g>

            {/* Action Extérieure : Bruit de craquement sourd (Texte qui vibre faiblement) */}
            <text x="-35" y="-70" fill="#FF0055" className="fx-text" opacity="0" fontSize="18">
              * CRUNCH ! *
              <animate attributeName="opacity" values="0;1;1;0" dur="1.5s" begin="anim-5.begin" fill="freeze" repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 0; 2 2; -2 0; 1 -2; 0 0" dur="0.2s" begin="anim-5.begin" fill="freeze" repeatCount="indefinite" additive="sum" />
            </text>
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 4 : HOMO ERECTUS — Friction fire with growing flame          */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 4 : HOMO ERECTUS — La Maîtrise du Feu (Diorama SVG Pro)        */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-6" className={`node-group ${revealedSteps.has(6) ? 'unlocked' : ''} ${visualCurrentStep === 6 ? 'active-now' : ''}`} transform="translate(8320, 2000)" onClick={() => handleNodeClick(6)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(6) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(6) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(6); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-95" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -85)" className="char-idle" style={{ opacity: revealedSteps.has(6) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(6) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 6) { e.stopPropagation(); onReplayAnimation?.(6); } }}>

            {/* --- DÉCOR : Grotte ou Campement nocturne --- */}
            {/* Arrière-plan sombre (Nuit) */}
            <path d="M -100 45 Q 0 40 100 45 L 100 -120 L -100 -120 Z" fill="#0A0F1A" />

            {/* Voûte de la grotte */}
            <path d="M -100 -120 Q -40 -60 0 -90 Q 60 -70 100 -120 L 100 45 L -100 45 Z" fill="#152033" />
            <path d="M -100 -120 Q -50 -40 0 -70 Q 50 -50 100 -120 L -100 -120 Z" fill="#0F172A" />

            {/* Sol rocheux */}
            <path d="M -100 45 Q 0 35 100 45 L 100 65 L -100 65 Z" fill="#1A202C" />
            <path d="M -60 45 Q -20 50 30 42 L 50 65 L -80 65 Z" fill="#2D3748" />

            {/* --- LE FEU ET SON ÉCLAIRAGE (Dynamique) --- */}
            {/* Halo lumineux qui grandit avec le feu */}
            <circle cx="20" cy="35" r="5" fill="#FF7B00" opacity="0" filter="url(#glow-f)">
              <animate attributeName="opacity" values="0;0;0;0.5;0.8;0.6" dur="3s" begin="anim-6.begin" fill="freeze" />
              <animate attributeName="r" values="5;5;5;30;60;55" dur="3s" begin="anim-6.begin" fill="freeze" />
            </circle>

            <circle cx="20" cy="35" r="2" fill="#FFD700" opacity="0" filter="url(#glow-f)">
              <animate attributeName="opacity" values="0;0;0;0;0.5;0.9" dur="3s" begin="anim-6.begin" fill="freeze" />
              <animate attributeName="r" values="2;2;2;2;20;40" dur="3s" begin="anim-6.begin" fill="freeze" />
            </circle>

            {/* Foyer (Brindilles et pierres) */}
            <g transform="translate(20, 42)">
              <ellipse cx="0" cy="5" rx="18" ry="6" fill="#1A202C" />
              <circle cx="-12" cy="4" r="4" fill="#4A5568" />
              <circle cx="12" cy="5" r="5" fill="#2D3748" />
              <circle cx="0" cy="8" r="4" fill="#718096" />
              {/* Bois mort */}
              <line x1="-8" y1="2" x2="8" y2="-2" stroke="#4A3424" strokeWidth="3" strokeLinecap="round" />
              <line x1="6" y1="4" x2="-6" y2="-4" stroke="#3D291D" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* --- PERSONNAGE : HOMO ERECTUS --- */}
            {/* Silhouette plus élancée, bassin fin, jambes longues */}
            <g id="erectus-character">
              {/* Ombre portée du personnage (s'allonge avec la lumière du feu) */}
              <ellipse cx="-20" cy="45" rx="20" ry="4" fill="#000" opacity="0.6">
                <animate attributeName="rx" values="20; 20; 20; 35; 45; 40" dur="3s" begin="anim-6.begin" fill="freeze" />
                <animate attributeName="cx" values="-20; -20; -20; -30; -40; -35" dur="3s" begin="anim-6.begin" fill="freeze" />
              </ellipse>

              <animateTransform id="anim-6" attributeName="transform" type="translate" values="0 0" dur="3s" begin="indefinite" fill="freeze" />

              {/* Buste redressé et musclé */}
              <path d="M -25 -5 Q -15 -20 -5 -5 L -5 20 Q -15 25 -25 20 Z" fill="#6B4A3A" />
              {/* Pectoraux et abdos dessinés (Silhouette moderne) */}
              <ellipse cx="-15" cy="0" rx="8" ry="12" fill="#805A47" opacity="0.5" />

              {/* Jambe Arrière (Pliée, accroupi ou fente) */}
              <path d="M -15 20 L -25 35 L -15 45" fill="none" stroke="#4A3328" strokeWidth="8" strokeLinecap="round" />

              {/* Jambe Avant (Genou à terre) */}
              <path d="M -5 20 L 5 35 L -5 45" fill="none" stroke="#6B4A3A" strokeWidth="8" strokeLinecap="round" />
              {/* Pieds */}
              <path d="M -15 45 L -5 48" stroke="#3A281F" strokeWidth="5" strokeLinecap="round" />
              <path d="M -5 45 L 8 45" stroke="#4A3328" strokeWidth="5" strokeLinecap="round" />

              {/* Bras Droit (en arrière, donne l'élan) */}
              <path d="M -5 -5 L 10 5" fill="none" stroke="#4A3328" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M -5 -5 L 10 5; M -5 -5 L 2 5; M -5 -5 L 10 5; M -5 -5 L 2 5" dur="0.8s" begin="anim-6.begin" repeatCount="3" />
                <animate attributeName="d" values="M -5 -5 L 10 5; M -5 -5 L -10 10; M -5 -5 L -5 20" dur="0.6s" begin="anim-6.begin+2.4s" fill="freeze" />
              </path>

              {/* Tête (Plus ronde, front fuyant mais moins que Lucy) */}
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0; 2 1; 0 0; 2 1; 0 0" dur="0.4s" begin="anim-6.begin" repeatCount="6" additive="sum" />

                {/* Crâne */}
                <circle cx="-15" cy="-25" r="14" fill="#6B4A3A" />
                {/* Chignon occipital (bosse à l'arrière) */}
                <ellipse cx="-25" cy="-22" rx="6" ry="10" fill="#6B4A3A" />
                {/* Nez qui commence à saillir, arcade épaisse */}
                <path d="M -5 -25 Q 0 -15 -8 -15 Z" fill="#805A47" />
                <rect x="-10" y="-30" width="12" height="4" fill="#4A3328" rx="2" />

                {/* Oeil concentré puis émerveillé */}
                <circle cx="-8" cy="-25" r="1.5" fill="#FFF">
                  <animate attributeName="r" values="1.5;1.5;1.5;1.5;3;3" dur="3s" begin="anim-6.begin" fill="freeze" />
                </circle>
                <circle cx="-8" cy="-25" r="0.8" fill="#000" />

                {/* Reflet du feu dans l'oeil (Apparaît à la fin) */}
                <circle cx="-7.5" cy="-25" r="0.5" fill="#FFD700" opacity="0">
                  <animate attributeName="opacity" values="0;0;0;0;1;1" dur="3s" begin="anim-6.begin" fill="freeze" />
                </circle>
              </g>

              {/* Bras Gauche (Tient et frotte le bâton) */}
              <path d="M -20 -5 L 0 25 L 15 30" fill="none" stroke="#6B4A3A" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M -20 -5 L 0 25 L 15 30; M -20 -5 L -5 25 L 12 30; M -20 -5 L 0 25 L 15 30; M -20 -5 L -5 25 L 12 30" dur="0.8s" begin="anim-6.begin" repeatCount="3" />
                <animate attributeName="d" values="M -20 -5 L 0 25 L 15 30; M -20 -5 L 5 20 L 15 15; M -20 -5 L -10 10 L 0 0" dur="0.6s" begin="anim-6.begin+2.4s" fill="freeze" />
              </path>

              {/* Bâton à feu (Drill) */}
              <line x1="20" y1="10" x2="20" y2="40" stroke="#8B5A2B" strokeWidth="4" strokeLinecap="round">
                <animate attributeName="x1" values="20;18;20;18;20" dur="0.4s" begin="anim-6.begin" repeatCount="6" />
                {/* Lâche le bâton à la fin */}
                <animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 5 5" dur="3s" begin="anim-6.begin" fill="freeze" calcMode="step" keyTimes="0;0.8;1" />
                <animateTransform attributeName="transform" type="rotate" values="0; 0; 45" dur="3s" begin="anim-6.begin" fill="freeze" calcMode="step" keyTimes="0;0.8;1" additive="sum" />
              </line>

              {/* Étincelles (Friction) */}
              <g>
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <circle key={`sp${i}`} cx="20" cy="40" r="1.5" fill="#FFD700" opacity="0">
                    <animate attributeName="opacity" values="0;1;0" dur="0.3s" begin={`anim-6.begin+${i * 0.4}s`} />
                    <animate attributeName="cy" values={`40;${40 - i * 3}`} dur="0.3s" begin={`anim-6.begin+${i * 0.4}s`} />
                    <animate attributeName="cx" values={`20;${20 + (i % 2 === 0 ? 8 : -8)}`} dur="0.3s" begin={`anim-6.begin+${i * 0.4}s`} />
                  </circle>
                ))}
              </g>

              {/* NAISSANCE DE LA FLAMME */}
              <g transform="translate(20, 38)">
                {/* Fumée */}
                <path d="M 0 0 Q -5 -10 5 -20 Q 15 -30 0 -40" fill="none" stroke="#718096" strokeWidth="4" opacity="0" strokeLinecap="round">
                  <animate attributeName="opacity" values="0;0.6;0.8;0;0;0" dur="3s" begin="anim-6.begin" fill="freeze" />
                  <animate attributeName="stroke-dasharray" values="0,50; 50,50" dur="1.5s" begin="anim-6.begin+0.5s" fill="freeze" />
                </path>

                {/* Coeur de la braise */}
                <circle cx="0" cy="0" r="3" fill="#FFF" opacity="0">
                  <animate attributeName="opacity" values="0;0;0;1;1;1" dur="3s" begin="anim-6.begin" fill="freeze" />
                </circle>

                {/* Base de la flamme */}
                <path d="M -6 2 Q 0 -15 6 2 Z" fill="#FF0000" opacity="0">
                  <animate attributeName="opacity" values="0;0;0;0;0.8;1" dur="3s" begin="anim-6.begin" fill="freeze" />
                  <animate attributeName="d" values="M -6 2 Q 0 -15 6 2 Z; M -10 4 Q 0 -30 10 4 Z; M -8 3 Q 0 -25 8 3 Z" dur="0.6s" begin="anim-6.begin+2.4s" repeatCount="indefinite" />
                </path>

                {/* Coeur jaune */}
                <path d="M -4 2 Q 0 -10 4 2 Z" fill="#FFD700" opacity="0">
                  <animate attributeName="opacity" values="0;0;0;0;0.9;1" dur="3s" begin="anim-6.begin" fill="freeze" />
                  <animate attributeName="d" values="M -4 2 Q 0 -10 4 2 Z; M -6 3 Q 0 -20 6 3 Z; M -5 2 Q 0 -15 5 2 Z" dur="0.5s" begin="anim-6.begin+2.4s" repeatCount="indefinite" />
                </path>
              </g>
            </g>

            <text x="45" y="-55" fill="#FF7B00" className="fx-text" opacity="0" fontSize="16">
              LE FEU !
              <animate attributeName="opacity" values="0;0;0;0;1;1;0" dur="3.5s" begin="anim-6.begin" fill="freeze" />
              <animateTransform attributeName="transform" type="scale" values="0.5;0.5;0.5;0.5;0.5;1.4;1" dur="3.5s" begin="anim-6.begin" fill="freeze" />
            </text>
          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 5 : PALÉOLITHIQUE MOYEN — Taille du Silex (Diorama SVG Pro)    */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-7" className={`node-group ${revealedSteps.has(7) ? 'unlocked' : ''} ${visualCurrentStep === 7 ? 'active-now' : ''}`} transform="translate(10560, 1600)" onClick={() => handleNodeClick(7)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(7) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(7) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(7); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-95" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -85)" className="char-idle" style={{ opacity: revealedSteps.has(7) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(7) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 7) { e.stopPropagation(); onReplayAnimation?.(7); } }}>

            {/* --- DÉCOR : Toundra / Steppe glaciaire (Froid, herbes rases) --- */}
            {/* Ciel lourd/Brumes de fond */}
            <ellipse cx="0" cy="0" rx="100" ry="60" fill="#CBD5E1" opacity="0.1" />

            {/* Sol gelé et caillouteux */}
            <path d="M -95 45 Q 0 40 95 45 L 95 65 L -95 65 Z" fill="#94A3B8" />
            <path d="M -70 45 Q -20 52 40 46 L 50 65 L -80 65 Z" fill="#64748B" />

            {/* Herbes sèches (Steppe) balayées par le vent */}
            <g stroke="#A67C52" strokeWidth="1.5" strokeLinecap="round">
              <path d="M -60 55 Q -55 45 -50 48" />
              <path d="M -58 55 Q -52 42 -45 45" />
              <path d="M 60 50 Q 65 40 70 42" />
              <path d="M 64 52 Q 70 45 78 48" />
            </g>

            {/* Éclats de silex déjà au sol (Atelier de taille) */}
            <polygon points="-30,52 -25,48 -22,50 -26,54" fill="#E2E8F0" />
            <polygon points="-15,58 -10,54 -6,56 -12,60" fill="#CBD5E1" />
            <polygon points="25,55 30,50 35,52 28,58" fill="#94A3B8" />

            {/* --- PERSONNAGE : TAILLEUR (Néandertal ou Sapiens archaïque) --- */}
            <g id="knapper-character">
              {/* Ombre portée */}
              <ellipse cx="0" cy="50" rx="25" ry="6" fill="#334155" opacity="0.6">
                <animate attributeName="rx" values="25; 23; 25; 23; 25; 23; 25" dur="1.8s" begin="anim-7.begin" fill="freeze" />
              </ellipse>

              {/* Vêtement en peau (Adaptation au froid) */}
              {/* Fourrure couvrant les épaules et le dos */}
              <path d="M -22 -15 Q 0 -30 22 -15 L 25 20 Q 0 35 -25 20 Z" fill="#5C4033" />
              <path d="M -18 -10 Q 0 -22 18 -10 L 20 18 Q 0 28 -20 18 Z" fill="#704A38" />

              {/* Posture assise en tailleur / jambes croisées */}
              <path d="M -25 20 Q -15 45 0 45 Q 15 45 25 20" fill="none" stroke="#4A3328" strokeWidth="14" strokeLinecap="round" />
              <path d="M -15 35 Q 0 48 15 35" fill="none" stroke="#5C4033" strokeWidth="10" strokeLinecap="round" />
              {/* Pieds dépassant */}
              <ellipse cx="-18" cy="40" rx="5" ry="3" fill="#3A281F" />
              <ellipse cx="18" cy="40" rx="5" ry="3" fill="#3A281F" />

              {/* Tête (Concentrée sur la tâche) */}
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0; 0 1; 0 0; 0 1; 0 0" dur="0.9s" begin="indefinite" fill="freeze" repeatCount="indefinite" id="anim-7-head" />

                {/* Chevelure épaisse / Capuche en peau */}
                <circle cx="0" cy="-48" r="16" fill="#3A281F" />
                {/* Visage (Traits marqués, front un peu fuyant) */}
                <ellipse cx="0" cy="-42" rx="13" ry="14" fill="#8B5A44" />
                {/* Arcade sourcilière (Concentration extrême) */}
                <path d="M -10 -46 Q 0 -42 10 -46 L 8 -42 Q 0 -38 -8 -42 Z" fill="#4A3328" />

                {/* Yeux fixant le rognon de silex (vers le bas) */}
                <circle cx="-5" cy="-40" r="2" fill="#FFF" />
                <circle cx="5" cy="-40" r="2" fill="#FFF" />
                <circle cx="-4" cy="-39" r="1" fill="#000" />
                <circle cx="6" cy="-39" r="1" fill="#000" />

                {/* Bouche pincée (Effort/Concentration) */}
                <line x1="-3" y1="-32" x2="3" y2="-32" stroke="#4A3328" strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Bras Gauche (Tient le nucléus/rognon de silex - Fixe) */}
              <path d="M -16 -5 Q -25 15 -5 20" fill="none" stroke="#6B4A3A" strokeWidth="7" strokeLinecap="round" />
              {/* Main Gauche */}
              <circle cx="-5" cy="20" r="4" fill="#4A3328" />

              {/* Nucléus Silex (Cœur de la pierre) */}
              {/* Forme un peu irrégulière prête à être frappée */}
              <path d="M 0 15 L 12 12 L 18 20 L 10 28 L -2 25 Z" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
              {/* Facettes déjà taillées */}
              <polygon points="5,15 12,14 15,20 8,22" fill="#CBD5E1" />

              {/* Bras Droit (Frappe avec un percuteur - Animation) */}
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0; -40; 10; 0; -40; 10; 0" dur="1.8s" begin="anim-7.begin" fill="freeze" cx="16" cy="-5" />

                {/* Bras */}
                <path d="M 16 -5 Q 30 15 15 22" fill="none" stroke="#6B4A3A" strokeWidth="7" strokeLinecap="round" />
                {/* Main Droite */}
                <circle cx="15" cy="22" r="4" fill="#4A3328" />

                {/* Percuteur (Galet dur ou bois de cerf) */}
                <ellipse cx="10" cy="24" rx="4" ry="6" fill="#718096" transform="rotate(30 10 24)" />
              </g>

              {/* Éclats volants (Méthode Levallois : Frappe précise = Éclat parfait) */}
              {/* On crée une volée d'éclats synchronisée avec la frappe (impact à 10 et 0 degrés) */}
              {[
                { x: 25, y: -10, r: 120, del: 0.35, size: 0.8 },
                { x: 15, y: -20, r: -80, del: 0.35, size: 0.5 },
                { x: 30, y: 5, r: 200, del: 1.25, size: 1.2 },
                { x: 20, y: -15, r: 45, del: 1.25, size: 0.6 }
              ].map((f, i) => (
                <polygon key={`fk${i}`} points="0,0 4,-6 8,-1" fill="#E2E8F0" opacity="0" stroke="#94A3B8" strokeWidth="0.5">
                  <animate attributeName="opacity" values="0;1;1;0" dur="0.6s" begin={`anim-7.begin+${f.del}s`} fill="freeze" />
                  <animateTransform attributeName="transform" type="translate" values={`10 18; ${10 + f.x} ${18 + f.y}; ${10 + f.x * 1.5} ${18 + f.y + 15}`} dur="0.6s" begin={`anim-7.begin+${f.del}s`} fill="freeze" additive="sum" />
                  <animateTransform attributeName="transform" type="rotate" values={`0; ${f.r}; ${f.r * 2}`} dur="0.6s" begin={`anim-7.begin+${f.del}s`} fill="freeze" additive="sum" />
                  <animateTransform attributeName="transform" type="scale" values={`${f.size}`} dur="0.6s" begin={`anim-7.begin+${f.del}s`} fill="freeze" additive="sum" />
                </polygon>
              ))}

              {/* Flash d'impact (Étincelle sourde) */}
              <circle cx="10" cy="18" r="6" fill="#FFF" opacity="0">
                <animate attributeName="opacity" values="0;0.8;0" dur="0.2s" begin="anim-7.begin+0.3s" fill="freeze" />
                <animate attributeName="r" values="2;8;2" dur="0.2s" begin="anim-7.begin+0.3s" fill="freeze" />
              </circle>
              <circle cx="10" cy="18" r="6" fill="#FFF" opacity="0">
                <animate attributeName="opacity" values="0;0.8;0" dur="0.2s" begin="anim-7.begin+1.2s" fill="freeze" />
                <animate attributeName="r" values="2;8;2" dur="0.2s" begin="anim-7.begin+1.2s" fill="freeze" />
              </circle>
            </g>

            <text x="35" y="-55" fill="#00e5ff" className="fx-text" opacity="0" fontSize="16">
              * TCHAK ! *
              <animate attributeName="opacity" values="0;0;1;0;0;1;0" dur="1.8s" begin="anim-7.begin" fill="freeze" />
              <animateTransform attributeName="transform" type="translate" values="0 0;0 0;2 -5;0 0;0 0;2 -5;0 0" dur="1.8s" begin="anim-7.begin" fill="freeze" additive="sum" />
            </text>

            {/* Déclencheur invisible pour l'animation cyclique de la tête */}
            <animate id="anim-7" dur="1.8s" begin="indefinite" />

          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 6 : NÉANDERTAL — L'Impasse Glaciaire (Diorama SVG Pro)         */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-8" className={`node-group ${revealedSteps.has(8) ? 'unlocked' : ''} is-dead ${visualCurrentStep === 8 ? 'active-now' : ''}`} transform="translate(11840, 2100)" onClick={() => handleNodeClick(8)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-red)" pointerEvents="none" style={{ opacity: revealedSteps.has(8) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#FF0055" style={{ opacity: revealedSteps.has(8) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#FF0055" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(8); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-95" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -85)" style={{ opacity: revealedSteps.has(8) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(8) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 8) { e.stopPropagation(); onReplayAnimation?.(8); } }}>

            {/* --- DÉCOR : Blizzard Glaciaire (Fin du Pléistocène) --- */}
            {/* Arrière-plan sombre et froid */}
            <path d="M -90 40 Q 0 45 90 40 L 90 -120 L -90 -120 Z" fill="#0F172A" />

            {/* Neige au sol (Crevasses et conères) */}
            <path d="M -90 40 Q -40 30 0 45 Q 50 35 90 40 L 90 60 L -90 60 Z" fill="#E2E8F0" />
            <path d="M -90 50 Q -30 60 20 45 L 90 55 L -90 65 Z" fill="#F8FAFC" />
            <path d="M -60 45 Q 10 52 70 45 L 70 60 L -60 60 Z" fill="#CBD5E1" opacity="0.6" />

            {/* Stalactites de glace */}
            <path d="M -90 -120 L -80 -70 L -70 -120 Z" fill="#BAE6FD" opacity="0.4" />
            <path d="M -60 -120 L -45 -50 L -30 -120 Z" fill="#E0F2FE" opacity="0.3" />
            <path d="M 40 -120 L 55 -60 L 70 -120 Z" fill="#BAE6FD" opacity="0.3" />
            <path d="M 80 -120 L 85 -90 L 90 -120 Z" fill="#7DD3FC" opacity="0.5" />

            {/* --- PERSONNAGE : NÉANDERTAL (Adapté au froid mais luttant) --- */}
            <g id="neanderthal-character">
              <animateTransform id="anim-8" attributeName="transform" type="translate" values="0 0; 0 2; 0 0; 0 -1; 0 0" dur="0.8s" begin="indefinite" fill="freeze" repeatCount="indefinite" />

              {/* Ombre portée sur la neige */}
              <ellipse cx="-10" cy="45" rx="30" ry="6" fill="#94A3B8" opacity="0.5">
                <animate attributeName="rx" values="30; 28; 30; 29; 30" dur="0.8s" begin="anim-8.begin" fill="freeze" repeatCount="indefinite" />
              </ellipse>

              {/* Corps hyper massif, cage thoracique en tonneau (rétention de chaleur) */}
              {/* Vêtements en peau très épais */}
              <path d="M -25 -10 Q 0 -35 25 -10 L 30 20 Q 0 40 -30 20 Z" fill="#5C4033" />
              <path d="M -20 -5 Q 0 -25 20 -5 L 25 15 Q 0 35 -25 15 Z" fill="#704A38" />

              {/* Fourrure de Mégaceros ou Mammouth sur les épaules */}
              <path d="M -32 -10 Q 0 -30 32 -10 Q 25 5 0 0 Q -25 5 -32 -10 Z" fill="#3D291D" />

              {/* Jambes courtes et puissantes */}
              <path d="M -15 20 L -20 40" fill="none" stroke="#5C4033" strokeWidth="14" strokeLinecap="round" />
              <path d="M 10 20 L 15 40" fill="none" stroke="#5C4033" strokeWidth="14" strokeLinecap="round" />
              {/* Pieds enveloppés de cuir */}
              <ellipse cx="-22" cy="42" rx="10" ry="5" fill="#3A281F" />
              <ellipse cx="17" cy="42" rx="10" ry="5" fill="#3A281F" />

              {/* Bras courts enveloppant le corps (Grelottement) */}
              <path d="M -25 -10 Q -35 5 -15 15 L 10 10" fill="none" stroke="#4A3328" strokeWidth="12" strokeLinecap="round" />
              <path d="M 25 -10 Q 35 5 15 15 L -10 10" fill="none" stroke="#5C4033" strokeWidth="12" strokeLinecap="round" />

              {/* Tête (Très volumineuse, chignon, grand nez pour réchauffer l'air) */}
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0; 2 1; -1 2; 1 -1; -2 0; 0 0" dur="0.4s" begin="anim-8.begin" fill="freeze" repeatCount="indefinite" />

                <circle cx="-5" cy="-35" r="18" fill="#8B5A44" />
                {/* Crâne étiré vers l'arrière */}
                <ellipse cx="5" cy="-32" rx="12" ry="16" fill="#8B5A44" />

                {/* Gros nez épaté pour survivre au froid sec */}
                <path d="M -15 -35 Q -25 -30 -15 -25 Z" fill="#A06A50" />

                {/* Double arcade sourcilière proéminente */}
                <path d="M -22 -40 Q -10 -45 2 -40 L 0 -36 Q -10 -40 -20 -36 Z" fill="#4A3328" />

                {/* Yeux mi-clos (Blizzard) */}
                <line x1="-18" y1="-37" x2="-14" y2="-36" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="-8" y1="-37" x2="-4" y2="-36" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />

                {/* Lèvres fines violettes de froid */}
                <line x1="-15" y1="-20" x2="-5" y2="-20" stroke="#4C1D95" strokeWidth="2" strokeLinecap="round" />
              </g>

            </g>

            {/* --- EFFETS EXTRÊMES (L'Extinction) --- */}
            {/* Blizzard violent (Couche Avant) */}
            <g opacity="0.8">
              {[
                { x1: 150, y1: -120, x2: -150, y2: 60, d: 0.8 },
                { x1: 100, y1: -120, x2: -150, y2: 30, d: 0.6 },
                { x1: 50, y1: -120, x2: -150, y2: 0, d: 0.7 },
                { x1: 200, y1: -120, x2: -150, y2: 90, d: 0.9 },
                { x1: 0, y1: -120, x2: -150, y2: -30, d: 0.5 }
              ].map((l, i) => (
                <line key={`bliz${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#F8FAFC" strokeWidth="2" opacity="0.5" strokeDasharray="10 30">
                  <animate attributeName="stroke-dashoffset" values="0; -200" dur={`${l.d}s`} repeatCount="indefinite" />
                </line>
              ))}
            </g>

            {/* Flocons de neige denses */}
            {[
              [-40, -100, 14, 0], [-10, -95, 12, 0.3], [25, -90, 10, 0.6], [-30, -80, 16, 0.9],
              [40, -105, 8, 1.2], [-20, -110, 11, 0.4], [15, -85, 13, 0.7], [35, -95, 9, 1.1],
              [-45, -75, 15, 0.2], [5, -100, 10, 0.8]
            ].map(([x, y, sz, del], i) => (
              <text key={`sn${i}`} x={x} y={y} fill="#E3F2FD" fontSize={sz} opacity="0">❄
                <animate attributeName="opacity" values="0;0.9;0.9;0" dur="2s" begin={`anim-8.begin+${del}s`} fill="freeze" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values={`0 0; -60 120; -120 240`} dur="2s" begin={`anim-8.begin+${del}s`} fill="freeze" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="rotate" values={`0; -180; -360`} dur="2s" begin={`anim-8.begin+${del}s`} fill="freeze" repeatCount="indefinite" additive="sum" />
              </text>
            ))}

            {/* Gelure fatale envahissant le personnage par le bas (bleuissement) */}
            <rect x="-35" y="-12" width="70" height="70" fill="#38BDF8" opacity="0" filter="url(#glow-blue)" rx="10">
              <animate attributeName="opacity" values="0;0;0.1;0.2;0.4;0.6" dur="5s" begin="anim-8.begin" fill="freeze" />
              <animate attributeName="y" values="-12;-12; -20; -35; -50; -70" dur="5s" begin="anim-8.begin" fill="freeze" />
              <animate attributeName="height" values="70; 70; 80; 95; 110; 130" dur="5s" begin="anim-8.begin" fill="freeze" />
            </rect>

            <text x="-40" y="-100" fill="#7DD3FC" className="fx-text" opacity="0" fontSize="18">
              Extinction...
              <animate attributeName="opacity" values="0;0;0;1;1;0" dur="5s" begin="anim-8.begin" fill="freeze" />
            </text>

          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 7 : HOMO SAPIENS — L'Art Rupestre (Diorama SVG Pro)            */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-9" className={`node-group ${revealedSteps.has(9) ? 'unlocked' : ''} ${visualCurrentStep === 9 ? 'active-now' : ''}`} transform="translate(12800, 1200)" onClick={() => handleNodeClick(9)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(9) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(9) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(9); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-95" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -85)" className="char-idle" style={{ opacity: revealedSteps.has(9) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(9) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 9) { e.stopPropagation(); onReplayAnimation?.(9); } }}>

            {/* --- DÉCOR : Paroi de Grotte Calcaire --- */}
            {/* Sombre en périphérie, éclairé chaudement au centre */}
            <path d="M -100 -130 L 100 -130 L 100 60 L -100 60 Z" fill="#1C140D" />
            <path d="M -80 -100 Q 0 -130 80 -100 L 90 50 Q 0 80 -90 50 Z" fill="#2D2018" />

            {/* Relief et concrétion (estalactites) */}
            <path d="M -90 -130 L -70 -70 L -50 -130 Z" fill="#422E22" />
            <path d="M 50 -130 L 65 -80 L 80 -130 Z" fill="#38251B" />

            <circle cx="0" cy="-30" r="80" fill="#6B4A3A" opacity="0.4" />
            <circle cx="-30" cy="-10" r="50" fill="#4A3328" opacity="0.5" />
            <circle cx="40" cy="-50" r="40" fill="#5C4033" opacity="0.5" />

            {/* --- L'ART RUPESTRE (Apparition magique) --- */}
            {/* Le Taureau/Bison polychrome et les mains négatives */}
            <g id="cave-paintings">
              {/* Main Négative Rouge */}
              <g opacity="0" transform="translate(-50, -60) rotate(-15)">
                <animate attributeName="opacity" values="0;0;0;0.8;0.9;1" dur="5s" begin="anim-9.begin" fill="freeze" />
                <circle cx="0" cy="0" r="22" fill="#8B2100" filter="url(#glow-f)" opacity="0.4" />
                {/* Silhouette de la main (Négatif = roche visible, halo rouge autour) */}
                <path d="M -8 15 L -10 -5 L -5 -7 L -4 12 M -3 15 L -2 -10 L 2 -10 L 1 12 M 3 15 L 8 -8 L 12 -6 L 6 12 M 9 15 L 16 0 L 20 2 L 12 15 M -12 10 L -20 0 L -16 -4 L -8 8 M 0 10 Q 5 25 -5 30 L -8 20 Z" fill="#2D2018" stroke="#D13A15" strokeWidth="2" strokeLinejoin="round" />
              </g>

              {/* Mains Négatives secondaires */}
              <g opacity="0" transform="translate(60, 20) rotate(45) scale(0.8)">
                <animate attributeName="opacity" values="0;0;0;0;0.7;0.8" dur="5s" begin="anim-9.begin" fill="freeze" />
                <circle cx="0" cy="0" r="22" fill="#B34700" filter="url(#glow-f)" opacity="0.3" />
                <path d="M -8 15 L -10 -5 L -5 -7 L -4 12 M -3 15 L -2 -10 L 2 -10 L 1 12 M 3 15 L 8 -8 L 12 -6 L 6 12 M 9 15 L 16 0 L 20 2 L 12 15 M -12 10 L -20 0 L -16 -4 L -8 8 M 0 10 Q 5 25 -5 30 L -8 20 Z" fill="#2D2018" stroke="#B34700" strokeWidth="2" strokeLinejoin="round" />
              </g>

              {/* Le Grand Taureau/Aurochs (Fresque monumentale) */}
              <g opacity="0" transform="translate(10, -80) scale(1.2)">
                <animate attributeName="opacity" values="0;0;0.5;0.8;1;1" dur="5s" begin="anim-9.begin" fill="freeze" />
                {/* Corps à l'ocre jaune/brun */}
                <path d="M -30 20 Q -40 10 -30 -5 Q -15 -20 15 -10 Q 40 0 35 15 Q 10 30 -30 20 Z" fill="#B87333" opacity="0.6" />
                <path d="M -15 10 Q 0 -5 20 5" fill="none" stroke="#663300" strokeWidth="8" opacity="0.5" strokeLinecap="round" />

                {/* Contour au charbon noir (Tracé vigoureux) */}
                <path d="M -35 25 Q -45 5 -25 -10 Q 0 -25 25 -10 Q 45 -5 45 15 Q 40 25 25 20 M -35 25 L -35 40 M -20 25 L -25 38 M 15 20 L 10 35 M 30 18 L 30 35" fill="none" stroke="#1A110D" strokeWidth="2.5" strokeLinecap="round">
                  <animate attributeName="stroke-dasharray" values="0,200; 200,200" dur="4s" begin="anim-9.begin" fill="freeze" />
                </path>
                {/* Cornes caractéristiques de profil (Lascaus-style) */}
                <path d="M -25 -10 Q -35 -25 -45 -15 M -20 -8 Q -30 -22 -40 -12" fill="none" stroke="#1A110D" strokeWidth="2" strokeLinecap="round">
                  <animate attributeName="stroke-dasharray" values="0,50; 50,50" dur="2s" begin="anim-9.begin+1s" fill="freeze" />
                </path>
                {/* Oeil */}
                <circle cx="-18" cy="-2" r="1.5" fill="#1A110D" opacity="0">
                  <animate attributeName="opacity" values="0;1" dur="1s" begin="anim-9.begin+2.5s" fill="freeze" />
                </circle>
              </g>
            </g>

            {/* --- PERSONNAGE : HOMO SAPIENS (Artiste Cro-Magnon) --- */}
            {/* Homme moderne, élancé, parures, posture concentrée */}
            <g id="sapiens-artist">
              <animateTransform id="anim-9" attributeName="transform" type="translate" values="0 0" dur="5s" begin="indefinite" fill="freeze" />

              {/* Ombre portée dynamique de la torche */}
              <ellipse cx="25" cy="45" rx="35" ry="8" fill="#110A05" opacity="0.8">
                <animate attributeName="rx" values="35;32;36;34;35" dur="1.2s" begin="anim-9.begin" repeatCount="indefinite" />
                <animate attributeName="cx" values="25;27;24;26;25" dur="1.2s" begin="anim-9.begin" repeatCount="indefinite" />
              </ellipse>

              {/* Vêtement ajusté en peau, collier de coquillages */}
              {/* Buste très redressé, bras en l'air */}
              <path d="M -5 -25 Q 10 -25 20 -10 L 15 20 L 0 20 Z" fill="#8B5A44" />
              <path d="M 0 -25 L -5 -5 L 15 -5 Z" fill="#A06A50" />

              {/* Collier de dents/coquillages */}
              <path d="M 3 -22 Q 8 -15 13 -22" fill="none" stroke="#FFF" strokeWidth="1" strokeDasharray="2,2" />

              {/* Jambes élancées (Postures statique, pieds écartés) */}
              <path d="M 5 20 L -10 45" fill="none" stroke="#8B5A44" strokeWidth="9" strokeLinecap="round" />
              <path d="M 12 20 L 25 45" fill="none" stroke="#8B5A44" strokeWidth="9" strokeLinecap="round" />
              <ellipse cx="-12" cy="47" rx="6" ry="3" fill="#3A251B" />
              <ellipse cx="27" cy="47" rx="6" ry="3" fill="#3A251B" />

              {/* Tête (Sapiens : front droit, menton, crâne arrondi) */}
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0; -5; 3; -2; 0" dur="5s" begin="anim-9.begin" fill="freeze" cx="5" cy="-25" />

                <circle cx="5" cy="-35" r="12" fill="#C1856B" /> {/* Teint de peau */}
                {/* Cheveux tressés ou liés en arrière */}
                <path d="M -5 -35 Q 0 -55 15 -45 Q 15 -35 5 -25 Z" fill="#251610" />
                <ellipse cx="-4" cy="-35" rx="4" ry="8" fill="#251610" />

                {/* Visage de profil tourné vers haut/gauche (l'oeuvre) */}
                <path d="M 2 -35 L -8 -35 L -10 -28 L -5 -22 L 2 -25 Z" fill="#C1856B" /> {/* Menton et nez droits */}

                {/* Oeil très attentif */}
                <circle cx="-2" cy="-32" r="1.5" fill="#FFF" />
                <circle cx="-3" cy="-32" r="0.8" fill="#000" />
              </g>

              {/* Bras Droit (Tient la torche) */}
              <path d="M 18 -10 Q 25 5 35 5 L 45 -10" fill="none" stroke="#C1856B" strokeWidth="6" strokeLinecap="round" />

              {/* Torche enflammée */}
              <g transform="translate(45, -10)">
                {/* Bâton */}
                <line x1="0" y1="5" x2="5" y2="-15" stroke="#3A251B" strokeWidth="3" strokeLinecap="round" />
                {/* Halo très puissant illuminant la scène */}
                <circle cx="5" cy="-15" r="50" fill="#FF7B00" opacity="0.1" filter="url(#glow-f)">
                  <animate attributeName="r" values="50;45;55;50" dur="0.8s" begin="indefinite" repeatCount="indefinite" id="halo-torch-9" />
                  <animate attributeName="opacity" values="0.1;0.15;0.1" dur="0.8s" begin="indefinite" repeatCount="indefinite" id="halo-op-9" />
                </circle>
                <circle cx="5" cy="-15" r="15" fill="#FFC107" opacity="0.3" filter="url(#glow-f)">
                  <animate attributeName="r" values="15;12;18;15" dur="0.6s" begin="anim-9.begin" repeatCount="indefinite" />
                </circle>
                {/* Flamme de la torche */}
                <path d="M 0 -13 Q 5 -30 10 -13 Z" fill="#FF3D00">
                  <animate attributeName="d" values="M 0 -13 Q 5 -30 10 -13 Z; M 2 -13 Q 7 -35 8 -13 Z; M -2 -13 Q 5 -25 12 -13 Z" dur="0.5s" begin="anim-9.begin" repeatCount="indefinite" />
                </path>
                <path d="M 2 -14 Q 5 -25 8 -14 Z" fill="#FFEA00">
                  <animate attributeName="d" values="M 2 -14 Q 5 -25 8 -14 Z; M 3 -14 Q 6 -28 7 -14 Z; M 1 -14 Q 5 -20 9 -14 Z" dur="0.4s" begin="anim-9.begin" repeatCount="indefinite" />
                </path>
                {/* Braises volantes */}
                {[0, 1, 2].map(i => (
                  <circle key={`t_br${i}`} cx="5" cy="-15" r="1" fill="#FFEA00" opacity="0">
                    <animate attributeName="opacity" values="0;1;0" dur="0.6s" begin={`anim-9.begin+${i * 0.2}s`} repeatCount="indefinite" />
                    <animate attributeName="cy" values="-15; -30" dur="0.6s" begin={`anim-9.begin+${i * 0.2}s`} repeatCount="indefinite" />
                    <animate attributeName="cx" values={`5;${5 + (i % 2 === 0 ? 5 : -5)}`} dur="0.6s" begin={`anim-9.begin+${i * 0.2}s`} repeatCount="indefinite" />
                  </circle>
                ))}
              </g>

              {/* Bras Gauche (Peint avec un pinceau ou crache de l'ocre) */}
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0; 20; -10; 40; 0" dur="5s" begin="anim-9.begin" cx="-5" cy="-20" fill="freeze" />

                <path d="M -5 -20 Q -25 -25 -20 -45 L -15 -60" fill="none" stroke="#C1856B" strokeWidth="6" strokeLinecap="round" />
                {/* Main / Pinceau crin de cheval imbibé d'ocre */}
                <circle cx="-15" cy="-60" r="3" fill="#A06A50" />
                <path d="M -15 -60 L -18 -68 L -12 -68 Z" fill="#6B4A3A" />
                <circle cx="-15" cy="-68" r="4" fill="#1A110D" /> {/* Noir de manganèse ou charbon */}
              </g>
            </g>

            <text x="50" y="-85" fill="#FFD700" className="fx-text" opacity="0" fontSize="18" filter="url(#glow-f)">
              L'ARTISTE !
              <animate attributeName="opacity" values="0;0;0;0;1;1;0" dur="6s" begin="anim-9.begin" fill="freeze" />
              <animateTransform attributeName="transform" type="scale" values="0.8;0.8;0.8;0.8;1.2;1.1;1" dur="6s" begin="anim-9.begin" fill="freeze" />
            </text>

            <animate href="#halo-torch-9" attributeName="begin" begin="indefinite" />
            <animate href="#halo-op-9" attributeName="begin" begin="indefinite" />

          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 8 : MÉSOLITHIQUE — Archer with loyal dog                     */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 8 : MÉSOLITHIQUE — L'Archer et le Loup domestiqué (Diorama SVG Pro) */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-10" className={`node-group ${revealedSteps.has(10) ? 'unlocked' : ''} ${visualCurrentStep === 10 ? 'active-now' : ''}`} transform="translate(15040, 800)" onClick={() => handleNodeClick(10)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(10) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(10) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(10); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-95" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -85)" className="char-idle" style={{ opacity: revealedSteps.has(10) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(10) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 10) { e.stopPropagation(); onReplayAnimation?.(10); } }}>

            {/* --- DÉCOR : Forêt tempérée post-glaciaire (Clairière) --- */}
            {/* Ciel clair / Aube d'un monde nouveau */}
            <ellipse cx="0" cy="0" rx="100" ry="60" fill="#E0F2FE" opacity="0.1" />

            {/* Sol vert (Le réchauffement climatique post-würmien) */}
            <path d="M -95 50 Q 0 45 95 50 L 95 65 L -95 65 Z" fill="#65A30D" />
            <path d="M -70 50 Q -20 57 40 51 L 50 65 L -80 65 Z" fill="#4D7C0F" />

            {/* Végétation abondante (Fougères, buissons) */}
            <path d="M -80 55 Q -70 30 -60 55 Q -70 45 -80 55 Z" fill="#3F6212" />
            <path d="M -65 58 Q -55 35 -45 58 Q -55 48 -65 58 Z" fill="#4D7C0F" />
            <path d="M 50 52 Q 65 25 80 52 Q 65 40 50 52 Z" fill="#3F6212" />
            <path d="M 65 55 Q 75 35 85 55 Q 75 45 65 55 Z" fill="#4D7C0F" />

            {/* Tronc d'arbres (Forêt dense en arrière-plan) */}
            <rect x="-95" y="-80" width="12" height="135" fill="#451A03" rx="2" />
            <rect x="80" y="-70" width="15" height="125" fill="#5C2E0C" rx="2" />
            <rect x="-40" y="-90" width="8" height="142" fill="#78350F" opacity="0.5" />

            {/* Feuilles dans les arbres */}
            <circle cx="-88" cy="-80" r="30" fill="#2E5A1C" opacity="0.8" />
            <circle cx="-70" cy="-60" r="25" fill="#1B430E" opacity="0.7" />
            <circle cx="85" cy="-70" r="35" fill="#2E5A1C" opacity="0.8" />
            <circle cx="65" cy="-50" r="20" fill="#1B430E" opacity="0.7" />
            <circle cx="-35" cy="-90" r="25" fill="#3F6212" opacity="0.6" />

            {/* --- PERSONNAGE : LE CHASSEUR ARCHER --- */}
            <g id="archer-character">
              <animateTransform id="anim-10" attributeName="transform" type="translate" values="0 0; 0 -1; 0 0" dur="0.8s" begin="indefinite" fill="freeze" repeatCount="indefinite" />

              {/* Ombre portée */}
              <ellipse cx="0" cy="50" rx="15" ry="5" fill="#14532D" opacity="0.6" />

              {/* Vêtement en cuir fin adapté au climat plus clément */}
              {/* Tunique en cuir à franges */}
              <path d="M -15 -25 Q 0 -35 15 -25 L 18 15 Q 0 25 -18 15 Z" fill="#B45309" />
              <path d="M -12 -20 Q 0 -28 12 -20 L 15 15 Q 0 22 -15 15 Z" fill="#D97706" />

              {/* Jambes (Une fléchie en avant, l'autre d'appui) */}
              <path d="M -8 18 L -15 45" fill="none" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
              <path d="M 8 18 Q 15 30 25 45" fill="none" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
              <ellipse cx="-18" cy="47" rx="6" ry="3" fill="#451A03" />
              <ellipse cx="28" cy="47" rx="6" ry="3" fill="#451A03" />

              {/* Tête (Sapiens, visage dégagé, concentration) */}
              <g>
                {/* Cou */}
                <rect x="-4" y="-35" width="8" height="10" fill="#D97706" />

                <ellipse cx="0" cy="-45" rx="11" ry="14" fill="#F59E0B" /> {/* Peau de Sapiens plus claire */}

                {/* Cheveux raides mi-longs (Look de chasseur-cueilleur des forêts) */}
                <path d="M -12 -45 Q -5 -60 12 -45 L 8 -30 L -12 -30 Z" fill="#3F250B" />

                {/* Ligne des sourcils tendue (Visée) */}
                <path d="M 4 -48 Q 8 -46 12 -49" fill="none" stroke="#3F250B" strokeWidth="1.5" />

                {/* OEil qui vise (Plissé) */}
                <line x1="6" y1="-45" x2="10" y2="-45" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="-46" x2="8" y2="-44" stroke="#000" strokeWidth="1" />
              </g>

              {/* Bras Fixe (Maintient l'arc devant) - Droite de l'image */}
              <path d="M 12 -22 Q 25 -10 35 -15" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
              {/* Main tenant l'Arc */}
              <circle cx="35" cy="-15" r="4" fill="#B45309" />

              {/* ARC ET FLÈCHE */}
              <g>
                {/* Structure de l'Arc en C (Bois d'If ou d'Orme) */}
                <path id="bow-wood" d="M 35 -40 Q 45 -15 35 10" fill="none" stroke="#5C2E0C" strokeWidth="3" strokeLinecap="round">
                  {/* Arc bandé puis relâché, puis rebandé */}
                  <animate attributeName="d" values="M 35 -40 Q 45 -15 35 10; M 30 -35 Q 50 -15 30 5; M 35 -40 Q 45 -15 35 10; M 30 -35 Q 50 -15 30 5; M 40 -45 Q 35 -15 40 15; M 35 -40 Q 45 -15 35 10" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="linear" />
                </path>

                {/* Corde de l'Arc (Tendon ou boyau) */}
                <path id="bow-string" d="M 35 -40 L 35 10" fill="none" stroke="#D4D4D8" strokeWidth="1">
                  <animate attributeName="d" values="M 35 -40 L 35 10; M 30 -35 L 5 -15 L 30 5; M 35 -40 L 35 10; M 30 -35 L 5 -15 L 30 5; M 40 -45 L 40 15; M 35 -40 L 35 10" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="linear" />
                </path>

                {/* Flèche armée (Silex microlithique acéré au bout) */}
                <g id="arrow-nocked">
                  <animate attributeName="opacity" values="1;1;0;0;1;1" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="step" keyTimes="0;0.5;0.6;0.9;1;1" />

                  {/* Hampe de la flèche */}
                  <line x1="5" y1="-15" x2="38" y2="-15" stroke="#A16207" strokeWidth="1.5">
                    <animate attributeName="x1" values="5;5;5;15" dur="2s" begin="anim-10.begin" fill="freeze" />
                    <animate attributeName="x2" values="38;38;38;70" dur="2s" begin="anim-10.begin" fill="freeze" />
                  </line>

                  {/* Plumes (Empennage) */}
                  <polygon points="5,-15 1,-18 9,-15 1,-12" fill="#F8FAFC">
                    <animate attributeName="points" values="5,-15 1,-18 9,-15 1,-12;5,-15 1,-18 9,-15 1,-12;5,-15 1,-18 9,-15 1,-12;15,-15 11,-18 19,-15 11,-12" dur="2s" begin="anim-10.begin" fill="freeze" />
                  </polygon>

                  {/* Pointe de flèche (Microlithe fin) */}
                  <polygon points="38,-15 34,-17 34,-13 42,-15" fill="#94A3B8">
                    <animate attributeName="points" values="38,-15 34,-17 34,-13 42,-15;38,-15 34,-17 34,-13 42,-15;38,-15 34,-17 34,-13 42,-15;70,-15 66,-17 66,-13 74,-15" dur="2s" begin="anim-10.begin" fill="freeze" />
                  </polygon>
                </g>
              </g>

              {/* Bras Mobile (Tire la corde) - Gauche de l'image */}
              {/* Le coude recule pour bander, puis s'avance au lâcher */}
              <path id="arm-pull" d="M -12 -22 Q -5 -10 35 -15" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round">
                <animate attributeName="d" values="M -12 -22 Q -5 -10 35 -15; M -12 -22 L -15 -10 L 5 -15; M -12 -22 Q -5 -10 35 -15; M -12 -22 L -15 -10 L 5 -15; M -12 -22 Q 5 -10 40 -15; M -12 -22 Q -5 -10 35 -15" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="linear" />
              </path>
              {/* Main tirant la corde */}
              <circle cx="35" cy="-15" r="4" fill="#B45309">
                <animate attributeName="cx" values="35;5;35;5;40;35" dur="2s" begin="anim-10.begin" fill="freeze" />
              </circle>

            </g>

            {/* FLÈCHE VOLANTE (Lâchée vers la cible) */}
            <g opacity="0">
              <animate attributeName="opacity" values="0;0;1;0" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="step" keyTimes="0;0.5;0.6;1" />
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 0 0; 120 0" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="linear" />

              <line x1="40" y1="-15" x2="80" y2="-15" stroke="#A16207" strokeWidth="1.5" />
              <polygon points="40,-15 36,-18 44,-15 36,-12" fill="#F8FAFC" />
              <polygon points="80,-15 76,-17 76,-13 84,-15" fill="#94A3B8" />

              {/* Traînée de vitesse/vent (Onde de choc) */}
              <path d="M 30 -15 L 0 -15 M 20 -20 L -10 -20 M 20 -10 L -10 -10" fill="none" stroke="#E2E8F0" strokeWidth="1" opacity="0.6" strokeDasharray="5 5" />
            </g>

            {/* --- LE CHIEN DOMESTIQUÉ (Le Loup apprivoisé) --- */}
            {/* Aux côtés du chasseur, aux aguets, prêt à bondir */}
            <g id="dog-companion" transform="translate(-35, 30)">
              {/* Ombre du chien */}
              <ellipse cx="5" cy="20" rx="18" ry="4" fill="#14532D" opacity="0.6" />

              {/* Corps (Gris louveteau/Loup apprivoisé) */}
              <path d="M -15 0 Q -5 -15 20 -5 Q 15 15 -10 10 Z" fill="#64748B" />

              {/* Poil sous le ventre (plus clair) */}
              <path d="M -10 5 Q 0 12 15 2 Z" fill="#94A3B8" />

              {/* Tête fine de canidé (Orientation vers l'objectif de tir) */}
              <g>
                {/* Cou tendu */}
                <path d="M 15 -5 Q 25 -15 32 -10 L 25 5 Z" fill="#64748B" />

                {/* Crâne et Museau allongé */}
                <ellipse cx="32" cy="-12" rx="7" ry="6" fill="#64748B" />
                <path d="M 35 -15 Q 48 -15 45 -8 Q 35 -5 30 -6 Z" fill="#64748B" />

                {/* Truffe noire humides */}
                <circle cx="45" cy="-9" r="1.5" fill="#0F172A" />

                {/* Oeil concentré et vif */}
                <circle cx="34" cy="-11" r="1.5" fill="#FFF" />
                <circle cx="35" cy="-11" r="0.8" fill="#D97706" /> {/* Oeil jaune/doré lupin */}

                {/* Oreilles droites très attentives */}
                <polygon points="28,-15 30,-25 35,-16" fill="#475569" />
                <polygon points="26,-13 22,-20 30,-14" fill="#475569" />
              </g>

              {/* Pattes avants fluettes mais nerveuses (Prêtes à courir) */}
              <path d="M 18 2 L 15 22" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
              <path d="M 22 0 L 25 22" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="16" cy="22" rx="3" ry="1.5" fill="#334155" />
              <ellipse cx="26" cy="22" rx="3" ry="1.5" fill="#334155" />

              {/* Pattes arrières pliées (Accumulation d'énergie) */}
              <path d="M -5 5 Q -15 15 -5 22" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
              <path d="M 0 5 Q -10 15 5 22" fill="none" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="-4" cy="22" rx="3" ry="1.5" fill="#334155" />
              <ellipse cx="6" cy="22" rx="3" ry="1.5" fill="#334155" />

              {/* Queue touffue en l'air (Excitation de la chasse) */}
              <path d="M -15 -2 Q -30 -15 -25 -20 Q -20 -10 -12 2 Z" fill="#64748B">
                <animateTransform attributeName="transform" type="rotate" values="0; 10; 0; -5; 0" dur="0.5s" begin="anim-10.begin" fill="freeze" repeatCount="indefinite" cx="-15" cy="0" />
              </path>

            </g>

            <text x="-40" y="-80" fill="#E2E8F0" className="fx-text" opacity="0" fontSize="16">
              * SWOSH ! *
              <animate attributeName="opacity" values="0;0;1;0;0;1;0" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="step" keyTimes="0;0.5;0.6;0.9;1;1" />
              <animateTransform attributeName="transform" type="translate" values="0 0;0 0;10 0;0 0;0 0;10 0;0 0" dur="2s" begin="anim-10.begin" fill="freeze" calcMode="step" keyTimes="0;0.5;0.6;0.9;1;1" additive="sum" />
            </text>

          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 9 : NÉOLITHIQUE — Farming, wheat grows, megalith             */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 9 : NÉOLITHIQUE — L'Aube de l'Agriculture (Diorama SVG Pro)    */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-11" className={`node-group ${revealedSteps.has(11) ? 'unlocked' : ''} ${visualCurrentStep === 11 ? 'active-now' : ''}`} transform="translate(17280, 400)" onClick={() => handleNodeClick(11)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(11) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(11) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(11); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-95" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -85)" className="char-idle" style={{ opacity: revealedSteps.has(11) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(11) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 11) { e.stopPropagation(); onReplayAnimation?.(11); } }}>

            {/* --- DÉCOR : Monde sédentaire (Cultures et Mégalithes) --- */}
            {/* Ciel diurne paisible */}
            <ellipse cx="0" cy="-20" rx="100" ry="70" fill="#FEF3C7" opacity="0.1" />
            <circle cx="50" cy="-60" r="15" fill="#FCD34D" opacity="0.3" filter="url(#glow-f)" /> {/* Soleil rayonnant */}

            {/* Arrière-plan : Le dolmen/alignement mégalithique (Le Sacré Sédentaire) */}
            <g transform="translate(45, -5)" opacity="0.6">
              {/* Ombre des pierres */}
              <ellipse cx="0" cy="50" rx="25" ry="6" fill="#1C1917" opacity="0.4" />

              {/* Orthostates (Pierres levées debout) */}
              <path d="M -15 -45 Q -10 -15 -12 50 L -25 50 Q -23 -15 -28 -45 Z" fill="#78716C" />
              <path d="M 15 -40 Q 20 -10 18 50 L 30 50 Q 28 -10 25 -40 Z" fill="#57534E" />

              {/* Table de couverture (La grande dalle) */}
              <path d="M -35 -40 Q 0 -50 35 -35 L 30 -55 Q 0 -60 -30 -55 Z" fill="#A8A29E" />
            </g>

            {/* Sol labouré (Terres agricoles fertiles) */}
            <path d="M -95 50 Q 0 45 95 50 L 95 65 L -95 65 Z" fill="#713F12" />
            <path d="M -80 50 Q -20 57 40 51 L 50 65 L -70 65 Z" fill="#854D0E" />

            {/* Sillons du champ (Lignes d'agriculture tracées) */}
            <g opacity="0.5">
              <path d="M -60 52 Q -10 58 80 54" fill="none" stroke="#451A03" strokeWidth="2.5" />
              <path d="M -50 56 Q 0 62 70 58" fill="none" stroke="#451A03" strokeWidth="3" />
            </g>

            {/* --- LA CULTURE (Blé/Engrain naissant et grandissant) --- */}
            <g id="wheat-growing">
              {[-35, -20, -5, 10, 25, 40].map((wx, i) => (
                <g key={`w${i}`} opacity="0">
                  <animate attributeName="opacity" values="0;0;0.5;1;1" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />

                  {/* Tige verte naissante puis jaune à maturité */}
                  <line x1={wx} y1="52" x2={wx} y2="52" stroke="#65A30D" strokeWidth="2.5" strokeLinecap="round">
                    <animate attributeName="y2" values="52;52;40;25;10;0" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                    <animate attributeName="stroke" values="#65A30D;#65A30D;#84CC16;#EAB308;#EAB308" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                  </line>

                  {/* Feuilles arquées */}
                  <path d={`M ${wx} 30 Q ${wx + 10} 25 ${wx + 15} 35`} fill="none" stroke="#65A30D" strokeWidth="1.5" opacity="0">
                    <animate attributeName="opacity" values="0;0;0;0.7;1;1" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                    <animate attributeName="stroke" values="#65A30D;#65A30D;#84CC16;#EAB308;#EAB308" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                  </path>
                  <path d={`M ${wx} 20 Q ${wx - 8} 15 ${wx - 10} 25`} fill="none" stroke="#65A30D" strokeWidth="1.5" opacity="0">
                    <animate attributeName="opacity" values="0;0;0;0;0.7;1" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                    <animate attributeName="stroke" values="#65A30D;#65A30D;#84CC16;#EAB308;#EAB308" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                  </path>

                  {/* L'Épi de Blé d'Or (Richesse et Sédentarisation) */}
                  <g opacity="0">
                    <animate attributeName="opacity" values="0;0;0;0;0.5;1" dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />
                    <animateTransform attributeName="transform" type="translate" values={`0 52; 0 52; 0 40; 0 25; 0 10; 0 -2`} dur="4s" begin={`anim-11.begin+${i * 0.25}s`} fill="freeze" />

                    {/* Grains pleins */}
                    <ellipse cx={wx} cy="0" rx="3.5" ry="6" fill="#F59E0B" />
                    <ellipse cx={wx - 2} cy="4" rx="2.5" ry="4.5" fill="#D97706" transform={`rotate(15 ${wx - 2} 4)`} />
                    <ellipse cx={wx + 2} cy="4" rx="2.5" ry="4.5" fill="#D97706" transform={`rotate(-15 ${wx + 2} 4)`} />
                    {/* Barbes du blé */}
                    <line x1={wx - 2} y1="-5" x2={wx - 6} y2="-12" stroke="#FBBF24" strokeWidth="0.8" />
                    <line x1={wx + 2} y1="-5" x2={wx + 6} y2="-12" stroke="#FBBF24" strokeWidth="0.8" />
                    <line x1={wx} y1="-6" x2={wx} y2="-15" stroke="#FBBF24" strokeWidth="0.8" />
                  </g>
                </g>
              ))}
            </g>

            {/* --- PERSONNAGE : LE PAYSAN NÉOLITHIQUE --- */}
            {/* Homme moderne, vêtements tissés rudimentaires, outil structuré */}
            <g id="farmer-character">
              <animateTransform id="anim-11" attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="1.2s" begin="indefinite" fill="freeze" repeatCount="indefinite" />

              {/* Ombre portée */}
              <ellipse cx="-15" cy="50" rx="18" ry="5" fill="#451A03" opacity="0.6" />

              {/* Vêtement en toile brute (tissage primitif, lin ou laine tissée) */}
              <path d="M -25 -20 Q -15 -35 0 -25 L 5 15 L -25 15 Z" fill="#D4D4D8" />
              <path d="M -20 -15 Q -10 -25 0 -15 L 0 5 L -20 5 Z" fill="#E4E4E7" />

              {/* Ceinture en cuir rudimentaire */}
              <rect x="-24" y="0" width="28" height="4" fill="#92400E" rx="1" />

              {/* Jambes en mouvement de marche lente (Inspection des champs) */}
              <path d="M -15 15 L -22 45" fill="none" stroke="#8B5A44" strokeWidth="8" strokeLinecap="round" />
              <path d="M 0 15 Q 10 30 5 45" fill="none" stroke="#8B5A44" strokeWidth="8" strokeLinecap="round" />
              <ellipse cx="-25" cy="47" rx="6" ry="3" fill="#451A03" />
              <ellipse cx="6" cy="47" rx="6" ry="3" fill="#451A03" />

              {/* Tête (Sapiens sédentaire, cheveux courts ou coupés) */}
              <g>
                <circle cx="-10" cy="-45" r="11" fill="#C1856B" /> {/* Peau un peu tannée */}
                {/* Cheveux raides plaqués */}
                <path d="M -22 -45 Q -10 -60 2 -45 L 0 -35 L -10 -35 L -20 -35 Z" fill="#1C1917" />

                {/* Visage tourné vers la terre (Sourire satisfait) */}
                <path d="M -12 -45 L -2 -45 L 2 -40 L -5 -34 L -12 -38 Z" fill="#C1856B" />

                {/* Oeil contemplatif */}
                <circle cx="-4" cy="-42" r="1.5" fill="#FFF" />
                <circle cx="-3" cy="-42" r="0.8" fill="#000" />

                {/* Sourire (Contentement de la récolte) */}
                <path d="M -5 -36 Q -2 -34 2 -36" fill="none" stroke="#8B5A44" strokeWidth="1.5" strokeLinecap="round" />
              </g>

              {/* Bras Droit (Tient l'outil) */}
              <path d="M -5 -20 Q 15 -10 10 5" fill="none" stroke="#C1856B" strokeWidth="6" strokeLinecap="round" />
              {/* Main Droite sur le manche */}
              <circle cx="10" cy="5" r="4" fill="#A06A50" />

              {/* OUTIL : La Houe / Faucille néolithique en bois et lame de silex */}
              <g>
                {/* Manche courbé en bois */}
                <path d="M -5 35 Q 20 15 25 -25" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round">
                  {/* Petit mouvement de fauchage */}
                  <animate attributeName="d" values="M -5 35 Q 20 15 25 -25; M 5 35 Q 25 15 20 -25; M -5 35 Q 20 15 25 -25" dur="1.2s" begin="anim-11.begin" fill="freeze" repeatCount="indefinite" />
                </path>
                {/* Attache en corde croisée */}
                <path d="M 22 -15 L 28 -10 M 26 -15 L 20 -10 M 21 -12 L 27 -8 M 25 -12 L 19 -8" stroke="#D4D4D8" strokeWidth="1" />

                {/* Lame tranchante (Silex poli ou faucille dentelée) */}
                <path d="M 23 -12 L 40 -8 L 36 -12 L 40 -15 Z" fill="#94A3B8">
                  <animate attributeName="d" values="M 23 -12 L 40 -8 L 36 -12 L 40 -15 Z; M 20 -12 L 35 -8 L 31 -12 L 35 -15 Z; M 23 -12 L 40 -8 L 36 -12 L 40 -15 Z" dur="1.2s" begin="anim-11.begin" fill="freeze" repeatCount="indefinite" />
                </path>
              </g>

              {/* Bras Gauche (Pose de repos, main à la taille) */}
              <path d="M -20 -22 Q -35 -10 -25 0" fill="none" stroke="#C1856B" strokeWidth="6" strokeLinecap="round" />
              <circle cx="-25" cy="0" r="4" fill="#A06A50" />

            </g>

            <text x="-60" y="-80" fill="#EAB308" className="fx-text" opacity="0" fontSize="18" filter="url(#glow-f)">
              L'ABONDANCE !
              <animate attributeName="opacity" values="0;0;0;0;1;1;0" dur="6s" begin="anim-11.begin" fill="freeze" />
              <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 0;0 0;0 -15;0 -20;0 -30" dur="6s" begin="anim-11.begin" fill="freeze" additive="sum" />
            </text>

          </g>
        </g>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* NODE 10 : L'AUBE DE L'HISTOIRE — Cités-États et Écriture            */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        <g id="node-12" className={`node-group ${revealedSteps.has(12) ? 'unlocked' : ''} ${visualCurrentStep === 12 ? 'active-now' : ''}`} transform="translate(19520, 0)" onClick={() => handleNodeClick(12)}>
          <circle cx="0" cy="0" r="170" fill="url(#glow-blue)" pointerEvents="none" style={{ opacity: revealedSteps.has(12) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-ring" r="50" stroke="#00F0FF" style={{ opacity: revealedSteps.has(12) ? 1 : 0, transition: 'opacity 1s ease' }} />
          <circle className="node-core" r="22" fill="#030816" stroke="#00F0FF" strokeWidth="4" onClick={(e) => { e.stopPropagation(); handleNodeActivate(12); }} style={{ cursor: 'pointer' }} />

          <circle cx="0" cy="-100" r="190" fill="#020611" style={isLite ? undefined : { filter: 'blur(24px)' }} opacity="0.95" pointerEvents="none" />
          <g transform="translate(0, -90)" className="char-idle" style={{ opacity: revealedSteps.has(12) ? 1 : 0, transition: 'opacity 1s ease', pointerEvents: revealedSteps.has(12) ? 'auto' : 'none', cursor: 'pointer' }} onClick={(e) => { if (visualCurrentStep === 12) { e.stopPropagation(); onReplayAnimation?.(12); } }}>

            {/* --- DÉCOR : Ziggourat lointaine et Cités de Mésopotamie --- */}
            {/* Ciel majestueux du levant */}
            <ellipse cx="0" cy="-20" rx="120" ry="70" fill="#FDE68A" opacity="0.1" />

            {/* Ziggourat / Pyramide à degrés */}
            <path d="M -60 50 L -40 -10 L 40 -10 L 60 50 Z" fill="#92400E" opacity="0.6" />
            <path d="M -30 -10 L -20 -30 L 20 -30 L 30 -10 Z" fill="#78350F" opacity="0.7" />
            <path d="M -10 -30 L -5 -45 L 5 -45 L 10 -30 Z" fill="#451A03" opacity="0.8" />

            {/* Murailles de la ville */}
            <rect x="-90" y="30" width="180" height="20" fill="#B45309" opacity="0.5" />
            <g opacity="0.4" fill="#92400E">
              <rect x="-80" y="20" width="10" height="10" />
              <rect x="-50" y="20" width="10" height="10" />
              <rect x="-20" y="20" width="10" height="10" />
              <rect x="10" y="20" width="10" height="10" />
              <rect x="40" y="20" width="10" height="10" />
              <rect x="70" y="20" width="10" height="10" />
            </g>

            <path d="M -100 50 Q 0 45 100 50 L 100 70 L -100 70 Z" fill="#B45309" />

            {/* --- LE VISUEL "FIN D'ÉPISODE" : THE PADLOCK (Cadenas) --- */}
            <g id="episode-lock" transform="translate(0, 0)">
              <animateTransform attributeName="transform" type="translate" values="0 0; 0 -5; 0 0" dur="2s" begin="indefinite" fill="freeze" repeatCount="indefinite" id="anim-12" />

              {/* Lueur mythique autour du cadenas */}
              <circle cx="0" cy="0" r="45" fill="#FFD700" opacity="0.2" filter="url(#glow-f)" />

              {/* L'Arceau du cadenas (Fermé) */}
              <path d="M -15 -10 L -15 -25 Q -15 -45 0 -45 Q 15 -45 15 -25 L 15 -10" fill="none" stroke="#E2E8F0" strokeWidth="8" strokeLinecap="round" />

              {/* Le Corps du cadenas (Or massif / Laiton) */}
              <rect x="-25" y="-12" width="50" height="40" fill="#F59E0B" rx="8" />
              <rect x="-22" y="-9" width="44" height="34" fill="#D97706" rx="5" />

              {/* Trou de la serrure (Keyhole) */}
              <circle cx="0" cy="2" r="5" fill="#451A03" />
              <polygon points="-4,5 4,5 6,15 -6,15" fill="#451A03" />

              <text x="0" y="45" fill="#FFD700" textAnchor="middle" fontSize="12" fontWeight="bold" letterSpacing="2" className="fx-text" filter="url(#glow-f)">
                SUITE AU PROCHAIN ÉPISODE
              </text>
            </g>
          </g>
        </g>

        {/* removed In-Scene Sub-Step Tree, moved to UI overlay in Home.tsx */}

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* SPATIAL UI: PHYLO AND MIGRATION SCENES                              */}
        {/* ═══════════════════════════════════════════════════════════════════ */}

        {/* Place Phylogenetic Tree WAY off to the East to prevent accidental zooming */}
        <PhyloScene transform="translate(50000, 1000)" />

        {/* Place Migration Map WAY off to the West to prevent accidental zooming */}
        <MigrationScene transform="translate(-50000, 1000)" onSelectRoute={(txt) => { console.log(txt) }} />

        {/* TRAVEL ROBOT — rendered LAST so it paints ON TOP of all nodes */}
        <g
          ref={robotRef}
          mask="url(#travel-robot-occlusion-mask)"
          style={{ pointerEvents: 'none', opacity: 0 }}
        >
          <g ref={robotHeadingRef}>
            <g ref={robotDirectionRef}>
              <g transform={`translate(0 ${-TRAVEL_ROBOT_PATH_OFFSET_Y})`}>
                <g transform={`scale(${TRAVEL_ROBOT_SCALE})`}>
                  <g transform={`translate(${-TRAVEL_ROBOT_ANCHOR_X} ${-TRAVEL_ROBOT_ANCHOR_Y})`}>
                    <g ref={speedlinesRef} className="speedlines">
                      {TRAVEL_SPEEDLINE_SPECS.map((line) => (
                        <line
                          key={line.id}
                          x1={line.x1}
                          y1={line.y1}
                          x2={line.x2}
                          y2={line.y2}
                          stroke={line.stroke}
                          strokeWidth={line.strokeWidth}
                          strokeLinecap="round"
                          data-opacity={line.opacity}
                        />
                      ))}
                    </g>
                    <g opacity={isTraveling ? 1 : 0}>
                      <circle
                        cx={TRAVEL_ROBOT_ANCHOR_X}
                        cy={TRAVEL_ROBOT_ANCHOR_Y - 104}
                        r="60"
                        fill="#00F0FF"
                        opacity="0.22"
                        style={isLite ? undefined : { filter: 'blur(14px)' }}
                      />
                      <circle
                        cx={TRAVEL_ROBOT_ANCHOR_X}
                        cy={TRAVEL_ROBOT_ANCHOR_Y - 104}
                        r="24"
                        fill="#B0F0FF"
                        opacity="0.62"
                      />
                    </g>
                    <g
                      style={{
                        transformOrigin: `${TRAVEL_ROBOT_ANCHOR_X}px ${TRAVEL_ROBOT_ANCHOR_Y + 8}px`,
                        transformBox: 'fill-box',
                        transform: isTraveling ? 'rotate(76deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease-out',
                      }}
                    >
                      <g
                        style={{
                          animation: (isTraveling && !isLite) ? 'robotRunBounce 0.18s ease-in-out infinite alternate' : 'none',
                          transformOrigin: `${TRAVEL_ROBOT_ANCHOR_X}px ${TRAVEL_ROBOT_ANCHOR_Y + 8}px`,
                          transformBox: 'fill-box',
                        }}
                      >
                        <g
                          ref={robotContentRef}
                          style={{
                            transformOrigin: `${TRAVEL_ROBOT_ANCHOR_X}px ${TRAVEL_ROBOT_ANCHOR_Y + 8}px`,
                            transformBox: 'fill-box',
                            filter: (isTraveling && !isLite) ? 'drop-shadow(0 0 10px rgba(176, 240, 255, 0.88))' : 'none',
                          }}
                        >
                          <RobotReact />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

      </svg>
    </div >
  );
}
