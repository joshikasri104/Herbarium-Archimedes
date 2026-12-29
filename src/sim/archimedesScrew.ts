import { pourVolumeIntoBasin } from './buoyancy.ts';
import { FIXED_DT } from './constants.ts';
import type {
  ArchimedesScrewDef,
  ArchimedesScrewState,
  RotationStep,
  SimulationState,
} from './types.ts';

export const SCREW_LIFT_INTERVAL_TICKS = 96; // 1.6s per lifted water parcel
export const SCREW_ROTATION_COUNT = 4;

/**
 * Creates initial runtime state for an interactive rotating pressed-flora Archimedes screw.
 */
export function createScrewState(def: ArchimedesScrewDef): ArchimedesScrewState {
  const aligned = def.initialStep === def.targetStep;
  return {
    ...def,
    step: def.initialStep,
    visualAngle: (def.initialStep * Math.PI) / 2,
    aligned,
    helixSpin: 0,
    liftTimerTicks: 0,
    liftIntervalTicks: SCREW_LIFT_INTERVAL_TICKS,
    liftedCount: 0,
    liftedParcels: [],
    pulseTimer: 0,
  };
}

/**
 * Computes how many 90° clockwise rotations remain to reach exact alignment.
 */
export function getStepsToAlign(screw: ArchimedesScrewState): number {
  return (screw.targetStep - screw.step + SCREW_ROTATION_COUNT) % SCREW_ROTATION_COUNT;
}

/**
 * Rotates the pressed-flora Archimedes mechanism 90° clockwise (0 → 1 → 2 → 3 → 0).
 * Alignment immediately enables or halts the water-lifting helix and linked upper cistern.
 */
export function rotateScrew(sim: SimulationState, screwId: string): boolean {
  const screw = sim.screws.find((s) => s.id === screwId);
  if (!screw) return false;

  const wasAligned = screw.aligned;
  screw.step = ((screw.step + 1) % SCREW_ROTATION_COUNT) as RotationStep;
  screw.aligned = screw.step === screw.targetStep;
  screw.pulseTimer = 1.0;

  sim.pendingEvents.push({
    type: 'screw_rotate',
    step: screw.step,
    aligned: screw.aligned,
  });

  if (screw.aligned && !wasAligned) {
    // Seed an immediate ascending water parcel so player sees instant causal feedback.
    screw.liftedParcels.push({ progress: 0.05, phase: 0 });
    screw.liftTimerTicks = 0;
    sim.toastText = 'Archimedes helix aligned — lifting water to upper cistern!';
    sim.toastTimer = 2.6;
    sim.pendingEvents.push({ type: 'screw_aligned', id: screw.id });

    // Re-pressurize linked upper cistern immediately on lock.
    if (screw.targetCisternId) {
      const cistern = sim.cisterns.find((c) => c.id === screw.targetCisternId);
      if (cistern) {
        cistern.ready = true;
        cistern.respawnTicks = 0;
      }
    }
  } else if (!screw.aligned && wasAligned) {
    sim.toastText = 'Archimedes helix misaligned — water lift paused.';
    sim.toastTimer = 2.0;
    sim.pendingEvents.push({ type: 'screw_misaligned', id: screw.id });

    // Starve linked upper cistern when rotated out of alignment.
    if (screw.targetCisternId) {
      const cistern = sim.cisterns.find((c) => c.id === screw.targetCisternId);
      if (cistern) {
        cistern.ready = false;
        cistern.respawnTicks = 0;
      }
    }
  } else if (!screw.aligned) {
    const remaining = getStepsToAlign(screw);
    sim.toastText = `Rotated to ${screw.step * 90}° — ${remaining} more turn${remaining === 1 ? '' : 's'} to align.`;
    sim.toastTimer = 1.6;
  }

  return true;
}

/**
 * Advances all Archimedes screw smooth angle easing, helical spin,
 * ascending water parcel animations, and direct basin/cistern water-lifting.
 */
export function stepScrews(sim: SimulationState): void {
  for (const screw of sim.screws) {
    // Smooth angular interpolation along shortest forward visual arc.
    const targetAngle = (screw.step * Math.PI) / 2;
    let delta = targetAngle - screw.visualAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    screw.visualAngle += delta * 0.22;

    if (screw.pulseTimer > 0) {
      screw.pulseTimer = Math.max(0, screw.pulseTimer - FIXED_DT * 2.2);
    }

    // Keep linked cistern dry while misaligned.
    if (!screw.aligned) {
      if (screw.targetCisternId) {
        const cistern = sim.cisterns.find((c) => c.id === screw.targetCisternId);
        if (cistern) {
          cistern.ready = false;
          cistern.respawnTicks = 0;
        }
      }
      // Existing airborne droplets fade/drain back down cleanly.
      for (let i = screw.liftedParcels.length - 1; i >= 0; i--) {
        screw.liftedParcels[i].progress -= FIXED_DT * 0.9;
        if (screw.liftedParcels[i].progress <= 0) {
          screw.liftedParcels.splice(i, 1);
        }
      }
      continue;
    }

    // Aligned: spin pressed-flora helix continuously & lift water parcels upward!
    screw.helixSpin += FIXED_DT * 3.8;
    screw.liftTimerTicks += 1;
    if (screw.liftTimerTicks >= screw.liftIntervalTicks) {
      screw.liftTimerTicks = 0;
      if (screw.liftedParcels.length < 3) {
        screw.liftedParcels.push({ progress: 0, phase: screw.helixSpin });
      }
    }

    for (let i = screw.liftedParcels.length - 1; i >= 0; i--) {
      const p = screw.liftedParcels[i];
      p.progress += FIXED_DT * 0.56;
      if (p.progress >= 1.0) {
        screw.liftedParcels.splice(i, 1);
        screw.liftedCount += 1;
        sim.pendingEvents.push({ type: 'screw_lift_parcel', id: screw.id });

        // Deliver lifted water parcel into linked upper cistern / displacement basin.
        if (screw.targetCisternId) {
          const cistern = sim.cisterns.find((c) => c.id === screw.targetCisternId);
          if (cistern && !cistern.ready) {
            cistern.ready = true;
            cistern.respawnTicks = 0;
          }
        }
        if (screw.targetBasinId) {
          const basin = sim.basins.find((b) => b.id === screw.targetBasinId);
          if (basin && basin.waterHeight < basin.requiredHeight) {
            pourVolumeIntoBasin(basin, 0.55, sim.pendingEvents);
          }
        }
      }
    }
  }
}
