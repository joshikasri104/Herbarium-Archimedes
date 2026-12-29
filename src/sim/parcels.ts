import {
  PARCEL_RESPAWN_TICKS,
  PARCEL_TOSS_DISTANCE,
  PARCEL_TOSS_DURATION,
} from './constants.ts';
import { findRaftBasinAt, pourVolumeIntoBasin } from './buoyancy.ts';
import {
  clampTossTarget,
  findSafeAdjacentSpot,
  isSolidPropAt,
  isWithinRadius,
} from './collision.ts';
import { isTileCollapsed } from './tiles.ts';
import type { SimulationState, WaterParcel } from './types.ts';

export function getCarriedParcel(sim: SimulationState): WaterParcel | undefined {
  if (!sim.player.carriedParcelId) return undefined;
  return sim.parcels.find((p) => p.id === sim.player.carriedParcelId);
}

export function spawnParcelFromCistern(sim: SimulationState, cisternId: string): WaterParcel | null {
  const cistern = sim.cisterns.find((c) => c.id === cisternId);
  if (!cistern) return null;

  const id = `parcel_${sim.nextParcelSeq++}`;
  const parcel: WaterParcel = {
    id,
    sourceCisternId: cistern.id,
    volume: cistern.volume,
    purity: 1.0,
    state: 'carried',
    x: sim.player.x,
    y: sim.player.y,
    z: 0.35,
    startX: cistern.col + 0.5,
    startY: cistern.row + 0.5,
    targetX: sim.player.x,
    targetY: sim.player.y,
    airTime: 0,
    airDuration: PARCEL_TOSS_DURATION,
    sloshPhase: 0,
  };
  sim.parcels.push(parcel);
  sim.player.carriedParcelId = id;
  cistern.ready = false;
  cistern.respawnTicks = 0;
  sim.pendingEvents.push({ type: 'parcel_pickup', volume: cistern.volume });
  return parcel;
}

export function tossCarriedParcel(sim: SimulationState): boolean {
  const parcel = getCarriedParcel(sim);
  if (!parcel) return false;

  const dirLen = Math.hypot(sim.player.facingX, sim.player.facingY) || 1;
  const dx = sim.player.facingX / dirLen;
  const dy = sim.player.facingY / dirLen;

  // Clamp toss inside chamber bounds and stop before solid conservatory walls.
  const { x: finalX, y: finalY } = clampTossTarget(
    sim,
    sim.player.x,
    sim.player.y,
    sim.player.x + dx * PARCEL_TOSS_DISTANCE,
    sim.player.y + dy * PARCEL_TOSS_DISTANCE,
  );

  parcel.state = 'airborne';
  parcel.startX = sim.player.x;
  parcel.startY = sim.player.y;
  parcel.targetX = finalX;
  parcel.targetY = finalY;
  parcel.airTime = 0;
  parcel.airDuration = PARCEL_TOSS_DURATION;
  sim.player.carriedParcelId = null;
  sim.pendingEvents.push({ type: 'parcel_toss', volume: parcel.volume });
  return true;
}

export function deliverParcelToPress(
  sim: SimulationState,
  parcel: WaterParcel,
  pressId: string,
): boolean {
  const press = sim.presses.find((p) => p.id === pressId);
  if (!press || press.complete) return false;

  if (press.minPurity > 0 && parcel.purity < press.minPurity) {
    press.rejectedTimer = 1.1;
    sim.toastText = 'Water spoiled (<70% purity)! Rinse at the Filter Basin or draw fresh water.';
    sim.toastTimer = 2.8;
    sim.pendingEvents.push({ type: 'parcel_rejected' });
    return false;
  }

  press.deliveredVolume += parcel.volume;
  if (parcel.purity >= 0.7) {
    press.pureVolume += parcel.volume;
    sim.stats.parcelsPure += 1;
  }
  sim.stats.parcelsDelivered += 1;
  press.pulseTimer = 1.0;

  if (press.deliveredVolume >= press.requiredVolume) {
    press.complete = true;
  }

  parcel.state = 'delivered';
  if (sim.player.carriedParcelId === parcel.id) {
    sim.player.carriedParcelId = null;
  }
  sim.pendingEvents.push({
    type: 'parcel_delivered',
    pure: parcel.purity >= 0.7,
    pressComplete: press.complete,
  });
  return true;
}

export function deliverParcelToBasin(
  sim: SimulationState,
  parcel: WaterParcel,
  basinId: string,
): boolean {
  const basin = sim.basins.find((b) => b.id === basinId);
  if (!basin) return false;

  pourVolumeIntoBasin(basin, parcel.volume, sim.pendingEvents);
  parcel.state = 'delivered';
  if (sim.player.carriedParcelId === parcel.id) {
    sim.player.carriedParcelId = null;
  }
  return true;
}

