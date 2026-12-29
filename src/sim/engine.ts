import {
  COYOTE_TIME_TICKS,
  FIXED_DT,
  FLUSH_DURATION_TICKS,
  INTERACT_ANIM_TICKS,
  JUMP_BUFFER_TICKS,
  JUMP_CLEAR_HEIGHT,
  JUMP_GRAVITY,
  JUMP_VELOCITY,
  PARCEL_SPEED_FACTOR,
  PLAYER_BASE_SPEED,
  PLAYER_RADIUS,
} from './constants.ts';
import { rotateScrew, stepScrews } from './archimedesScrew.ts';
import { stepBasins } from './buoyancy.ts';
import { stepChannels } from './channels.ts';
import {
  canOccupyCircle,
  hasFooting,
  isWithinRadius,
  sampleElevation,
} from './collision.ts';
import {
  deliverParcelToBasin,
  deliverParcelToPress,
  getCarriedParcel,
  spawnParcelFromCistern,
  stepParcels,
  tossCarriedParcel,
} from './parcels.ts';
import { stepSpores } from './spores.ts';
import { stepTiles, triggerTileIfUnstable } from './tiles.ts';
import type { InputState, SimulationState } from './types.ts';

/**
 * Executes contextual interact (`E` / `Space`).
 */
function handleInteract(sim: SimulationState): void {
  const px = sim.player.x;
  const py = sim.player.y;
  const carried = getCarriedParcel(sim);
  sim.player.interactAnimTicks = INTERACT_ANIM_TICKS;
  sim.pendingEvents.push({ type: 'player_interact' });

  // 1. If carrying a parcel, prefer depositing into nearby Press -> Basin -> Filter.
  if (carried) {
    for (const press of sim.presses) {
      if (press.complete) continue;
      if (isWithinRadius(px, py, press.col + 0.5, press.row + 0.5, 1.35)) {
        deliverParcelToPress(sim, carried, press.id);
        return;
      }
    }

    for (const basin of sim.basins) {
      const nearIntake = isWithinRadius(
        px,
        py,
        basin.intakeTile[0] + 0.5,
        basin.intakeTile[1] + 0.5,
        1.35,
      );
      const nearBasinEdge = basin.basinTiles.some(([bc, br]) =>
        isWithinRadius(px, py, bc + 0.5, br + 0.5, 1.25),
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
          if (isWithinRadius(px, py, c + 0.5, r + 0.5, 1.35)) {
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
      if (isWithinRadius(px, py, valve.col + 0.5, valve.row + 0.5, 1.35)) {
        triggerValve(sim, valve.id);
        return;
      }
    }

    // Allow rotating an Archimedes pressed-flora screw mechanism even while carrying water.
    for (const screw of sim.screws) {
      if (isWithinRadius(px, py, screw.col + 0.5, screw.row + 0.5, 1.35)) {
        rotateScrew(sim, screw.id);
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
    if (parcel.state === 'ground' && isWithinRadius(px, py, parcel.x, parcel.y, 0.95)) {
      parcel.state = 'carried';
      sim.player.carriedParcelId = parcel.id;
      sim.pendingEvents.push({ type: 'parcel_pickup', volume: parcel.volume });
      return;
    }
  }

  // 3. Draw fresh water parcel from ready cistern.
  for (const cistern of sim.cisterns) {
    if (!cistern.ready) continue;
    if (isWithinRadius(px, py, cistern.col + 0.5, cistern.row + 0.5, 1.35)) {
      spawnParcelFromCistern(sim, cistern.id);
      return;
    }
  }

  // 4. Pull brass water-flush valve.
  for (const valve of sim.valves) {
    if (isWithinRadius(px, py, valve.col + 0.5, valve.row + 0.5, 1.35)) {
      triggerValve(sim, valve.id);
      return;
    }
  }

  // 5. Rotate pressed-flora Archimedes screw mechanism 90° clockwise.
  for (const screw of sim.screws) {
    if (isWithinRadius(px, py, screw.col + 0.5, screw.row + 0.5, 1.35)) {
      rotateScrew(sim, screw.id);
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
      sim.player.z = 0;
      sim.player.vx = 0;
      sim.player.vy = 0;
      sim.player.vz = 0;
      sim.player.isGrounded = true;
      sim.player.jumpBufferTicks = 0;
      sim.player.elevation = 0;
      sim.player.coyoteTicks = 0;
      sim.player.squashX = 1.18;
      sim.player.squashY = 0.84;
      sim.player.landDust = 1.0;
      sim.player.respawnFlash = 1.0;
    }
    stepTiles(sim.tiles, sim.pendingEvents);
    stepParcels(sim, FIXED_DT);
    stepSpores(sim, getCarriedParcel(sim));
    return;
  }

  const carried = getCarriedParcel(sim);

  // Relax squash/stretch & transient animation timers smoothly back to rest.
  sim.player.squashX += (1 - sim.player.squashX) * 0.24;
  sim.player.squashY += (1 - sim.player.squashY) * 0.24;
  if (sim.player.interactAnimTicks > 0) sim.player.interactAnimTicks -= 1;
  if (sim.player.landDust > 0) sim.player.landDust = Math.max(0, sim.player.landDust - FIXED_DT * 3.0);

  // Actions
  if (input.interactPressed) {
    handleInteract(sim);
  }
  if (input.tossPressed) {
    tossCarriedParcel(sim);
  }

  // Buffer jump presses so early taps right before landing still execute crisply.
  if (input.jumpPressed) {
    sim.player.jumpBufferTicks = JUMP_BUFFER_TICKS;
  } else if (sim.player.jumpBufferTicks > 0) {
    sim.player.jumpBufferTicks -= 1;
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
    if (Math.abs(mx) > 0.1) {
      sim.player.facingSign = mx > 0 ? 1 : -1;
    }
    sim.player.bobPhase += FIXED_DT * 11;
    sim.player.walkPhase += FIXED_DT * (sim.player.isGrounded ? 13 : 4);
  } else {
    sim.player.bobPhase += FIXED_DT * 2;
  }

  const updatedCarried = getCarriedParcel(sim);
  const weightFactor = updatedCarried ? PARCEL_SPEED_FACTOR[updatedCarried.volume] : 1.0;
  const wiltFactor = sim.player.wiltTicks > 0 ? 0.52 : 1.0;
  const speed = PLAYER_BASE_SPEED * weightFactor * wiltFactor;

  const targetVx = mx * speed;
  const targetVy = my * speed;
  const accel = sim.player.isGrounded ? (mag > 0 ? 0.36 : 0.32) : mag > 0 ? 0.22 : 0.12;
  sim.player.vx += (targetVx - sim.player.vx) * accel;
  sim.player.vy += (targetVy - sim.player.vy) * accel;

  // Execute buffered jump if grounded or within coyote window.
  if (
    sim.player.jumpBufferTicks > 0 &&
    (sim.player.isGrounded || sim.player.coyoteTicks < COYOTE_TIME_TICKS)
  ) {
    const jumpWeightScale = updatedCarried ? 0.88 : 1.0;
    sim.player.vz = JUMP_VELOCITY * jumpWeightScale;
    sim.player.isGrounded = false;
    sim.player.jumpBufferTicks = 0;
    sim.player.coyoteTicks = 0;
    sim.player.squashX = 0.86;
    sim.player.squashY = 1.18;
    sim.player.landDust = 0.7;
    sim.pendingEvents.push({ type: 'player_jump' });
  }

  // Update vertical jump arc with gravity & landing detection.
  if (!sim.player.isGrounded || sim.player.z > 0) {
    sim.player.vz -= JUMP_GRAVITY * FIXED_DT;
    sim.player.z += sim.player.vz * FIXED_DT;
    if (sim.player.z <= 0) {
      sim.player.z = 0;
      sim.player.vz = 0;
      sim.player.isGrounded = true;
      sim.player.squashX = 1.18;
      sim.player.squashY = 0.84;
      sim.player.landDust = 1.0;
      sim.pendingEvents.push({ type: 'player_land' });
    }
  }

  // Separate-axis multi-point circle collision against walls, pedestals, water channels & ledges.
  const collisionRadius = PLAYER_RADIUS * 0.86;
  const effectiveElev = sim.player.elevation + sim.player.z * 0.1;
  const nextX = sim.player.x + sim.player.vx * FIXED_DT;
  if (canOccupyCircle(sim, nextX, sim.player.y, collisionRadius, effectiveElev)) {
    sim.player.x = nextX;
  } else {
    sim.player.vx = 0;
  }

  const nextY = sim.player.y + sim.player.vy * FIXED_DT;
  if (canOccupyCircle(sim, sim.player.x, nextY, collisionRadius, effectiveElev)) {
    sim.player.y = nextY;
  } else {
    sim.player.vy = 0;
  }

  // Clamp strictly inside chamber bounds.
  sim.player.x = Math.max(PLAYER_RADIUS, Math.min(sim.chamber.cols - PLAYER_RADIUS, sim.player.x));
  sim.player.y = Math.max(PLAYER_RADIUS, Math.min(sim.chamber.rows - PLAYER_RADIUS, sim.player.y));

  // Sample ground elevation and update Archimedes buoyancy spring dynamics.
  const airborneClear = sim.player.z > JUMP_CLEAR_HEIGHT;
  stepBasins(sim.basins, sim.player.x, sim.player.y, airborneClear ? 0 : (updatedCarried?.volume ?? 0));
  sim.player.elevation = sampleElevation(sim, sim.player.x, sim.player.y);

  // Trigger unstable tile beneath player only while touching down (jumping clears cracks briefly).
  const pCol = Math.floor(sim.player.x);
  const pRow = Math.floor(sim.player.y);
  const underTile = sim.tiles[pRow]?.[pCol];
  if (underTile && !airborneClear) {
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

  // Check footing with brief coyote forgiveness (airborne jumping crosses short voids safely).
  if (airborneClear || hasFooting(sim, sim.player.x, sim.player.y)) {
    if (sim.player.isGrounded) {
      sim.player.coyoteTicks = 0;
    }
    // Update checkpoint only when grounded on safe solid stone/start/cloche.
    if (
      sim.player.isGrounded &&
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

  // Step parcels, botanical channel networks, Archimedes lifting screws & spores.
  stepParcels(sim, FIXED_DT);
  stepChannels(sim);
  stepScrews(sim);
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
