/**
 * ============================================================================
 * GRAMMAR QUEST — WALKTHROUGH ADAPTIVE POSITIONING ENGINE
 * ============================================================================
 * Pure viewport & target geometry calculator for the target-aware walkthrough.
 * Determines popup placement (top / bottom / left / right), responsive bounds,
 * spotlight cutout dimensions, and directional pointing-hand coordinates.
 * ============================================================================
 */

export interface TargetSnapshot {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  borderRadius: string;
}

export type PlacementDirection = 'top' | 'bottom' | 'left' | 'right';
export type HandDirection = 'down' | 'up' | 'right' | 'left';

export interface TourPlacementStepConfig {
  spotlightPadding?: number;
}

export interface ComputedLayout {
  placement: PlacementDirection;
  handDirection: HandDirection;
  popupLeft: number;
  popupTop: number;
  popupWidth: number;
  popupMaxHeight: number;
  handLeft: number;
  handTop: number;
  handBoxWidth: number;
  handBoxHeight: number;
  spotTop: number;
  spotLeft: number;
  spotWidth: number;
  spotHeight: number;
  spotBorderRadius: string;
}

export const HAND_SHORT_PX = 26;
export const HAND_LONG_PX = 39;
export const POPUP_TO_HAND_GAP = 6;
export const HAND_TO_TARGET_GAP = 6;
export const HAND_CLEARANCE = HAND_LONG_PX + POPUP_TO_HAND_GAP + HAND_TO_TARGET_GAP;

export function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(value, max));
}

