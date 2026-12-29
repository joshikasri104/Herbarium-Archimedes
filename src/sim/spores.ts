import {
  FIXED_DT,
  PARCEL_PURITY_DECAY_RATE,
  SPORE_BUILDUP_RATE,
  SPORE_DECAY_AIR_RATE,
  SPORE_DECAY_CLOCHE_RATE,
  SPORE_TELEGRAPH_TICKS,
  WILT_SLOW_TICKS,
} from './constants.ts';
import type {
  ContaminationZoneDef,
  SimulationState,
  SporeWavePhase,
  WaterParcel,
} from './types.ts';

function isPointInZone(x: number, y: number, z: ContaminationZoneDef): boolean {
  return x >= z.minCol && x <= z.maxCol + 1 && y >= z.minRow && y <= z.maxRow + 1;
}

function getPhaseDuration(sim: SimulationState, phase: SporeWavePhase): number {
  const cfg = sim.chamber.sporeWave;
  if (!cfg) return 0;
  switch (phase) {
    case 'clean':
      return cfg.cleanTicks;
    case 'warning':
      return cfg.warningTicks;
    case 'active':
      return cfg.activeTicks;
    case 'clearing':
      return cfg.clearingTicks;
  }
}

/**
 * Returns remaining seconds in the current contamination wave phase.
 */
export function getSporeWaveRemainingSec(sim: SimulationState): number {
  if (!sim.chamber.sporeWave) return 0;
  return Math.max(0, (sim.sporeWaveDurationTicks - sim.sporeWaveTicks) * FIXED_DT);
}

/**
 * Advances the periodic contamination wave timer (`clean → warning → active → clearing`),
 * wind schedule, spore emitters, plume advection, valve water-flush lanes,
 * contamination zones, and player/parcel exposure.
 */
