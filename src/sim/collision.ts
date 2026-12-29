import { findRaftBasinAt } from './buoyancy.ts';
import { isTileCollapsed } from './tiles.ts';
import type { SimulationState } from './types.ts';

/**
 * Checks whether a tile coordinate is a solid wall obstacle.
 */
export function isWallAt(sim: SimulationState, col: number, row: number): boolean {
  const tile = sim.tiles[row]?.[col];
  return Boolean(tile && tile.kind === 'wall');
}

/**
 * Checks whether a world coordinate `(x, y)` can be physically entered by the player.
 * Blocks walls, interactive pedestals, unbridged basin water, and elevated ledges
 * unless the player has risen high enough on an Archimedes pressed-flora raft.
 */
export function canStandAt(
  sim: SimulationState,
  x: number,
  y: number,
  currentElevation: number,
): boolean {
  const col = Math.floor(x);
  const row = Math.floor(y);
  if (col < 0 || col >= sim.chamber.cols || row < 0 || row >= sim.chamber.rows) {
    return false;
  }
  const tile = sim.tiles[row][col];
  if (tile.kind === 'wall') return false;

  // Pedestals and rotating Archimedes screw housings are solid props you interact with beside them.
  if (
    tile.kind === 'cistern' ||
    tile.kind === 'press' ||
    tile.kind === 'filter' ||
    tile.kind === 'valve' ||
    tile.kind === 'screw'
  ) {
    return false;
  }

  // Basin water tiles are only walkable across a floating pressed-flora raft deck.
  if (tile.kind === 'basin') {
    const basin = findRaftBasinAt(sim.basins, col, row);
    if (!basin) return false;
    return basin.waterHeight >= 0.2;
  }

  // Elevated terrace ledges require an aligned buoyant raft when stepping up from ground level.
  if (tile.elevation > currentElevation + 0.35) {
    return false;
  }

  return true;
}

/**
 * Checks whether a circular explorer body centered at `(x, y)` with `radius`
 * can safely occupy the tile grid without passing through walls, pedestals,
 * unbridged water channels, or unaligned elevated platforms.
 */
export function canOccupyCircle(
  sim: SimulationState,
  x: number,
  y: number,
  radius: number,
  currentElevation: number,
): boolean {
  const r = Math.max(0.05, radius);
  const diag = r * 0.7071;
  const probes: Array<[number, number]> = [
    [x, y],
    [x + r, y],
    [x - r, y],
    [x, y + r],
    [x, y - r],
    [x + diag, y + diag],
    [x - diag, y + diag],
    [x + diag, y - diag],
    [x - diag, y - diag],
  ];
  for (const [px, py] of probes) {
    if (!canStandAt(sim, px, py, currentElevation)) {
      return false;
    }
  }
  return true;
}

/**
 * Determines the ground elevation at `(x, y)` including rising Archimedes rafts.
 */
export function sampleElevation(sim: SimulationState, x: number, y: number): number {
  const col = Math.floor(x);
  const row = Math.floor(y);
  const tile = sim.tiles[row]?.[col];
  if (!tile) return 0;
  if (tile.kind === 'basin') {
    const basin = findRaftBasinAt(sim.basins, col, row);
    if (basin) return basin.raftHeight;
  }
  return tile.elevation;
}

/**
 * Returns true if the player has solid footing under `(x, y)` (accounting for collapsed tiles).
 */
export function hasFooting(sim: SimulationState, x: number, y: number): boolean {
  const col = Math.floor(x);
  const row = Math.floor(y);
  const tile = sim.tiles[row]?.[col];
  if (!tile) return false;
  if (tile.kind === 'void') return false;
  if (tile.kind === 'basin') {
    const basin = findRaftBasinAt(sim.basins, col, row);
    return Boolean(basin && basin.waterHeight >= 0.2);
  }
  if (isTileCollapsed(tile)) return false;
  return true;
}

/**
 * Checks whether a tile coordinate is a solid non-walkable pedestal/mechanism.
 */
export function isSolidPropAt(sim: SimulationState, col: number, row: number): boolean {
  const tile = sim.tiles[row]?.[col];
  if (!tile) return false;
  return (
    tile.kind === 'wall' ||
    tile.kind === 'cistern' ||
    tile.kind === 'press' ||
    tile.kind === 'filter' ||
    tile.kind === 'valve' ||
    tile.kind === 'screw'
  );
}

/**
 * Finds the nearest safe walkable tile center beside `(col, row)` so dropped,
 * purified, or rejected water parcels never rest stuck inside a solid mechanism.
 */
export function findSafeAdjacentSpot(
  sim: SimulationState,
  col: number,
  row: number,
  preferX: number,
  preferY: number,
): { x: number; y: number } {
  const offsets: Array<[number, number]> = [
    [0, 1],
    [0, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ];
  let best: { x: number; y: number; dist: number } | null = null;
  for (const [dc, dr] of offsets) {
    const nc = col + dc;
    const nr = row + dr;
    const tile = sim.tiles[nr]?.[nc];
    if (!tile) continue;
    if (isSolidPropAt(sim, nc, nr) || tile.kind === 'void' || isTileCollapsed(tile)) continue;
    if (tile.kind === 'basin') {
      const basin = findRaftBasinAt(sim.basins, nc, nr);
      if (!basin || basin.waterHeight < 0.2) continue;
    }
    const cx = nc + 0.5;
    const cy = nr + 0.5;
    const dist = Math.hypot(cx - preferX, cy - preferY);
    if (!best || dist < best.dist) {
      best = { x: cx, y: cy, dist };
    }
  }
  return best ? { x: best.x, y: best.y } : { x: preferX, y: preferY };
}

/**
 * Ray-marches a water parcel toss from `(startX, startY)` toward `(targetX, targetY)`
 * at fine sub-tile resolution (`24` steps), clamping inside chamber bounds and
 * stopping cleanly before solid conservatory walls to prevent corner tunneling.
 */
export function clampTossTarget(
  sim: SimulationState,
  startX: number,
  startY: number,
  rawTargetX: number,
  rawTargetY: number,
): { x: number; y: number } {
  const tx = Math.max(0.5, Math.min(sim.chamber.cols - 0.5, rawTargetX));
  const ty = Math.max(0.5, Math.min(sim.chamber.rows - 0.5, rawTargetY));

  let finalX = tx;
  let finalY = ty;
  const steps = 24;
  for (let i = 1; i <= steps; i++) {
    const sx = startX + ((tx - startX) * i) / steps;
    const sy = startY + ((ty - startY) * i) / steps;
    if (isWallAt(sim, Math.floor(sx), Math.floor(sy))) {
      finalX = startX + ((tx - startX) * (i - 1)) / steps;
      finalY = startY + ((ty - startY) * (i - 1)) / steps;
      break;
    }
  }
  // Guarantee final coordinate never lands inside a wall tile due to rounding.
  if (isWallAt(sim, Math.floor(finalX), Math.floor(finalY))) {
    return { x: startX, y: startY };
  }
  return { x: finalX, y: finalY };
}

/**
 * Utility distance check for contextual interactions and parcel delivery radii.
 */
export function isWithinRadius(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  radius: number,
): boolean {
  return Math.hypot(ax - bx, ay - by) <= radius;
}
