import {
  COYOTE_TIME_TICKS,
  FIXED_DT,
  FLUSH_DURATION_TICKS,
  PARCEL_SPEED_FACTOR,
  PLAYER_BASE_SPEED,
  PLAYER_RADIUS,
} from './constants.ts';
import { findRaftBasinAt, stepBasins } from './buoyancy.ts';
import {
  deliverParcelToBasin,
  deliverParcelToPress,
  getCarriedParcel,
  spawnParcelFromCistern,
  stepParcels,
  tossCarriedParcel,
} from './parcels.ts';
import { stepSpores } from './spores.ts';
import { isTileCollapsed, stepTiles, triggerTileIfUnstable } from './tiles.ts';
import type { InputState, SimulationState } from './types.ts';

/**
 * Checks whether a tile coordinate can be physically entered by the player.
 */
function canStandAt(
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

  // Pedestals and locked arches are solid props you stand beside (or walk onto when arch unseals).
  if (tile.kind === 'cistern' || tile.kind === 'press' || tile.kind === 'filter' || tile.kind === 'valve') {
    return false;
  }

  // Basin water tiles are only walkable across an Archimedes pressed-flora raft deck.
  if (tile.kind === 'basin') {
    const basin = findRaftBasinAt(sim.basins, col, row);
    if (!basin) return false;
    return basin.waterHeight >= 0.2;
  }

  // Elevated terrace ledges require an aligned buoyant raft bridge when coming up from elevation 0.
  if (tile.elevation > currentElevation + 0.35) {
    // Allow if stepping directly from an aligned raft or already high enough.
    return false;
  }

  return true;
}

/**
 * Determines the ground elevation at `(x, y)` (accounting for rising Archimedes rafts).
 */
