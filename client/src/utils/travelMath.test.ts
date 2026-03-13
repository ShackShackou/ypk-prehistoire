import assert from "node:assert/strict";
import test from "node:test";

import {
  CLOSE_VIEW_SCALE,
  getTravelBlendProgress,
  getTravelPhaseMarkers,
  getTravelPhaseState,
  getTravelCameraTransform,
  getTravelMotionRange,
  getTravelPointProgress,
  getTravelMarkerTimelineProgress,
  getTravelAnimationProgressBetweenMarkers,
  getTravelBrakedProgress,
  getTravelRobotOrientation,
  getCameraTransformForPoint,
  getTravelScale,
  STEP_SCENE_FOCUS_OFFSET_X,
  STEP_SCENE_FOCUS_OFFSET_Y,
  TRAVEL_CAMERA_FOCUS_OFFSET_X,
  TRAVEL_CAMERA_FOCUS_OFFSET_Y,
  TRAVEL_HIDDEN_PATH_EDGE_PADDING,
  TRAVEL_PATH_EDGE_PADDING,
  TRAVEL_SPEEDLINES_DELAY_RATIO,
  TRAVEL_DEZOOM_START,
  TREE_VIEWBOX_X_OFFSET,
} from "./travelMath";

test("getCameraTransformForPoint centers the tracked travel point", () => {
  const viewport = { width: 1200, height: 800 };
  const transform = getCameraTransformForPoint(
    { x: 3840, y: 2800 },
    viewport,
    4,
    TRAVEL_CAMERA_FOCUS_OFFSET_X,
    TRAVEL_CAMERA_FOCUS_OFFSET_Y,
  );

  assert.deepEqual(transform, {
    x: viewport.width / 2 - (3840 + TRAVEL_CAMERA_FOCUS_OFFSET_X + TREE_VIEWBOX_X_OFFSET) * 4,
    y: viewport.height / 2 - (2800 - TRAVEL_CAMERA_FOCUS_OFFSET_Y) * 4,
    scale: 4,
  });
});

test("getTravelScale keeps the close zoom until the landing phase", () => {
  assert.equal(getTravelScale(0.5, 4, 2.2), 4);
  assert.equal(getTravelScale(0.85, 4, 2.2), 4);
  assert.equal(getTravelScale(1, 4, 2.2), 2.2);

  const landingScale = getTravelScale(0.925, 4, 2.2);
  assert.ok(landingScale < 4);
  assert.ok(landingScale > 2.2);
});

test("scene focus offset lifts the node scene into the center", () => {
  const viewport = { width: 1400, height: 900 };
  const transform = getCameraTransformForPoint(
    { x: 6080, y: 2400 },
    viewport,
    CLOSE_VIEW_SCALE,
    STEP_SCENE_FOCUS_OFFSET_X,
    STEP_SCENE_FOCUS_OFFSET_Y,
  );

  assert.equal(transform.scale, CLOSE_VIEW_SCALE);
  assert.equal(transform.x, viewport.width / 2 - (6080 + STEP_SCENE_FOCUS_OFFSET_X + TREE_VIEWBOX_X_OFFSET) * CLOSE_VIEW_SCALE);
  assert.equal(transform.y, viewport.height / 2 - (2400 - STEP_SCENE_FOCUS_OFFSET_Y) * CLOSE_VIEW_SCALE);
});

test("default close focus centers the active Big Bang node instead of pinning it bottom-left", () => {
  const viewport = { width: 1920, height: 1080 };
  const transform = getCameraTransformForPoint(
    { x: -1600, y: 3800 },
    viewport,
    CLOSE_VIEW_SCALE,
    STEP_SCENE_FOCUS_OFFSET_X,
    STEP_SCENE_FOCUS_OFFSET_Y,
  );

  const bigBangNodeCenterX = (-1600 + TREE_VIEWBOX_X_OFFSET) * CLOSE_VIEW_SCALE + transform.x;
  const bigBangNodeCenterY = 3800 * CLOSE_VIEW_SCALE + transform.y;

  assert.equal(bigBangNodeCenterX, viewport.width / 2);
  assert.equal(bigBangNodeCenterY, viewport.height / 2);
});

