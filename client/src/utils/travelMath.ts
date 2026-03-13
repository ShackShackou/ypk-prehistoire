export interface TravelPoint {
  x: number;
  y: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface TravelCameraTransformOptions {
  pathPoint: TravelPoint;
  destinationPoint: TravelPoint;
  viewport: ViewportSize;
  progress: number;
  travelScale: number;
  finalScale: number;
  travelFocusOffsetX?: number;
  travelFocusOffsetY: number;
  sceneFocusOffsetX?: number;
  sceneFocusOffsetY: number;
  dezoomStart?: number;
  focusBlendStart?: number;
  focusBlendEnd?: number;
  scaleBlendStart?: number;
  scaleBlendEnd?: number;
}

export interface TravelPhaseMarkers {
  spawn: number;
  reveal: number;
  speedlines: number;
  hide: number;
  settle: number;
}

export interface TravelPhaseState {
  robotVisible: boolean;
  speedlinesVisible: boolean;
  shouldDezoom: boolean;
}

export interface TravelRobotOrientation {
  uprightRotation: number;
  facingSign: 1 | -1;
}

export const TREE_VIEWBOX_X_OFFSET = 1500;
export const TRAVEL_DEZOOM_START = 0.85;
export const TRAVEL_CAMERA_FOCUS_OFFSET_X = 0;
export const TRAVEL_CAMERA_FOCUS_OFFSET_Y = 0;
export const TRAVEL_PATH_EDGE_PADDING = 165;
export const TRAVEL_HIDDEN_PATH_EDGE_PADDING = 96;
export const TRAVEL_SPEEDLINES_DELAY_RATIO = 0.1;
export const CLOSE_VIEW_SCALE = 3.35;
export const STEP_SCENE_FOCUS_OFFSET_X = 0;
export const STEP_SCENE_FOCUS_OFFSET_Y = 0;
export const TRAVEL_ROBOT_SCALE = 0.22;
export const TRAVEL_ROBOT_ANCHOR_X = 100;
export const TRAVEL_ROBOT_ANCHOR_Y = 195;
export const TRAVEL_ROBOT_PATH_OFFSET_Y = 30;

export function getCameraTransformForPoint(
  point: TravelPoint,
  viewport: ViewportSize,
  scale: number,
  focusOffsetX = 0,
  focusOffsetY = 0,
) {
  const focusX = point.x + focusOffsetX;
  const focusY = point.y - focusOffsetY;

  return {
    x: viewport.width / 2 - (focusX + TREE_VIEWBOX_X_OFFSET) * scale,
    y: viewport.height / 2 - focusY * scale,
    scale,
  };
}

export function getTravelScale(
  progress: number,
  travelScale: number,
  finalScale: number,
  dezoomStart = TRAVEL_DEZOOM_START,
) {
  if (progress <= dezoomStart) {
    return travelScale;
  }

  const blend = Math.min(Math.max((progress - dezoomStart) / (1 - dezoomStart), 0), 1);
  return travelScale + (finalScale - travelScale) * blend;
}

export function getTravelMotionRange(
  pathLength: number,
  edgePadding = TRAVEL_PATH_EDGE_PADDING,
  reverse = false,
) {
  if (pathLength <= 0) {
    return {
      start: reverse ? 1 : 0,
      end: reverse ? 0 : 1,
      padding: 0,
    };
  }

  const clampedPadding = Math.min(Math.max(edgePadding, 0), pathLength * 0.45);
  const normalizedPadding = clampedPadding / pathLength;

  return {
    start: reverse ? 1 - normalizedPadding : normalizedPadding,
    end: reverse ? normalizedPadding : 1 - normalizedPadding,
    padding: clampedPadding,
  };
}

export function getTravelPointProgress(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

export function getTravelMarkerTimelineProgress(
  marker: number,
  markers: Pick<TravelPhaseMarkers, "spawn" | "settle">,
) {
  if (markers.settle === markers.spawn) {
    return 0;
  }

  return clamp((marker - markers.spawn) / (markers.settle - markers.spawn), 0, 1);
}

export function getTravelAnimationProgressBetweenMarkers(
  startMarker: number,
  endMarker: number,
  markers: Pick<TravelPhaseMarkers, "spawn" | "settle">,
  ratio: number,
) {
  const start = getTravelMarkerTimelineProgress(startMarker, markers);
  const end = getTravelMarkerTimelineProgress(endMarker, markers);

  return start + (end - start) * clamp(ratio, 0, 1);
}

export function getTravelBlendProgress(progress: number, start: number, end: number) {
  if (end === start) {
    return progress >= end ? 1 : 0;
  }

  return clamp((progress - start) / (end - start), 0, 1);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function isProgressBetween(progress: number, start: number, end: number) {
  if (start <= end) {
    return progress >= start && progress <= end;
  }

  return progress <= start && progress >= end;
}

export function getTravelPhaseMarkers(
  pathLength: number,
  visiblePadding = TRAVEL_PATH_EDGE_PADDING,
  hiddenPadding = TRAVEL_HIDDEN_PATH_EDGE_PADDING,
  reverse = false,
  speedlinesDelayRatio = TRAVEL_SPEEDLINES_DELAY_RATIO,
): TravelPhaseMarkers {
  if (pathLength <= 0) {
    return reverse
      ? { spawn: 1, reveal: 1, speedlines: 1, hide: 0, settle: 0 }
      : { spawn: 0, reveal: 0, speedlines: 0, hide: 1, settle: 1 };
  }

  const safeHiddenPadding = clamp(hiddenPadding, 0, pathLength * 0.2);
  const safeVisiblePadding = clamp(
    Math.max(visiblePadding, safeHiddenPadding),
    safeHiddenPadding,
    pathLength * 0.45,
  );
  const hiddenProgress = safeHiddenPadding / pathLength;
  const visibleProgress = safeVisiblePadding / pathLength;
  const speedlineBlend = clamp(speedlinesDelayRatio, 0, 1);

  if (!reverse) {
    const reveal = visibleProgress;
    const hide = 1 - visibleProgress;

    return {
      spawn: hiddenProgress,
      reveal,
      speedlines: reveal + (hide - reveal) * speedlineBlend,
      hide,
      settle: 1 - hiddenProgress,
    };
  }

  const reveal = 1 - visibleProgress;
  const hide = visibleProgress;

  return {
    spawn: 1 - hiddenProgress,
    reveal,
    speedlines: reveal - (reveal - hide) * speedlineBlend,
    hide,
    settle: hiddenProgress,
  };
}

export function getTravelPhaseState(progress: number, markers: TravelPhaseMarkers): TravelPhaseState {
  const clampedProgress = clamp(progress, 0, 1);

  return {
    robotVisible: isProgressBetween(clampedProgress, markers.reveal, markers.hide),
    speedlinesVisible: isProgressBetween(clampedProgress, markers.speedlines, markers.hide),
    shouldDezoom: markers.settle >= markers.hide
      ? clampedProgress >= markers.settle
      : clampedProgress <= markers.settle,
  };
}

const FADE_IN_RANGE = 0.12;
const FADE_OUT_RANGE = 0.18;

function smoothFade(t: number): number {
  return t * t * (3 - 2 * t);
}

export function getTravelRobotOpacity(progress: number, markers: TravelPhaseMarkers): number {
  const p = clamp(progress, 0, 1);
  const { reveal, hide } = markers;

  const visMin = Math.min(reveal, hide);
  const visMax = Math.max(reveal, hide);

  if (p <= visMin || p >= visMax) return 0;

  const distFromEntry = Math.abs(p - reveal);
  const distFromExit = Math.abs(p - hide);

  if (distFromEntry < FADE_IN_RANGE) {
    return smoothFade(clamp(distFromEntry / FADE_IN_RANGE, 0, 1));
  }

  if (distFromExit < FADE_OUT_RANGE) {
    return smoothFade(clamp(distFromExit / FADE_OUT_RANGE, 0, 1));
  }

  return 1;
}

export function getTravelBrakedProgress(
  progress: number,
  brakeStart: number,
  brakeEnd: number,
  brakeHoldRatio = 0.35,
) {
  const clampedProgress = clamp(progress, 0, 1);
  const start = clamp(brakeStart, 0, 1);
  const end = clamp(brakeEnd, 0, 1);

  if (end <= start) {
    return clampedProgress;
  }

  if (clampedProgress <= start || clampedProgress >= 1) {
    return clampedProgress;
  }

  const holdRatio = clamp(brakeHoldRatio, 0, 0.95);
  const delayedEnd = end - (end - start) * holdRatio;

  if (clampedProgress <= end) {
    const localProgress = (clampedProgress - start) / (end - start);
    const easedLocal = 1 - Math.pow(1 - localProgress, 2);

    return start + (delayedEnd - start) * easedLocal;
  }

  return delayedEnd + (1 - delayedEnd) * ((clampedProgress - end) / (1 - end));
}

export function getTravelRobotOrientation(rotation: number): TravelRobotOrientation {
  const normalized = ((rotation + 180) % 360 + 360) % 360 - 180;

  if (normalized > 90) {
    return {
      uprightRotation: normalized - 180,
      facingSign: -1,
    };
  }

  if (normalized < -90) {
    return {
      uprightRotation: normalized + 180,
      facingSign: -1,
    };
  }

  return {
    uprightRotation: normalized,
    facingSign: 1,
  };
}

export function getTravelCameraTransform({
  pathPoint,
  destinationPoint,
  viewport,
  progress,
  travelScale,
  finalScale,
  travelFocusOffsetX = TRAVEL_CAMERA_FOCUS_OFFSET_X,
  travelFocusOffsetY,
  sceneFocusOffsetX = STEP_SCENE_FOCUS_OFFSET_X,
  sceneFocusOffsetY,
  dezoomStart = TRAVEL_DEZOOM_START,
  focusBlendStart = dezoomStart,
  focusBlendEnd = 1,
  scaleBlendStart = dezoomStart,
  scaleBlendEnd = 1,
}: TravelCameraTransformOptions) {
  const focusBlend = getTravelBlendProgress(progress, focusBlendStart, focusBlendEnd);
  const scaleBlend = getTravelBlendProgress(progress, scaleBlendStart, scaleBlendEnd);
  const trackedScale = travelScale + (finalScale - travelScale) * scaleBlend;
  const focusPoint = {
    x: pathPoint.x + (destinationPoint.x - pathPoint.x) * focusBlend,
    y: pathPoint.y + (destinationPoint.y - pathPoint.y) * focusBlend,
  };
  const focusOffsetX = travelFocusOffsetX + (sceneFocusOffsetX - travelFocusOffsetX) * focusBlend;
  const focusOffsetY = travelFocusOffsetY + (sceneFocusOffsetY - travelFocusOffsetY) * focusBlend;

  return getCameraTransformForPoint(focusPoint, viewport, trackedScale, focusOffsetX, focusOffsetY);
}