function sampleElevation(sim: SimulationState, x: number, y: number): number {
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
 * Returns true if the player has solid footing under `(x, y)`.
 */
function hasFooting(sim: SimulationState, x: number, y: number): boolean {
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
 * Executes contextual interact (`E` / `Space`).
 */
function handleInteract(sim: SimulationState): void {
  const px = sim.player.x;
  const py = sim.player.y;
  const carried = getCarriedParcel(sim);

  // 1. If carrying a parcel, prefer depositing into nearby Press -> Basin -> Filter.
  if (carried) {
    for (const press of sim.presses) {
      if (press.complete) continue;
      if (Math.hypot(px - (press.col + 0.5), py - (press.row + 0.5)) <= 1.35) {
        deliverParcelToPress(sim, carried, press.id);
        return;
      }
    }

    for (const basin of sim.basins) {
      const nearIntake =
        Math.hypot(px - (basin.intakeTile[0] + 0.5), py - (basin.intakeTile[1] + 0.5)) <= 1.35;
      const nearBasinEdge = basin.basinTiles.some(
        ([bc, br]) => Math.hypot(px - (bc + 0.5), py - (br + 0.5)) <= 1.25,
      );
      if (nearIntake || nearBasinEdge) {
        deliverParcelToBasin(sim, carried, basin.id);
        return;
      }
    }

    // Check charcoal filter purification.
    for (let r = 0; r < sim.chamber.rows; r++) {
      for (let c = 0; c < sim.chamber.cols; c++) {
        if (sim.tiles[r][c].kind === 'filter') {
          if (Math.hypot(px - (c + 0.5), py - (r + 0.5)) <= 1.35) {
            if (carried.purity < 0.99) {
              carried.purity = 1.0;
              sim.toastText = 'Water parcel purified!';
              sim.toastTimer = 1.8;
              sim.pendingEvents.push({ type: 'parcel_purified' });
            }
            return;
          }
        }
      }
    }

    // Allow pulling a water-flush valve even while carrying water.
    for (const valve of sim.valves) {
      if (Math.hypot(px - (valve.col + 0.5), py - (valve.row + 0.5)) <= 1.35) {
        triggerValve(sim, valve.id);
        return;
      }
    }

    // Otherwise gently set parcel down right on the player's current safe tile.
    carried.state = 'ground';
    carried.x = px;
    carried.y = py;
    carried.z = 0;
    sim.player.carriedParcelId = null;
    return;
  }

  // 2. Empty-handed: pick up nearby ground parcel first.
  for (const parcel of sim.parcels) {
    if (parcel.state === 'ground' && Math.hypot(px - parcel.x, py - parcel.y) <= 0.95) {
      parcel.state = 'carried';
      sim.player.carriedParcelId = parcel.id;
      sim.pendingEvents.push({ type: 'parcel_pickup', volume: parcel.volume });
      return;
    }
  }

  // 3. Draw fresh water parcel from ready cistern.
  for (const cistern of sim.cisterns) {
    if (!cistern.ready) continue;
    if (Math.hypot(px - (cistern.col + 0.5), py - (cistern.row + 0.5)) <= 1.35) {
      spawnParcelFromCistern(sim, cistern.id);
      return;
    }
  }

  // 4. Pull brass water-flush valve.
  for (const valve of sim.valves) {
    if (Math.hypot(px - (valve.col + 0.5), py - (valve.row + 0.5)) <= 1.35) {
      triggerValve(sim, valve.id);
      return;
    }
  }
}

function triggerValve(sim: SimulationState, valveId: string): void {
  const valve = sim.valves.find((v) => v.id === valveId);
  if (!valve || valve.cooldownTicks > 0) return;
  valve.activeTicks = FLUSH_DURATION_TICKS;
  valve.cooldownTicks = FLUSH_DURATION_TICKS + 120;
  sim.toastText = 'Flush valve open — spore lane cleared!';
  sim.toastTimer = 2.0;
  sim.pendingEvents.push({ type: 'valve_flush', id: valve.id });
}

/**
 * Advances the entire conservatory simulation by exactly 1 fixed tick (1/60s).
 */
export function stepSimulation(sim: SimulationState, input: InputState): void {
  if (sim.chamberComplete) {
    sim.bloomProgress = Math.min(1, sim.bloomProgress + FIXED_DT * 0.6);
    sim.tick += 1;
    return;
  }

  sim.tick += 1;
  sim.stats.elapsedSec += FIXED_DT;

  if (sim.screenShake > 0) {
    sim.screenShake = Math.max(0, sim.screenShake - FIXED_DT * 2.8);
  }
  if (sim.toastTimer > 0) {
    sim.toastTimer = Math.max(0, sim.toastTimer - FIXED_DT);
  }
  if (sim.player.respawnFlash > 0) {
    sim.player.respawnFlash = Math.max(0, sim.player.respawnFlash - FIXED_DT * 2.2);
  }
  for (const press of sim.presses) {
    if (press.pulseTimer > 0) press.pulseTimer = Math.max(0, press.pulseTimer - FIXED_DT * 1.6);
    if (press.rejectedTimer > 0) {
      press.rejectedTimer = Math.max(0, press.rejectedTimer - FIXED_DT * 1.4);
    }
  }

  // Handle brief fall animation & clean respawn at chamber checkpoint.
  if (sim.player.fallingTicks > 0) {
    sim.player.fallingTicks -= 1;
    if (sim.player.fallingTicks === 0) {
      sim.player.x = sim.player.checkpointX;
      sim.player.y = sim.player.checkpointY;
      sim.player.vx = 0;
      sim.player.vy = 0;
      sim.player.elevation = 0;
      sim.player.coyoteTicks = 0;
      sim.player.respawnFlash = 1.0;
    }
    stepTiles(sim.tiles, sim.pendingEvents);
    stepParcels(sim, FIXED_DT);
    stepSpores(sim, getCarriedParcel(sim));
    return;
  }

  const carried = getCarriedParcel(sim);

  // Actions
  if (input.interactPressed) {
    handleInteract(sim);
  }
  if (input.tossPressed) {
    tossCarriedParcel(sim);
  }

  // Movement vector
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const mag = Math.hypot(mx, my);
  if (mag > 0) {
    mx /= mag;
    my /= mag;
    sim.player.facingX = mx;
    sim.player.facingY = my;
    sim.player.bobPhase += FIXED_DT * 11;
  } else {
    sim.player.bobPhase += FIXED_DT * 2;
  }

  const updatedCarried = getCarriedParcel(sim);
  const weightFactor = updatedCarried ? PARCEL_SPEED_FACTOR[updatedCarried.volume] : 1.0;
  const wiltFactor = sim.player.wiltTicks > 0 ? 0.52 : 1.0;
  const speed = PLAYER_BASE_SPEED * weightFactor * wiltFactor;

  const targetVx = mx * speed;
  const targetVy = my * speed;
  const accel = mag > 0 ? 0.34 : 0.3;
  sim.player.vx += (targetVx - sim.player.vx) * accel;
  sim.player.vy += (targetVy - sim.player.vy) * accel;

  // Separate axis collision resolution against walls, pedestals & unaligned terrace edges.
  const nextX = sim.player.x + sim.player.vx * FIXED_DT;
  const checkOffsetX = sim.player.vx >= 0 ? PLAYER_RADIUS * 0.72 : -PLAYER_RADIUS * 0.72;
  if (canStandAt(sim, nextX + checkOffsetX, sim.player.y, sim.player.elevation)) {
    sim.player.x = nextX;
  } else {
    sim.player.vx = 0;
  }

  const nextY = sim.player.y + sim.player.vy * FIXED_DT;
  const checkOffsetY = sim.player.vy >= 0 ? PLAYER_RADIUS * 0.72 : -PLAYER_RADIUS * 0.72;
  if (canStandAt(sim, sim.player.x, nextY + checkOffsetY, sim.player.elevation)) {
    sim.player.y = nextY;
  } else {
    sim.player.vy = 0;
  }

  // Clamp inside chamber bounds.
  sim.player.x = Math.max(PLAYER_RADIUS, Math.min(sim.chamber.cols - PLAYER_RADIUS, sim.player.x));
  sim.player.y = Math.max(PLAYER_RADIUS, Math.min(sim.chamber.rows - PLAYER_RADIUS, sim.player.y));

  // Sample ground elevation and update Archimedes buoyancy spring dynamics.
  stepBasins(sim.basins, sim.player.x, sim.player.y, updatedCarried?.volume ?? 0);
  sim.player.elevation = sampleElevation(sim, sim.player.x, sim.player.y);

  // Trigger unstable tile beneath player (exact 2.000s commit-on-trigger timer).
  const pCol = Math.floor(sim.player.x);
  const pRow = Math.floor(sim.player.y);
  const underTile = sim.tiles[pRow]?.[pCol];
  if (underTile) {
    triggerTileIfUnstable(underTile, updatedCarried?.volume ?? 0, sim.pendingEvents);
  }

  // Step tiles & watch for collapse shake events.
  const eventCountBefore = sim.pendingEvents.length;
  stepTiles(sim.tiles, sim.pendingEvents);
  for (let i = eventCountBefore; i < sim.pendingEvents.length; i++) {
    if (sim.pendingEvents[i].type === 'tile_collapse') {
      sim.screenShake = Math.min(1, sim.screenShake + 0.35);
    }
  }

  // Check footing with brief coyote forgiveness before falling into abyss.
  if (hasFooting(sim, sim.player.x, sim.player.y)) {
    sim.player.coyoteTicks = 0;
    // Update checkpoint only when standing on safe solid stone/start/cloche.
    if (
      underTile &&
      (underTile.kind === 'safe_start' || underTile.kind === 'cloche') &&
      underTile.elevation === 0
    ) {
      sim.player.checkpointX = underTile.col + 0.5;
      sim.player.checkpointY = underTile.row + 0.5;
    }
  } else {
    sim.player.coyoteTicks += 1;
    if (sim.player.coyoteTicks >= COYOTE_TIME_TICKS) {
      sim.player.fallingTicks = 28;
      sim.player.fallOriginX = sim.player.x;
      sim.player.fallOriginY = sim.player.y;
      sim.stats.falls += 1;
      sim.screenShake = Math.min(1, sim.screenShake + 0.45);
      // Drop carried parcel safely if player falls so cistern replenishes if lost.
      if (updatedCarried) {
        updatedCarried.state = 'lost';
        sim.stats.parcelsLost += 1;
        sim.player.carriedParcelId = null;
        sim.pendingEvents.push({ type: 'parcel_splash_lost' });
      }
      sim.pendingEvents.push({ type: 'player_fall' });
    }
  }

  // Step parcels & spores.
  stepParcels(sim, FIXED_DT);
  stepSpores(sim, getCarriedParcel(sim));

  // Unseal exit arch once every Specimen Press is watered.
  if (!sim.archOpen && sim.presses.every((p) => p.complete)) {
    sim.archOpen = true;
    sim.toastText = 'Brass Arch unsealed — proceed onward!';
    sim.toastTimer = 3.0;
    sim.pendingEvents.push({ type: 'arch_unsealed' });
  }

  // Step onto unsealed arch to complete chamber.
  if (sim.archOpen) {
    const exitX = sim.chamber.exit[0] + 0.5;
    const exitY = sim.chamber.exit[1] + 0.5;
    if (Math.hypot(sim.player.x - exitX, sim.player.y - exitY) <= 0.62) {
      sim.chamberComplete = true;
      if (sim.chamberIndex >= sim.totalChambers - 1) {
        sim.gameComplete = true;
        sim.pendingEvents.push({ type: 'game_complete' });
      } else {
        sim.pendingEvents.push({ type: 'chamber_complete' });
      }
    }
  }

  // Ensure carried variable unused warning never triggers if refactored.
  void carried;
}

/**
 * Helper to drain queued events once per frame for audio/VFX.
 */
export function drainEvents(sim: SimulationState) {
  const out = sim.pendingEvents.slice();
  sim.pendingEvents.length = 0;
  return out;
}