test("getTravelMotionRange trims both ends of the path", () => {
  const range = getTravelMotionRange(1000, TRAVEL_PATH_EDGE_PADDING, false);

  assert.equal(range.start, 0.08);
  assert.equal(range.end, 0.92);
  assert.equal(getTravelPointProgress(range.start, range.end, 0.5), 0.5);
});

test("getTravelMotionRange flips correctly for reverse travel", () => {
  const range = getTravelMotionRange(1000, TRAVEL_PATH_EDGE_PADDING, true);

  assert.equal(range.start, 0.92);
  assert.equal(range.end, 0.08);
  assert.equal(getTravelPointProgress(range.start, range.end, 0), 0.92);
  assert.ok(Math.abs(getTravelPointProgress(range.start, range.end, 1) - 0.08) < 1e-9);
});

test("getTravelPhaseMarkers reserves hidden departure and arrival zones around the visible run", () => {
  const markers = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    false,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );

  assert.deepEqual(markers, {
    spawn: 0.04,
    reveal: 0.08,
    speedlines: 0.08 + (0.92 - 0.08) * 0.1,
    hide: 0.92,
    settle: 0.96,
  });
});

test("getTravelPhaseMarkers flips correctly for reverse travel", () => {
  const markers = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    true,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );

  assert.deepEqual(markers, {
    spawn: 0.96,
    reveal: 0.92,
    speedlines: 0.92 - (0.92 - 0.08) * 0.1,
    hide: 0.08,
    settle: 0.04,
  });
});

test("getTravelPhaseState delays speedlines until after reveal and blocks dezoom until full hidden arrival", () => {
  const markers = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    false,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );

  assert.deepEqual(getTravelPhaseState(0.02, markers), {
    robotVisible: false,
    speedlinesVisible: false,
    shouldDezoom: false,
  });

  assert.deepEqual(getTravelPhaseState(0.1, markers), {
    robotVisible: true,
    speedlinesVisible: false,
    shouldDezoom: false,
  });

  assert.deepEqual(getTravelPhaseState(0.2, markers), {
    robotVisible: true,
    speedlinesVisible: true,
    shouldDezoom: false,
  });

  assert.deepEqual(getTravelPhaseState(0.5, markers), {
    robotVisible: true,
    speedlinesVisible: true,
    shouldDezoom: false,
  });

  assert.deepEqual(getTravelPhaseState(0.95, markers), {
    robotVisible: false,
    speedlinesVisible: false,
    shouldDezoom: false,
  });

  assert.deepEqual(getTravelPhaseState(0.97, markers), {
    robotVisible: false,
    speedlinesVisible: false,
    shouldDezoom: true,
  });
});

test("getTravelBlendProgress clamps correctly inside a custom handoff window", () => {
  assert.equal(getTravelBlendProgress(0.4, 0.7, 0.9), 0);
  assert.ok(Math.abs(getTravelBlendProgress(0.8, 0.7, 0.9) - 0.5) < 1e-9);
  assert.equal(getTravelBlendProgress(1, 0.7, 0.9), 1);
});

test("getTravelRobotOrientation keeps reverse travel upright while flipping direction", () => {
  assert.deepEqual(getTravelRobotOrientation(18), {
    uprightRotation: 18,
    facingSign: 1,
  });

  assert.deepEqual(getTravelRobotOrientation(150), {
    uprightRotation: -30,
    facingSign: -1,
  });

  assert.deepEqual(getTravelRobotOrientation(-150), {
    uprightRotation: 30,
    facingSign: -1,
  });

  assert.deepEqual(getTravelRobotOrientation(180), {
    uprightRotation: 0,
    facingSign: -1,
  });
});

test("getTravelMarkerTimelineProgress keeps reverse travel handoff windows aligned", () => {
  const forward = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    false,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );
  const reverse = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    true,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );

  const forwardReveal = getTravelMarkerTimelineProgress(forward.reveal, forward);
  const reverseReveal = getTravelMarkerTimelineProgress(reverse.reveal, reverse);
  const forwardHide = getTravelMarkerTimelineProgress(forward.hide, forward);
  const reverseHide = getTravelMarkerTimelineProgress(reverse.hide, reverse);

  assert.ok(Math.abs(forwardReveal - reverseReveal) < 1e-9);
  assert.ok(Math.abs(forwardHide - reverseHide) < 1e-9);
  assert.ok(forwardReveal < forwardHide);
});