export function stepParcels(sim: SimulationState, dt: number): void {
  // Replenish cisterns if active parcels from that cistern are fewer than maxActive.
  for (const cistern of sim.cisterns) {
    if (cistern.ready) continue;
    const activeCount = sim.parcels.filter(
      (p) =>
        p.sourceCisternId === cistern.id &&
        (p.state === 'carried' || p.state === 'ground' || p.state === 'airborne'),
    ).length;
    if (activeCount < cistern.maxActive) {
      cistern.respawnTicks += 1;
      if (cistern.respawnTicks >= PARCEL_RESPAWN_TICKS) {
        cistern.ready = true;
        cistern.respawnTicks = 0;
      }
    }
  }

  // Update parcels
  for (const parcel of sim.parcels) {
    parcel.sloshPhase += dt * (2.5 + parcel.volume * 0.9);

    if (parcel.state === 'carried') {
      parcel.x = sim.player.x + sim.player.facingX * 0.22;
      parcel.y = sim.player.y + sim.player.facingY * 0.16;
      parcel.z = 0.44 + sim.player.z + Math.sin(sim.player.bobPhase * 1.8) * 0.04;
      continue;
    }

    if (parcel.state === 'airborne') {
      parcel.airTime += dt;
      const t = Math.min(1, parcel.airTime / parcel.airDuration);
      parcel.x = parcel.startX + (parcel.targetX - parcel.startX) * t;
      parcel.y = parcel.startY + (parcel.targetY - parcel.startY) * t;
      parcel.z = Math.sin(t * Math.PI) * 1.1 + 0.2;

      if (t >= 1) {
        parcel.z = 0;
        resolveParcelLanding(sim, parcel);
      }
      continue;
    }

    if (parcel.state === 'ground') {
      const col = Math.floor(parcel.x);
      const row = Math.floor(parcel.y);
      const tile = sim.tiles[row]?.[col];
      if (!tile || tile.kind === 'void' || isTileCollapsed(tile)) {
        parcel.state = 'lost';
        sim.stats.parcelsLost += 1;
        sim.toastText = 'Water flask lost — spring cistern is refilling…';
        sim.toastTimer = 2.0;
        sim.pendingEvents.push({ type: 'parcel_splash_lost' });
      } else if (tile.kind === 'basin') {
        const basin = findRaftBasinAt(sim.basins, col, row);
        if (!basin || basin.waterHeight < 0.2) {
          parcel.state = 'lost';
          sim.stats.parcelsLost += 1;
          sim.pendingEvents.push({ type: 'parcel_splash_lost' });
        } else {
          // Ride smoothly on top of the bobbing Archimedes pressed-flora raft.
          parcel.z = basin.raftHeight * 0.52;
        }
      } else if (tile.elevation === 1) {
        parcel.z = 0.52;
      } else {
        parcel.z = 0;
      }
    }
  }

  // Prune only completed/lost historical parcels — active/flowing/held parcels never disappear.
  const inactiveCount = sim.parcels.filter(
    (p) => p.state === 'delivered' || p.state === 'lost',
  ).length;
  if (inactiveCount > 12) {
    sim.parcels = sim.parcels.filter(
      (p) => p.state !== 'delivered' && p.state !== 'lost',
    );
  }
}

function resolveParcelLanding(sim: SimulationState, parcel: WaterParcel): void {
  const col = Math.floor(parcel.x);
  const row = Math.floor(parcel.y);

  // Check press delivery within a generous toss radius.
  for (const press of sim.presses) {
    if (!press.complete && isWithinRadius(parcel.x, parcel.y, press.col + 0.5, press.row + 0.5, 1.05)) {
      if (deliverParcelToPress(sim, parcel, press.id)) return;
      // Rejected contaminated parcel bounces cleanly onto nearest walkable tile beside press.
      const safe = findSafeAdjacentSpot(sim, press.col, press.row, parcel.startX, parcel.startY);
      parcel.state = 'ground';
      parcel.x = safe.x;
      parcel.y = safe.y;
      return;
    }
  }

  // Check Archimedes basin intake OR basin water surface directly (tight radius avoids swallowing adjacent prop tosses).
  for (const basin of sim.basins) {
    const nearIntake = isWithinRadius(
      parcel.x,
      parcel.y,
      basin.intakeTile[0] + 0.5,
      basin.intakeTile[1] + 0.5,
      0.72,
    );
    const inBasin = basin.basinTiles.some(([bc, br]) => bc === col && br === row);
    if (nearIntake || inBasin) {
      deliverParcelToBasin(sim, parcel, basin.id);
      return;
    }
  }

  // Check filter basin purification — pop purified flask safely beside pedestal.
  const tile = sim.tiles[row]?.[col];
  if (tile && tile.kind === 'filter') {
    parcel.purity = 1.0;
    const safe = findSafeAdjacentSpot(sim, col, row, parcel.startX, parcel.startY);
    parcel.x = safe.x;
    parcel.y = safe.y;
    parcel.state = 'ground';
    sim.pendingEvents.push({ type: 'parcel_purified' });
    return;
  }

  // Void / collapsed tile loses the parcel cleanly (cistern replenishes it).
  if (!tile || tile.kind === 'void' || tile.kind === 'wall' || isTileCollapsed(tile)) {
    parcel.state = 'lost';
    sim.stats.parcelsLost += 1;
    sim.pendingEvents.push({ type: 'parcel_splash_lost' });
    return;
  }

  // Prevent resting water flasks from getting stuck inside solid mechanisms (cistern/valve/screw).
  if (isSolidPropAt(sim, col, row)) {
    const safe = findSafeAdjacentSpot(sim, col, row, parcel.startX, parcel.startY);
    parcel.x = safe.x;
    parcel.y = safe.y;
  }

  // Otherwise rests safely on tile.
  parcel.state = 'ground';
}
