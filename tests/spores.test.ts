import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_04_SPORES } from '../src/levels/chamber04_spores.ts';
import { CHAMBER_05_DOME } from '../src/levels/chamber05_dome.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import { getSporeWaveRemainingSec, stepSpores } from '../src/sim/spores.ts';

test('spore plume raises player contamination and glass cloche shelters and decays it', () => {
  const sim = buildChamberState(CHAMBER_04_SPORES, 3, 5);
  // Place player directly on an open stone tile with an active spore plume overhead.
  sim.player.x = 4.5;
  sim.player.y = 3.5;
  sim.plumes.push({
    id: 99,
    x: 4.5,
    y: 3.5,
    vx: 0,
    vy: 0,
    radius: 1.2,
    life: 1,
    maxLife: 8,
    seed: 1,
    intensity: 1,
  });

  for (let i = 0; i < 60; i++) stepSpores(sim, undefined);
  assert.ok(sim.player.contamination > 20, `expected buildup, got ${sim.player.contamination}`);

  // Move into glass cloche shelter at (5,4) and confirm rapid decay even with plume overhead.
  const peak = sim.player.contamination;
  sim.player.x = 5.5;
  sim.player.y = 4.5;
  sim.plumes[0].x = 5.5;
  sim.plumes[0].y = 4.5;
  for (let i = 0; i < 40; i++) stepSpores(sim, undefined);
  assert.equal(sim.player.inCloche, true);
  assert.ok(sim.player.contamination < peak);
});

test('carried water parcel loses purity while exposed to spore drift', () => {
  const sim = buildChamberState(CHAMBER_04_SPORES, 3, 5);
  sim.player.x = 4.5;
  sim.player.y = 3.5;
  const parcel = {
    id: 'p1',
    sourceCisternId: 'c1',
    volume: 1 as const,
    purity: 1.0,
    state: 'carried' as const,
    x: 4.5,
    y: 3.5,
    z: 0.4,
    startX: 4.5,
    startY: 3.5,
    targetX: 4.5,
    targetY: 3.5,
    airTime: 0,
    airDuration: 0.42,
    sloshPhase: 0,
  };
  sim.parcels.push(parcel);
  sim.player.carriedParcelId = parcel.id;
  sim.plumes.push({
    id: 100,
    x: 4.5,
    y: 3.5,
    vx: 0,
    vy: 0,
    radius: 1.2,
    life: 1,
    maxLife: 8,
    seed: 2,
    intensity: 1,
  });

  for (let i = 0; i < 90; i++) stepSpores(sim, parcel);
  assert.ok(parcel.purity < 0.85, `expected purity drop, got ${parcel.purity}`);
});

test('periodic contamination wave cycles cleanly through clean -> warning -> active -> clearing', () => {
  const sim = buildChamberState(CHAMBER_04_SPORES, 3, 5);
  const cfg = CHAMBER_04_SPORES.sporeWave!;
  assert.equal(sim.sporeWavePhase, 'clean');

  for (let i = 0; i < cfg.cleanTicks; i++) stepSpores(sim, undefined);
  assert.equal(sim.sporeWavePhase, 'warning');
  assert.ok(getSporeWaveRemainingSec(sim) > 3.0);

  for (let i = 0; i < cfg.warningTicks; i++) stepSpores(sim, undefined);
  assert.equal(sim.sporeWavePhase, 'active');
  assert.equal(sim.sporeWaveCount, 1);

  for (let i = 0; i < cfg.activeTicks; i++) stepSpores(sim, undefined);
  assert.equal(sim.sporeWavePhase, 'clearing');

  for (let i = 0; i < cfg.clearingTicks; i++) stepSpores(sim, undefined);
  assert.equal(sim.sporeWavePhase, 'clean');
});

test('Chamber V spore waves are progressively tighter than Chamber IV', () => {
  const w4 = CHAMBER_04_SPORES.sporeWave!;
  const w5 = CHAMBER_05_DOME.sporeWave!;
  assert.ok(w5.cleanTicks < w4.cleanTicks, 'expected shorter clean window in Chamber V');
  assert.ok(w5.activeTicks > w4.activeTicks, 'expected longer active surge in Chamber V');
});

test('active contamination zone builds exposure unless shielded by cloche or flush valve', () => {
  const sim = buildChamberState(CHAMBER_05_DOME, 4, 5);
  sim.sporeWavePhase = 'active';
  sim.sporeWaveDurationTicks = 600;
  sim.sporeWaveTicks = 0;
  // Stand inside z_central (4..7, 2..6) on open tile (6,4).
  sim.player.x = 6.5;
  sim.player.y = 4.5;

  for (let i = 0; i < 60; i++) stepSpores(sim, undefined);
  assert.ok(sim.player.contamination > 10, `expected zone exposure, got ${sim.player.contamination}`);

  // Activating flush valve clears the lane and drops contamination cleanly.
  sim.valves[0].activeTicks = 240;
  const beforeFlush = sim.player.contamination;
  for (let i = 0; i < 40; i++) stepSpores(sim, undefined);
  assert.ok(sim.player.contamination < beforeFlush, 'expected flush valve to protect player');
});