export function computeAdaptiveLayout(
  snapshot: TargetSnapshot,
  step: TourPlacementStepConfig,
  measuredPopupHeight: number,
  vw: number,
  vh: number,
): ComputedLayout {
  const edgePad = vw < 640 ? 12 : 16;
  const padding = step.spotlightPadding ?? 6;

  const spotTop = clamp(snapshot.top - padding, 2, vh - 4);
  const spotLeft = clamp(snapshot.left - padding, 2, vw - 4);
  const spotRight = clamp(snapshot.right + padding, spotLeft + 8, vw - 2);
  const spotBottom = clamp(snapshot.bottom + padding, spotTop + 8, vh - 2);
  const spotWidth = spotRight - spotLeft;
  const spotHeight = spotBottom - spotTop;
  const spotCx = spotLeft + spotWidth / 2;
  const spotCy = spotTop + spotHeight / 2;

  const defaultPopupWidth = vw < 420 ? vw - edgePad * 2 : Math.min(360, vw - edgePad * 2);
  const estimatedHeight = measuredPopupHeight > 0 ? measuredPopupHeight : 210;

  const spaceTop = Math.max(0, spotTop - edgePad);
  const spaceBottom = Math.max(0, vh - edgePad - spotBottom);
  const spaceLeft = Math.max(0, spotLeft - edgePad);
  const spaceRight = Math.max(0, vw - edgePad - spotRight);

  const sideMinWidth = Math.min(280, vw - edgePad * 2);
  const candidates: Array<{
    dir: PlacementDirection;
    fits: boolean;
    available: number;
    score: number;
    width: number;
  }> = [
    {
      dir: 'top',
      fits: spaceTop >= estimatedHeight + HAND_CLEARANCE,
      available: spaceTop,
      score: spaceTop - (estimatedHeight + HAND_CLEARANCE),
      width: defaultPopupWidth,
    },
    {
      dir: 'bottom',
      fits: spaceBottom >= estimatedHeight + HAND_CLEARANCE,
      available: spaceBottom,
      score: spaceBottom - (estimatedHeight + HAND_CLEARANCE),
      width: defaultPopupWidth,
    },
    {
      dir: 'left',
      fits: vw >= 540 && spaceLeft >= sideMinWidth + HAND_CLEARANCE,
      available: spaceLeft,
      score:
        vw >= 540
          ? spaceLeft - (Math.min(defaultPopupWidth, spaceLeft - HAND_CLEARANCE) + HAND_CLEARANCE) - 24
          : -9999,
      width: clamp(spaceLeft - HAND_CLEARANCE, sideMinWidth, defaultPopupWidth),
    },
    {
      dir: 'right',
      fits: vw >= 540 && spaceRight >= sideMinWidth + HAND_CLEARANCE,
      available: spaceRight,
      score:
        vw >= 540
          ? spaceRight - (Math.min(defaultPopupWidth, spaceRight - HAND_CLEARANCE) + HAND_CLEARANCE) - 24
          : -9999,
      width: clamp(spaceRight - HAND_CLEARANCE, sideMinWidth, defaultPopupWidth),
    },
  ];

  const fitting = candidates.filter((c) => c.fits);
  let chosen: (typeof candidates)[number];

  if (fitting.length > 0) {
    fitting.sort((a, b) => b.score - a.score);
    chosen = fitting[0];
  } else {
    const verticalFallback = [candidates[0], candidates[1]].sort(
      (a, b) => b.available - a.available,
    )[0];
    const sideBest = [candidates[2], candidates[3]].sort(
      (a, b) => b.available - a.available,
    )[0];
    if (
      vw >= 540 &&
      sideBest.available >= sideMinWidth + HAND_CLEARANCE * 0.8 &&
      sideBest.available > verticalFallback.available + 40
    ) {
      chosen = sideBest;
    } else {
      chosen = verticalFallback;
    }
  }

  const placement = chosen.dir;
  const popupWidth = Math.round(
    placement === 'left' || placement === 'right'
      ? Math.max(220, Math.min(defaultPopupWidth, chosen.available - HAND_CLEARANCE))
      : defaultPopupWidth,
  );

  const maxVerticalHeight = Math.max(120, vh - edgePad * 2);
  const popupMaxHeight =
    placement === 'top' || placement === 'bottom'
      ? Math.max(
          110,
          Math.min(maxVerticalHeight, Math.floor(chosen.available - HAND_CLEARANCE)),
        )
      : maxVerticalHeight;

  const effectiveHeight = Math.min(estimatedHeight, popupMaxHeight);

  let popupLeft = edgePad;
  let popupTop = edgePad;
  let handDirection: HandDirection = 'down';
  let handLeft = 0;
  let handTop = 0;
  let handBoxWidth = HAND_SHORT_PX;
  let handBoxHeight = HAND_LONG_PX;

  if (placement === 'top') {
    handDirection = 'down';
    handBoxWidth = HAND_SHORT_PX;
    handBoxHeight = HAND_LONG_PX;
    popupTop = clamp(
      spotTop - HAND_CLEARANCE - effectiveHeight,
      edgePad,
      Math.max(edgePad, spotTop - HAND_CLEARANCE - effectiveHeight),
    );
    popupLeft = clamp(spotCx - popupWidth / 2, edgePad, vw - edgePad - popupWidth);
    const handCx = clamp(spotCx, popupLeft + 12, popupLeft + popupWidth - 12);
    handLeft = Math.round(handCx - handBoxWidth / 2);
    handTop = Math.round(
      clamp(spotTop - HAND_TO_TARGET_GAP - handBoxHeight, edgePad, vh - edgePad - handBoxHeight),
    );
  } else if (placement === 'bottom') {
    handDirection = 'up';
    handBoxWidth = HAND_SHORT_PX;
    handBoxHeight = HAND_LONG_PX;
    popupTop = clamp(
      spotBottom + HAND_CLEARANCE,
      edgePad,
      Math.max(edgePad, vh - edgePad - effectiveHeight),
    );
    popupLeft = clamp(spotCx - popupWidth / 2, edgePad, vw - edgePad - popupWidth);
    const handCx = clamp(spotCx, popupLeft + 12, popupLeft + popupWidth - 12);
    handLeft = Math.round(handCx - handBoxWidth / 2);
    handTop = Math.round(
      clamp(spotBottom + HAND_TO_TARGET_GAP, edgePad, vh - edgePad - handBoxHeight),
    );
  } else if (placement === 'left') {
    handDirection = 'right';
    handBoxWidth = HAND_LONG_PX;
    handBoxHeight = HAND_SHORT_PX;
    popupLeft = clamp(
      spotLeft - HAND_CLEARANCE - popupWidth,
      edgePad,
      Math.max(edgePad, spotLeft - HAND_CLEARANCE - popupWidth),
    );
    popupTop = clamp(spotCy - effectiveHeight / 2, edgePad, vh - edgePad - effectiveHeight);
    const handCy = clamp(spotCy, popupTop + 18, popupTop + effectiveHeight - 18);
    handLeft = Math.round(
      clamp(spotLeft - HAND_TO_TARGET_GAP - handBoxWidth, edgePad, vw - edgePad - handBoxWidth),
    );
    handTop = Math.round(handCy - handBoxHeight / 2);
  } else {
    handDirection = 'left';
    handBoxWidth = HAND_LONG_PX;
    handBoxHeight = HAND_SHORT_PX;
    popupLeft = clamp(
      spotRight + HAND_CLEARANCE,
      edgePad,
      Math.max(edgePad, vw - edgePad - popupWidth),
    );
    popupTop = clamp(spotCy - effectiveHeight / 2, edgePad, vh - edgePad - effectiveHeight);
    const handCy = clamp(spotCy, popupTop + 18, popupTop + effectiveHeight - 18);
    handLeft = Math.round(
      clamp(spotRight + HAND_TO_TARGET_GAP, edgePad, vw - edgePad - handBoxWidth),
    );
    handTop = Math.round(handCy - handBoxHeight / 2);
  }

  return {
    placement,
    handDirection,
    popupLeft: Math.round(popupLeft),
    popupTop: Math.round(popupTop),
    popupWidth,
    popupMaxHeight: Math.round(popupMaxHeight),
    handLeft,
    handTop,
    handBoxWidth,
    handBoxHeight,
    spotTop: Math.round(spotTop),
    spotLeft: Math.round(spotLeft),
    spotWidth: Math.round(spotWidth),
    spotHeight: Math.round(spotHeight),
    spotBorderRadius: snapshot.borderRadius,
  };
}