test("getTravelAnimationProgressBetweenMarkers avoids inverted reverse camera blend windows", () => {
  const forward = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    false,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );
  const reverse = getTravelPhaseMarkers(
    1000,
    TRAVEL_PATH_EDGE_PADDING,
    TRAVEL_HIDDEN_PATH_EDGE_PADDING,
    true,
    TRAVEL_SPEEDLINES_DELAY_RATIO,
  );

  const forwardWindow = getTravelAnimationProgressBetweenMarkers(forward.hide, forward.settle, forward, 0.5);
  const reverseWindow = getTravelAnimationProgressBetweenMarkers(reverse.hide, reverse.settle, reverse, 0.5);

  assert.ok(Math.abs(forwardWindow - reverseWindow) < 1e-9);
  assert.ok(forwardWindow > getTravelMarkerTimelineProgress(forward.hide, forward));
  assert.ok(forwardWindow < 1);
});

test("getTravelBrakedProgress slows the final visible approach without changing endpoints", () => {
  assert.equal(getTravelBrakedProgress(0.4, 0.82, 0.92, 0.4), 0.4);
  assert.ok(getTravelBrakedProgress(0.88, 0.82, 0.92, 0.4) < 0.88);
  assert.equal(getTravelBrakedProgress(1, 0.82, 0.92, 0.4), 1);
});

test("getTravelCameraTransform can shift focus to the destination before dezoom begins", () => {
  const viewport = { width: 1400, height: 900 };
  const transform = getTravelCameraTransform({
    pathPoint: { x: 8000, y: 2100 },
    destinationPoint: { x: 8320, y: 2000 },
    viewport,
    progress: 0.8,
    travelScale: 4.45,
    finalScale: CLOSE_VIEW_SCALE,
    travelFocusOffsetX: TRAVEL_CAMERA_FOCUS_OFFSET_X,
    travelFocusOffsetY: TRAVEL_CAMERA_FOCUS_OFFSET_Y,
    sceneFocusOffsetX: STEP_SCENE_FOCUS_OFFSET_X,
    sceneFocusOffsetY: STEP_SCENE_FOCUS_OFFSET_Y,
    focusBlendStart: 0.7,
    focusBlendEnd: 0.9,
    scaleBlendStart: 0.9,
    scaleBlendEnd: 0.96,
  });

  const expectedFocusPoint = {
    x: 8160,
    y: 2050,
  };
  const expectedFocusOffsetY = (TRAVEL_CAMERA_FOCUS_OFFSET_Y + STEP_SCENE_FOCUS_OFFSET_Y) / 2;

  assert.deepEqual(
    transform,
    getCameraTransformForPoint(
      expectedFocusPoint,
      viewport,
      4.45,
      TRAVEL_CAMERA_FOCUS_OFFSET_X,
      expectedFocusOffsetY,
    ),
  );
});

test("getTravelCameraTransform lands exactly on the destination focus without a final jump", () => {
  const viewport = { width: 1600, height: 900 };
  const transform = getTravelCameraTransform({
    pathPoint: { x: 14000, y: 500 },
    destinationPoint: { x: 15040, y: 800 },
    viewport,
    progress: 1,
    travelScale: 4,
    finalScale: CLOSE_VIEW_SCALE,
    travelFocusOffsetX: TRAVEL_CAMERA_FOCUS_OFFSET_X,
    travelFocusOffsetY: TRAVEL_CAMERA_FOCUS_OFFSET_Y,
    sceneFocusOffsetX: STEP_SCENE_FOCUS_OFFSET_X,
    sceneFocusOffsetY: STEP_SCENE_FOCUS_OFFSET_Y,
    dezoomStart: TRAVEL_DEZOOM_START,
  });

  assert.deepEqual(
    transform,
    getCameraTransformForPoint(
      { x: 15040, y: 800 },
      viewport,
      CLOSE_VIEW_SCALE,
      STEP_SCENE_FOCUS_OFFSET_X,
      STEP_SCENE_FOCUS_OFFSET_Y,
    ),
  );
});
