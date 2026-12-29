import {
  COYOTE_TIME_TICKS,
  FIXED_DT,
  FLUSH_DURATION_TICKS,
  INTERACT_ANIM_TICKS,
  INTERACT_COOLDOWN_TICKS,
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
  sampleElevation,
} from './collision.ts';
import {
  findNearestInteractable,
  findTargetAtWorldPoint,
  spawnInteractionBurst,
} from './interaction.ts';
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
import type { InputState, InteractableTarget, SimulationState } from './types.ts';

/**
 * Executes a validated interaction against a specific mechanism (or drops carried parcel),
 * enforcing a cooldown debounce guard to prevent unintended double-activations.
 */
function activateTarget(sim: SimulationState, target: InteractableTarget | null): boolean {
  if (sim.interactCooldownTicks > 0) return false;

  const carried = getCarriedParcel(sim);
  if (!target) {
    if (carried) {
      carried.state = 'ground';
      carried.x = sim.player.x;
      carried.y = sim.player.y;
      carried.z = 0;
      sim.player.carriedParcelId = null;
      sim.interactCooldownTicks = INTERACT_COOLDOWN_TICKS;
      sim.player.interactAnimTicks = INTERACT_ANIM_TICKS;
      return true;
    }
    return false;
  }

  if (!target.available) {
    sim.toastText = target.label;
    sim.toastTimer = 1.6;
    return false;
  }

  let succeeded = false;
  switch (target.kind) {
    case 'screw': {
      succeeded = rotateScrew(sim, target.id);
      if (succeeded) {
        const screw = sim.screws.find((s) => s.id === target.id);
        spawnInteractionBurst(sim, target.x, target.y, screw?.aligned ? '#6fe3c8' : '#f2d88d');
        sim.screenShake = Math.min(1, sim.screenShake + 0.08);
      }
      break;
    }
    case 'press': {
      if (carried) {
        succeeded = deliverParcelToPress(sim, carried, target.id);
        spawnInteractionBurst(sim, target.x, target.y, succeeded ? '#55e0a8' : '#e04f3a');
      }
      break;
    }
    case 'basin': {
      if (carried) {
        succeeded = deliverParcelToBasin(sim, carried, target.id);
        spawnInteractionBurst(sim, target.x, target.y, '#55d6eb');
      }
      break;
    }
    case 'filter': {
      if (carried && carried.purity < 0.99) {
        carried.purity = 1.0;
        sim.toastText = 'Water parcel purified!';
        sim.toastTimer = 1.8;
        sim.pendingEvents.push({ type: 'parcel_purified' });
        spawnInteractionBurst(sim, target.x, target.y, '#7ce2ef');
        succeeded = true;
      }
      break;
    }
    case 'valve': {
      succeeded = triggerValve(sim, target.id);
      if (succeeded) {
        spawnInteractionBurst(sim, target.x, target.y, '#7ce2ef');
      }
      break;
    }
    case 'cistern': {
      if (!carried) {
        succeeded = Boolean(spawnParcelFromCistern(sim, target.id));
        if (succeeded) {
          spawnInteractionBurst(sim, target.x, target.y, '#55d6eb');
        }
      }
      break;
    }
    case 'parcel': {
      if (!carried) {
        const parcel = sim.parcels.find((p) => p.id === target.id && p.state === 'ground');
        if (parcel) {
          parcel.state = 'carried';
          sim.player.carriedParcelId = parcel.id;
          sim.pendingEvents.push({ type: 'parcel_pickup', volume: parcel.volume });
          spawnInteractionBurst(sim, target.x, target.y, '#55d6eb');
          succeeded = true;
        }
      }
      break;
    }
  }

  if (succeeded) {
    sim.interactCooldownTicks = INTERACT_COOLDOWN_TICKS;
    sim.player.interactAnimTicks = INTERACT_ANIM_TICKS;
    sim.pendingEvents.push({ type: 'player_interact' });
  }
  return succeeded;
}

