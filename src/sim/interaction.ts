import { getStepsToAlign } from './archimedesScrew.ts';
import { isWithinRadius } from './collision.ts';
import { INTERACT_RADIUS } from './constants.ts';
import { getCarriedParcel } from './parcels.ts';
import type { InteractableTarget, SimulationState } from './types.ts';

/**
 * Returns every currently relevant interactive target around `(originX, originY)`
 * within `maxRadius`, ordered by priority and proximity.
 */
export function findTargetsNear(
  sim: SimulationState,
  originX: number,
  originY: number,
  maxRadius: number,
): InteractableTarget[] {
  const carried = getCarriedParcel(sim);
  const candidates: Array<InteractableTarget & { dist: number; priority: number }> = [];

  // 1. Rotating pressed-flora Archimedes helices.
  for (const screw of sim.screws) {
    const x = screw.col + 0.5;
    const y = screw.row + 0.5;
    const dist = Math.hypot(originX - x, originY - y);
    if (dist <= maxRadius) {
      const turns = getStepsToAlign(screw);
      candidates.push({
        kind: 'screw',
        id: screw.id,
        x,
        y,
        label: screw.aligned ? 'Rotate Helix (Aligned)' : `Rotate Helix (${turns * 90}°)`,
        available: true,
        dist,
        priority: 1,
      });
    }
  }

  // 2. Specimen presses (highest priority when carrying water).
  for (const press of sim.presses) {
    if (press.complete) continue;
    const x = press.col + 0.5;
    const y = press.row + 0.5;
    const dist = Math.hypot(originX - x, originY - y);
    if (dist <= maxRadius) {
      candidates.push({
        kind: 'press',
        id: press.id,
        x,
        y,
        label: carried ? 'Pour into Press' : `Need ${press.requiredVolume - press.deliveredVolume} Water`,
        available: Boolean(carried),
        dist,
        priority: carried ? 0 : 4,
      });
    }
  }

  // 3. Archimedes displacement basin intakes (when carrying water).
  for (const basin of sim.basins) {
    const ix = basin.intakeTile[0] + 0.5;
    const iy = basin.intakeTile[1] + 0.5;
    const dist = Math.hypot(originX - ix, originY - iy);
    if (dist <= maxRadius && carried) {
      candidates.push({
        kind: 'basin',
        id: basin.id,
        x: ix,
        y: iy,
        label: basin.aligned ? 'Basin Full (Pour)' : 'Pour to Raise Raft',
        available: true,
        dist,
        priority: 0,
      });
    }
  }

  // 4. Charcoal water purification filters.
  if (carried) {
    for (let r = 0; r < sim.chamber.rows; r++) {
      for (let c = 0; c < sim.chamber.cols; c++) {
        if (sim.tiles[r][c].kind !== 'filter') continue;
        const x = c + 0.5;
        const y = r + 0.5;
        const dist = Math.hypot(originX - x, originY - y);
        if (dist <= maxRadius) {
          candidates.push({
            kind: 'filter',
            id: `filter_${c}_${r}`,
            x,
            y,
            label: carried.purity < 0.99 ? 'Purify Water' : 'Water Already Pure',
            available: carried.purity < 0.99,
            dist,
            priority: carried.purity < 0.99 ? 0 : 4,
          });
        }
      }
    }
  }

  // 5. Brass water-flush valves.
  for (const valve of sim.valves) {
    const x = valve.col + 0.5;
    const y = valve.row + 0.5;
    const dist = Math.hypot(originX - x, originY - y);
    if (dist <= maxRadius) {
      const ready = valve.cooldownTicks <= 0;
      candidates.push({
        kind: 'valve',
        id: valve.id,
        x,
        y,
        label: valve.activeTicks > 0 ? 'Flushing Lane…' : ready ? 'Pull Flush Valve' : 'Recharging Valve',
        available: ready,
        dist,
        priority: ready ? 1 : 3,
      });
    }
  }

  // 6. Spring cisterns (when empty-handed).
  if (!carried) {
    for (const cistern of sim.cisterns) {
      const x = cistern.col + 0.5;
      const y = cistern.row + 0.5;
      const dist = Math.hypot(originX - x, originY - y);
      if (dist <= maxRadius) {
        candidates.push({
          kind: 'cistern',
          id: cistern.id,
          x,
          y,
          label: cistern.ready ? `Draw Water (Vol ${cistern.volume})` : 'Align Helix to Fill',
          available: cistern.ready,
          dist,
          priority: cistern.ready ? 1 : 4,
        });
      }
    }

    // 7. Ground water parcels.
    for (const parcel of sim.parcels) {
      if (parcel.state !== 'ground') continue;
      const dist = Math.hypot(originX - parcel.x, originY - parcel.y);
      if (dist <= 1.05) {
        candidates.push({
          kind: 'parcel',
          id: parcel.id,
          x: parcel.x,
          y: parcel.y,
          label: `Pick Up (Vol ${parcel.volume})`,
          available: true,
          dist,
          priority: 1,
        });
      }
    }
  }

  candidates.sort((a, b) => a.priority - b.priority || a.dist - b.dist);
  return candidates.map(({ dist: _d, priority: _p, ...target }) => target);
}

/**
 * Finds the single best keyboard-interactable target near the player.
 */
export function findNearestInteractable(sim: SimulationState): InteractableTarget | null {
  const targets = findTargetsNear(sim, sim.player.x, sim.player.y, INTERACT_RADIUS);
  return targets.find((t) => t.available) ?? targets[0] ?? null;
}

/**
 * Resolves a world-space mouse hover/click point to a specific mechanism target
 * AND reports whether the player is close enough to activate it.
 */
export function findTargetAtWorldPoint(
  sim: SimulationState,
  worldX: number,
  worldY: number,
): InteractableTarget | null {
  const underCursor = findTargetsNear(sim, worldX, worldY, 0.85);
  if (underCursor.length === 0) return null;
  const target = underCursor[0];
  const inPlayerRange = isWithinRadius(sim.player.x, sim.player.y, target.x, target.y, INTERACT_RADIUS + 0.15);
  return {
    ...target,
    available: target.available && inPlayerRange,
    label: inPlayerRange ? target.label : `Move Closer · ${target.label}`,
  };
}

/**
 * Emits an immediate visual shockwave burst on an interacted mechanism.
 */
export function spawnInteractionBurst(
  sim: SimulationState,
  x: number,
  y: number,
  color = '#f2d88d',
): void {
  sim.interactionBursts.push({
    x,
    y,
    life: 0,
    maxLife: 0.42,
    color,
  });
}
