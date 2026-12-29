import {
  FIXED_DT,
  PLAYER_MASS,
  RAFT_ALIGN_TOLERANCE,
  RAFT_AREA,
  RAFT_DRY_MASS,
  RAFT_MAX_SUBMERGENCE,
  WATER_DENSITY,
} from './constants.ts';
import type { ArchimedesBasinDef, ArchimedesBasinState, SimEvent } from './types.ts';

/**
 * Pure Archimedes displacement formula: delta_h = V / A.
 */
export function computeWaterHeight(waterVolume: number, area: number, maxVolume: number): number {
  const clampedVol = Math.max(0, Math.min(maxVolume, waterVolume));
  if (area <= 0) return 0;
  return clampedVol / area;
}

/**
 * Pure Archimedes buoyancy submergence depth:
 *   h_sub = (m_raft + m_load) / (rho * A_raft)
 */
export function computeRaftSubmergence(loadMass: number): number {
  const totalMass = RAFT_DRY_MASS + Math.max(0, loadMass);
  return Math.min(RAFT_MAX_SUBMERGENCE, totalMass / (WATER_DENSITY * RAFT_AREA));
}

export function createBasinState(def: ArchimedesBasinDef): ArchimedesBasinState {
  const waterHeight = computeWaterHeight(def.initialVolume, def.area, def.maxVolume);
  const submergence = computeRaftSubmergence(0);
  const raftBaseHeight = waterHeight;
  const effectiveHeight = Math.max(0, raftBaseHeight - submergence * 0.25);
  return {
    ...def,
    waterVolume: def.initialVolume,
    waterHeight,
    raftBaseHeight,
    raftHeight: effectiveHeight,
    raftVel: 0,
    submergence,
    loadMass: 0,
    aligned: waterHeight >= def.requiredHeight - RAFT_ALIGN_TOLERANCE,
    rippleTimer: 0,
  };
}

export function pourVolumeIntoBasin(
  basin: ArchimedesBasinState,
  volume: number,
  events: SimEvent[],
): void {
  const nextVolume = Math.min(basin.maxVolume, basin.waterVolume + volume);
  basin.waterVolume = nextVolume;
  basin.waterHeight = computeWaterHeight(basin.waterVolume, basin.area, basin.maxVolume);
  basin.rippleTimer = 1.0;
  const nowAligned = basin.waterHeight >= basin.requiredHeight - RAFT_ALIGN_TOLERANCE;
  basin.aligned = nowAligned;
  events.push({ type: 'basin_raised', aligned: nowAligned, height: basin.waterHeight });
}

export function findRaftBasinAt(
  basins: ArchimedesBasinState[],
  col: number,
  row: number,
): ArchimedesBasinState | undefined {
  return basins.find((b) => b.raftTiles.some(([rc, rr]) => rc === col && rr === row));
}

/**
 * Steps spring-damped buoyant motion for all pressed-flora rafts.
 */
export function stepBasins(
  basins: ArchimedesBasinState[],
  playerX: number,
  playerY: number,
  carriedVolume: number,
): void {
  const playerCol = Math.floor(playerX);
  const playerRow = Math.floor(playerY);

  for (const basin of basins) {
    const onRaft = basin.raftTiles.some(([c, r]) => c === playerCol && r === playerRow);
    const loadMass = onRaft ? PLAYER_MASS + carriedVolume * 0.55 : 0;
    basin.loadMass = loadMass;
    basin.submergence = computeRaftSubmergence(loadMass);

    // Buoyant target height dips subtly when player stands on the pressed-flora deck.
    const targetHeight = Math.max(
      0,
      basin.waterHeight - (onRaft ? (basin.submergence - computeRaftSubmergence(0)) * 0.65 : 0),
    );
    basin.raftBaseHeight = basin.waterHeight;

    // Critically damped spring for juicy physical bobbing.
    const stiffness = 28;
    const damping = 7.2;
    const force = (targetHeight - basin.raftHeight) * stiffness - basin.raftVel * damping;
    basin.raftVel += force * FIXED_DT;
    basin.raftHeight += basin.raftVel * FIXED_DT;

    basin.aligned = basin.waterHeight >= basin.requiredHeight - RAFT_ALIGN_TOLERANCE;
    if (basin.rippleTimer > 0) {
      basin.rippleTimer = Math.max(0, basin.rippleTimer - FIXED_DT * 1.4);
    }
  }
}
