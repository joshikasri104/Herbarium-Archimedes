export interface RenderViewport {
  tileSize: number;
  offsetX: number;
  offsetY: number;
  boardW: number;
  boardH: number;
  cssWidth: number;
  cssHeight: number;
  compact: boolean;
}

/**
 * Computes a guaranteed single-screen responsive viewport so the entire
 * conservatory chamber (including wall cornices, raised terrace lifts,
 * upper cistern pipes, and HUD clearance) stays fully visible at any screen size.
 */
export function computeViewport(
  cssWidth: number,
  cssHeight: number,
  cols: number,
  rows: number,
): RenderViewport {
  const safeW = Math.max(320, cssWidth);
  const safeH = Math.max(240, cssHeight);
  const compact = safeW < 720 || safeH < 560;

  // Reserve space for top HUD + upper cistern gallery + bottom key-hint strip.
  const padX = Math.max(compact ? 14 : 36, safeW * (compact ? 0.035 : 0.065));
  const padTop = Math.max(compact ? 74 : 108, safeH * (compact ? 0.14 : 0.165));
  const padBottom = Math.max(compact ? 52 : 76, safeH * (compact ? 0.095 : 0.115));

  const availW = Math.max(180, safeW - padX * 2);
  const availH = Math.max(140, safeH - padTop - padBottom);

  // Account for 2.5D tile extrusion & wall cornice overhang above row 0.
  const effectiveCols = cols + 0.35;
  const effectiveRows = rows + 0.72;

  const tileSize = Math.max(
    14,
    Math.floor(Math.min(availW / effectiveCols, availH / effectiveRows)),
  );
  const boardW = tileSize * cols;
  const boardH = tileSize * rows;

  const offsetX = Math.floor((safeW - boardW) * 0.5);
  const offsetY = Math.floor(padTop + (availH - boardH) * 0.5 + tileSize * 0.16);

  return {
    tileSize,
    offsetX,
    offsetY,
    boardW,
    boardH,
    cssWidth: safeW,
    cssHeight: safeH,
    compact,
  };
}
