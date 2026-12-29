import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeRaftSubmergence,
  computeWaterHeight,
  createBasinState,
  pourVolumeIntoBasin,
  stepBasins,
} from '../src/sim/buoyancy.ts';
import type { SimEvent } from '../src/sim/types.ts';

test('Archimedes water level follows delta_h = V / A', () => {
  assert.equal(computeWaterHeight(0, 3, 4), 0);
  assert.ok(Math.abs(computeWaterHeight(1.5, 3, 4) - 0.5) < 1e-6);
  assert.ok(Math.abs(computeWaterHeight(3.0, 3, 4) - 1.0) < 1e-6);
  assert.ok(Math.abs(computeWaterHeight(9.0, 3, 4) - 4 / 3) < 1e-6);
});

test('buoyant submergence increases with heavier carried load', () => {
  const emptySub = computeRaftSubmergence(0);
  const playerSub = computeRaftSubmergence(0.8);
  const heavySub = computeRaftSubmergence(2.4);
  assert.ok(playerSub > emptySub);
  assert.ok(heavySub > playerSub);
});

test('pouring water lifts floating pressed-flora raft into alignment', () => {
  const basin = createBasinState({
    id: 'b_test',
    basinTiles: [[5, 4], [6, 4]],
    raftTiles: [[5, 4], [6, 4]],
    intakeTile: [4, 4],
    area: 3.0,
    initialVolume: 0.9,
    maxVolume: 3.9,
    requiredHeight: 1.0,
    targetElevation: 1,
  });
  const events: SimEvent[] = [];

  assert.equal(basin.aligned, false);
  pourVolumeIntoBasin(basin, 2.0, events);
  assert.equal(basin.aligned, true);
  assert.ok(basin.waterHeight >= 0.96);

  for (let i = 0; i < 60; i++) stepBasins([basin], 2, 2, 0);
  assert.ok(basin.raftHeight > 0.9);
});