export function stepSpores(sim: SimulationState, carriedParcel: WaterParcel | undefined): void {
  // 1. Periodic conservatory contamination wave cycle.
  const waveCfg = sim.chamber.sporeWave;
  if (waveCfg) {
    if (sim.sporeWaveDurationTicks <= 0) {
      sim.sporeWaveDurationTicks = getPhaseDuration(sim, sim.sporeWavePhase);
    }
    sim.sporeWaveTicks += 1;
    if (sim.sporeWaveTicks >= sim.sporeWaveDurationTicks) {
      sim.sporeWaveTicks = 0;
      if (sim.sporeWavePhase === 'clean') {
        sim.sporeWavePhase = 'warning';
        sim.sporeWaveDurationTicks = waveCfg.warningTicks;
        sim.pendingEvents.push({
          type: 'spore_warning',
          remainingSec: waveCfg.warningTicks * FIXED_DT,
        });
      } else if (sim.sporeWavePhase === 'warning') {
        sim.sporeWavePhase = 'active';
        sim.sporeWaveDurationTicks = waveCfg.activeTicks;
        sim.sporeWaveCount += 1;
        sim.toastText = 'Spore surge active — shelter in glass cloches!';
        sim.toastTimer = 2.4;
        sim.pendingEvents.push({ type: 'spore_surge_start' });
        // Seed initial floating spores along contamination zone edges for instant readability.
        for (const e of sim.emitters) {
          spawnSporeCluster(sim, e.col + 0.5, e.row + 0.5, e.radius);
        }
      } else if (sim.sporeWavePhase === 'active') {
        sim.sporeWavePhase = 'clearing';
        sim.sporeWaveDurationTicks = waveCfg.clearingTicks;
        sim.pendingEvents.push({ type: 'spore_surge_clear' });
      } else {
        sim.sporeWavePhase = 'clean';
        sim.sporeWaveDurationTicks = waveCfg.cleanTicks;
      }
    }
  }

  // 2. Advance predictable wind schedule.
  const schedule = sim.chamber.windSchedule;
  if (schedule.length > 0) {
    const phase = schedule[sim.windIndex % schedule.length];
    sim.windTicks += 1;
    if (sim.windTicks >= phase.durationTicks) {
      sim.windTicks = 0;
      sim.windIndex = (sim.windIndex + 1) % schedule.length;
    }
    const cur = schedule[sim.windIndex % schedule.length];
    sim.windX += (cur.vx - sim.windX) * 0.06;
    sim.windY += (cur.vy - sim.windY) * 0.06;
    sim.windLabel = cur.label;
  } else {
    sim.windX = 0;
    sim.windY = 0;
    sim.windLabel = 'Still';
  }

  // 3. Step water-flush valves.
  for (const valve of sim.valves) {
    if (valve.activeTicks > 0) valve.activeTicks -= 1;
    if (valve.cooldownTicks > 0) valve.cooldownTicks -= 1;
  }

  // 4. Step spore emitters (emit faster during active surge, quieter during clean window).
  const isSurgeActive = !waveCfg || sim.sporeWavePhase === 'active';
  const isWarning = waveCfg && sim.sporeWavePhase === 'warning';

  for (const emitter of sim.emitters) {
    if (emitter.suppressedTicks > 0) {
      emitter.suppressedTicks -= 1;
      emitter.telegraph = 0;
      continue;
    }

    if (emitter.linkedValveId) {
      const valve = sim.valves.find((v) => v.id === emitter.linkedValveId);
      if (valve && valve.activeTicks > 0) {
        emitter.telegraph = 0;
        continue;
      }
    }

    if (isWarning) {
      // Visually pulse/inflate all emitters during the surge warning countdown.
      emitter.telegraph = Math.min(1, sim.sporeWaveTicks / Math.max(1, sim.sporeWaveDurationTicks));
      continue;
    }

    if (!isSurgeActive) {
      emitter.telegraph = Math.max(0, emitter.telegraph - FIXED_DT * 2);
      continue;
    }

    emitter.timerTicks += 1;
    const effectiveInterval = waveCfg ? Math.round(emitter.intervalTicks * 0.72) : emitter.intervalTicks;
    const remaining = effectiveInterval - emitter.timerTicks;
    if (remaining <= SPORE_TELEGRAPH_TICKS && remaining > 0) {
      emitter.telegraph = 1 - remaining / SPORE_TELEGRAPH_TICKS;
    } else {
      emitter.telegraph = 0;
    }

    if (emitter.timerTicks >= effectiveInterval) {
      emitter.timerTicks = 0;
      emitter.telegraph = 0;
      spawnSporeCluster(sim, emitter.col + 0.5, emitter.row + 0.5, emitter.radius);
      sim.pendingEvents.push({
        type: 'spore_puff',
        x: emitter.col + 0.5,
        y: emitter.row + 0.5,
      });
    }
  }

  // 5. Advect floating spore plumes along wind vector + gentle organic curl.
  const t = sim.tick * FIXED_DT;
  const cols = sim.chamber.cols;
  const rows = sim.chamber.rows;

  for (let i = sim.plumes.length - 1; i >= 0; i--) {
    const p = sim.plumes[i];
    // Accelerate clearing cleanly once surge ends.
    const clearMult = waveCfg && sim.sporeWavePhase === 'clearing' ? 2.1 : 1.0;
    p.life += FIXED_DT * clearMult;
    if (p.life >= p.maxLife) {
      sim.plumes.splice(i, 1);
      continue;
    }

    const curlX = Math.sin(t * 1.9 + p.seed) * 0.24;
    const curlY = Math.cos(t * 1.6 + p.seed * 1.3) * 0.24;
    p.vx += (sim.windX + curlX - p.vx) * 0.08;
    p.vy += (sim.windY + curlY - p.vy) * 0.08;
    p.x += p.vx * FIXED_DT;
    p.y += p.vy * FIXED_DT;

    const lifeFrac = p.life / p.maxLife;
    p.intensity = lifeFrac < 0.12 ? lifeFrac / 0.12 : lifeFrac > 0.72 ? (1 - lifeFrac) / 0.28 : 1;

    // Destroy plumes washed by active water-flush valves.
    let washed = false;
    for (const valve of sim.valves) {
      if (valve.activeTicks > 0) {
        const { minCol, maxCol, minRow, maxRow } = valve.clearRect;
        if (p.x >= minCol && p.x <= maxCol + 1 && p.y >= minRow && p.y <= maxRow + 1) {
          washed = true;
          break;
        }
      }
    }
    if (washed || p.x < -0.5 || p.x > cols + 0.5 || p.y < -0.5 || p.y > rows + 0.5) {
      sim.plumes.splice(i, 1);
      continue;
    }

    const tc = Math.floor(p.x);
    const tr = Math.floor(p.y);
    const tile = sim.tiles[tr]?.[tc];
    if (tile && tile.kind === 'wall') {
      p.life += FIXED_DT * 3.0;
    }
  }

  // 6. Compute player & parcel exposure across floating plumes AND active contamination zones.
  const pc = Math.floor(sim.player.x);
  const pr = Math.floor(sim.player.y);
  const playerTile = sim.tiles[pr]?.[pc];
  const inCloche = playerTile?.kind === 'cloche';
  sim.player.inCloche = inCloche;

  const isFlushedAt = (x: number, y: number): boolean =>
    sim.valves.some(
      (v) =>
        v.activeTicks > 0 &&
        x >= v.clearRect.minCol &&
        x <= v.clearRect.maxCol + 1 &&
        y >= v.clearRect.minRow &&
        y <= v.clearRect.maxRow + 1,
    );

  let exposedToSpore = false;
  if (!inCloche && !isFlushedAt(sim.player.x, sim.player.y)) {
    for (const p of sim.plumes) {
      if (p.intensity < 0.25) continue;
      if (Math.hypot(sim.player.x - p.x, sim.player.y - p.y) <= p.radius + 0.22) {
        exposedToSpore = true;
        break;
      }
    }
    if (!exposedToSpore && sim.sporeWavePhase === 'active' && sim.chamber.contaminationZones) {
      for (const z of sim.chamber.contaminationZones) {
        if (isPointInZone(sim.player.x, sim.player.y, z)) {
          exposedToSpore = true;
          break;
        }
      }
    }
  }
  sim.player.inSpore = exposedToSpore;

  if (exposedToSpore) {
    // Active zone mist is gentler than direct dense plume exposure for fairness.
    const rate = sim.plumes.some((p) => p.intensity >= 0.25 && Math.hypot(sim.player.x - p.x, sim.player.y - p.y) <= p.radius + 0.22)
      ? SPORE_BUILDUP_RATE
      : SPORE_BUILDUP_RATE * 0.65;
    sim.player.contamination = Math.min(100, sim.player.contamination + rate * FIXED_DT);
    if (carriedParcel) {
      carriedParcel.purity = Math.max(0, carriedParcel.purity - PARCEL_PURITY_DECAY_RATE * FIXED_DT);
    }
    if (sim.player.contamination >= 100 && sim.player.wiltTicks <= 0) {
      sim.player.wiltTicks = WILT_SLOW_TICKS;
      sim.player.contamination = 55;
      sim.toastText = 'Spore wilt! Shelter in a Glass Cloche (or press R to retry).';
      sim.toastTimer = 2.6;
      sim.pendingEvents.push({ type: 'player_wilt' });
    }
  } else {
    const decay = inCloche ? SPORE_DECAY_CLOCHE_RATE : SPORE_DECAY_AIR_RATE;
    sim.player.contamination = Math.max(0, sim.player.contamination - decay * FIXED_DT);
  }

  if (sim.player.wiltTicks > 0) {
    sim.player.wiltTicks -= 1;
  }

  // Ground parcels also slowly lose purity when exposed inside plumes/active zones.
  for (const parcel of sim.parcels) {
    if (parcel.state !== 'ground') continue;
    const gc = Math.floor(parcel.x);
    const gr = Math.floor(parcel.y);
    if (sim.tiles[gr]?.[gc]?.kind === 'cloche' || isFlushedAt(parcel.x, parcel.y)) continue;

    let hit = false;
    for (const p of sim.plumes) {
      if (p.intensity < 0.35) continue;
      if (Math.hypot(parcel.x - p.x, parcel.y - p.y) <= p.radius) {
        hit = true;
        break;
      }
    }
    if (!hit && sim.sporeWavePhase === 'active' && sim.chamber.contaminationZones) {
      hit = sim.chamber.contaminationZones.some((z) => isPointInZone(parcel.x, parcel.y, z));
    }
    if (hit) {
      parcel.purity = Math.max(0, parcel.purity - PARCEL_PURITY_DECAY_RATE * 0.65 * FIXED_DT);
    }
  }
}

function spawnSporeCluster(sim: SimulationState, x: number, y: number, baseRadius: number): void {
  const count = 2;
  for (let i = 0; i < count; i++) {
    const jitterAngle = ((sim.nextPlumeId * 1.618) % 1) * Math.PI * 2;
    const jitterDist = 0.12 + i * 0.16;
    sim.plumes.push({
      id: sim.nextPlumeId++,
      x: x + Math.cos(jitterAngle) * jitterDist,
      y: y + Math.sin(jitterAngle) * jitterDist,
      vx: sim.windX * 0.8,
      vy: sim.windY * 0.8,
      radius: baseRadius * (0.9 + (i % 2) * 0.2),
      life: 0,
      maxLife: 7.5 + (i % 2) * 1.2,
      seed: sim.nextPlumeId * 2.31,
      intensity: 0.1,
    });
  }
}
