import { pourVolumeIntoBasin } from './buoyancy.ts';
import { FIXED_DT } from './constants.ts';
import { deliverParcelToPress } from './parcels.ts';
import type {
  ChannelSegmentDef,
  ChannelSegmentState,
  SimulationState,
  WaterParcel,
} from './types.ts';

export const CHANNEL_EMIT_INTERVAL_TICKS = 110; // ~1.83s between emitted channel parcels
const MAX_ACTIVE_CHANNEL_PARCELS = 6;

export function createChannelState(def: ChannelSegmentDef): ChannelSegmentState {
  return {
    ...def,
    emitTicks: 60, // emits first visible parcel swiftly on chamber entry
    emitIntervalTicks: CHANNEL_EMIT_INTERVAL_TICKS,
    active: !def.requiresScrewId,
  };
}

/**
 * Evaluates whether a channel segment is open for flow given current Archimedes screw alignment.
 */
export function isChannelOpen(sim: SimulationState, ch: ChannelSegmentState): boolean {
  if (!ch.requiresScrewId) return true;
  const screw = sim.screws.find((s) => s.id === ch.requiresScrewId);
  return Boolean(screw && screw.aligned);
}

/**
 * Spawns a visible water container parcel entering the start of a designated botanical channel.
 */
export function spawnChannelParcel(
  sim: SimulationState,
  ch: ChannelSegmentState,
): WaterParcel | null {
  const existingOnSegment = sim.parcels.filter(
    (p) =>
      p.channelId === ch.id && (p.state === 'flowing' || p.state === 'held'),
  );
  // Prevent pile-ups or stuck overcrowding inside one channel.
  if (existingOnSegment.length >= 2) return null;

  const totalChannelParcels = sim.parcels.filter(
    (p) => p.state === 'flowing' || p.state === 'held',
  ).length;
  if (totalChannelParcels >= MAX_ACTIVE_CHANNEL_PARCELS) return null;

  const parcel: WaterParcel = {
    id: `ch_parcel_${sim.nextParcelSeq++}`,
    sourceCisternId: ch.targetCisternId ?? 'channel',
    volume: 1,
    purity: 1.0,
    state: isChannelOpen(sim, ch) ? 'flowing' : 'held',
    x: ch.from[0] + 0.5,
    y: ch.from[1] + 0.5,
    z: ch.fromElevation,
    startX: ch.from[0] + 0.5,
    startY: ch.from[1] + 0.5,
    targetX: ch.to[0] + 0.5,
    targetY: ch.to[1] + 0.5,
    airTime: 0,
    airDuration: 0.42,
    sloshPhase: 0,
    channelId: ch.id,
    channelProgress: 0,
  };
  sim.parcels.push(parcel);
  return parcel;
}

/**
 * Advances all designated botanical channels and every flowing/held water parcel.
 * Guarantees:
 *  - Parcels respond live to Archimedes rotation alignment (`flowing` ↔ `held`).
 *  - Held parcels wait visibly at misaligned intake gates without disappearing or getting stuck.
 *  - Elevation (`z`) interpolates realistically across connected platforms and lifts.
 *  - Delivery smoothly transfers water into linked cisterns, basins, presses, or next channels.
 */
export function stepChannels(sim: SimulationState): void {
  // 1. Update open/closed flow state & auto-emit visible parcels from lower channels.
  for (const ch of sim.channels) {
    ch.active = isChannelOpen(sim, ch);
    if (!ch.autoEmit) continue;

    ch.emitTicks += 1;
    if (ch.emitTicks >= ch.emitIntervalTicks) {
      ch.emitTicks = 0;
      spawnChannelParcel(sim, ch);
    }
  }

  // 2. Step every channel-bound parcel (flowing or held).
  for (const parcel of sim.parcels) {
    if (parcel.state !== 'flowing' && parcel.state !== 'held') continue;
    if (!parcel.channelId) continue;

    const ch = sim.channels.find((c) => c.id === parcel.channelId);
    if (!ch) {
      // Safety fallback: never leave a parcel orphaned or vanished.
      parcel.state = 'ground';
      parcel.z = 0;
      parcel.channelId = undefined;
      continue;
    }

    const open = ch.active;
    if (!open) {
      // Wait visibly at the misaligned gate with subtle slosh bobbing.
      parcel.state = 'held';
      const p = Math.min(0.88, Math.max(0, parcel.channelProgress ?? 0));
      parcel.x = ch.from[0] + 0.5 + (ch.to[0] - ch.from[0]) * p;
      parcel.y = ch.from[1] + 0.5 + (ch.to[1] - ch.from[1]) * p;
      parcel.z =
        ch.fromElevation +
        (ch.toElevation - ch.fromElevation) * p +
        Math.sin(parcel.sloshPhase * 1.4) * 0.03;
      continue;
    }

    // Aligned: smoothly resume flowing across elevation change.
    parcel.state = 'flowing';
    const elevDelta = ch.toElevation - ch.fromElevation;
    // Realistic slope speed: downhill flows slightly brisker than upward mechanical lift.
    const slopeFactor = elevDelta > 0.1 ? 0.9 : elevDelta < -0.1 ? 1.25 : 1.0;
    const nextProgress = (parcel.channelProgress ?? 0) + ch.speed * slopeFactor * FIXED_DT;
    parcel.channelProgress = Math.min(1, nextProgress);

    const p = parcel.channelProgress;
    parcel.x = ch.from[0] + 0.5 + (ch.to[0] - ch.from[0]) * p;
    parcel.y = ch.from[1] + 0.5 + (ch.to[1] - ch.from[1]) * p;
    parcel.z = ch.fromElevation + (ch.toElevation - ch.fromElevation) * p;

    if (p >= 1.0) {
      completeChannelSegment(sim, parcel, ch);
    }
  }
}

function completeChannelSegment(
  sim: SimulationState,
  parcel: WaterParcel,
  ch: ChannelSegmentState,
): void {
  // Hand off smoothly to connected downstream channel segment if present.
  if (ch.nextChannelId) {
    const nextCh = sim.channels.find((c) => c.id === ch.nextChannelId);
    if (nextCh) {
      parcel.channelId = nextCh.id;
      parcel.channelProgress = 0;
      parcel.x = nextCh.from[0] + 0.5;
      parcel.y = nextCh.from[1] + 0.5;
      parcel.z = nextCh.fromElevation;
      parcel.state = nextCh.active ? 'flowing' : 'held';
      return;
    }
  }

  // Otherwise deliver into linked upper cistern / displacement basin / specimen press.
  if (ch.targetCisternId) {
    const cistern = sim.cisterns.find((c) => c.id === ch.targetCisternId);
    if (cistern && !cistern.ready) {
      cistern.ready = true;
      cistern.respawnTicks = 0;
    }
  }
  if (ch.targetBasinId) {
    const basin = sim.basins.find((b) => b.id === ch.targetBasinId);
    if (basin && basin.waterHeight < basin.requiredHeight) {
      pourVolumeIntoBasin(basin, 0.35, sim.pendingEvents);
    }
  }
  if (ch.targetPressId) {
    deliverParcelToPress(sim, parcel, ch.targetPressId);
    return;
  }

  parcel.state = 'delivered';
  parcel.channelId = undefined;
  parcel.channelProgress = undefined;
}