function triggerValve(sim: SimulationState, valveId: string): boolean {
  const valve = sim.valves.find((v) => v.id === valveId);
  if (!valve || valve.cooldownTicks > 0) return false;
  valve.activeTicks = FLUSH_DURATION_TICKS;
  valve.cooldownTicks = FLUSH_DURATION_TICKS + 120;
  sim.toastText = 'Flush valve open — spore lane cleared!';
  sim.toastTimer = 2.0;
  sim.pendingEvents.push({ type: 'valve_flush', id: valve.id });
  return true;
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
    for (let i = sim.tileDebris.length - 1; i >= 0; i--) {
      const d = sim.tileDebris[i];
      d.life += FIXED_DT;
      d.x += d.vx * FIXED_DT;
      d.y += d.vy * FIXED_DT;
      d.vy += 4.2 * FIXED_DT;
      d.rotation += d.rotSpeed * FIXED_DT;
      if (d.life >= d.maxLife) sim.tileDebris.splice(i, 1);
    }
    stepParcels(sim, FIXED_DT);
    stepSpores(sim, getCarriedParcel(sim));
    return;
  }

  const carried = getCarriedParcel(sim);

  // Relax squash/stretch & transient animation/debounce timers smoothly.
  sim.player.squashX += (1 - sim.player.squashX) * 0.24;
  sim.player.squashY += (1 - sim.player.squashY) * 0.24;
  if (sim.player.interactAnimTicks > 0) sim.player.interactAnimTicks -= 1;
  if (sim.interactCooldownTicks > 0) sim.interactCooldownTicks -= 1;
  if (sim.player.landDust > 0) sim.player.landDust = Math.max(0, sim.player.landDust - FIXED_DT * 3.0);

  for (let i = sim.interactionBursts.length - 1; i >= 0; i--) {
    const b = sim.interactionBursts[i];
    b.life += FIXED_DT;
    if (b.life >= b.maxLife) sim.interactionBursts.splice(i, 1);
  }

  // Update nearest proximity interaction indicator.
  sim.activeTarget = findNearestInteractable(sim);

  // Actions: keyboard interact OR direct mouse click on an in-range mechanism.
  if (input.interactPressed) {
    activateTarget(sim, sim.activeTarget);
  } else if (
    input.clickWorldX !== undefined &&
    input.clickWorldX !== null &&
    input.clickWorldY !== undefined &&
    input.clickWorldY !== null
  ) {
    const clickedTarget = findTargetAtWorldPoint(sim, input.clickWorldX, input.clickWorldY);
    if (clickedTarget) {
      activateTarget(sim, clickedTarget);
    }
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

  // Step debris particles (tumbling limestone shards & conservatory dust clouds).
  for (let i = sim.tileDebris.length - 1; i >= 0; i--) {
    const d = sim.tileDebris[i];
    d.life += FIXED_DT;
    d.x += d.vx * FIXED_DT;
    d.y += d.vy * FIXED_DT;
    d.vy += 4.2 * FIXED_DT; // gentle gravity pull into sunken conservatory abyss
    d.rotation += d.rotSpeed * FIXED_DT;
    if (d.life >= d.maxLife) sim.tileDebris.splice(i, 1);
  }

  // Step tiles & watch for collapse shake + tumbling debris bursts.
  const eventCountBefore = sim.pendingEvents.length;
  stepTiles(sim.tiles, sim.pendingEvents);
  for (let i = eventCountBefore; i < sim.pendingEvents.length; i++) {
    const ev = sim.pendingEvents[i];
    if (ev.type === 'tile_collapse') {
      sim.screenShake = Math.min(1, sim.screenShake + 0.35);
      spawnTileCollapseDebris(sim, ev.col, ev.row);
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
      const causeTile = sim.tiles[Math.floor(sim.player.y)]?.[Math.floor(sim.player.x)];
      const reason =
        causeTile?.kind === 'unstable' || causeTile?.kind === 'unstable_heavy'
          ? 'Limestone tile crumbled! Recovering at safe checkpoint (press R to retry).'
          : causeTile?.kind === 'basin'
            ? 'Slipped into the basin channel! Recovering at safe checkpoint (R to retry).'
            : 'Fell into the conservatory abyss! Recovering at safe checkpoint (R to retry).';
      sim.toastText = reason;
      sim.toastTimer = 2.4;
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

/**
 * Spawns deterministic tumbling stone shards & lime dust puffs when a 2.0s tile collapses.
 */
function spawnTileCollapseDebris(sim: SimulationState, col: number, row: number): void {
  const cx = col + 0.5;
  const cy = row + 0.5;
  const shardColors = ['#d8c7a3', '#a59b87', '#e07124', '#c9a252'];
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2 + (col * 0.37 + row * 0.53);
    const spd = 0.8 + (k % 3) * 0.55;
    sim.tileDebris.push({
      x: cx + Math.cos(ang) * 0.18,
      y: cy + Math.sin(ang) * 0.18,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd * 0.65 - 1.1,
      size: 0.08 + (k % 3) * 0.032,
      rotation: ang,
      rotSpeed: (k % 2 === 0 ? 1 : -1) * (4 + k * 0.6),
      life: 0,
      maxLife: 0.65 + (k % 3) * 0.14,
      color: shardColors[k % shardColors.length],
    });
  }
}
