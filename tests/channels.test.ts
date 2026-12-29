import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_03_BASIN } from '../src/levels/chamber03_basin.ts';
import { rotateScrew } from '../src/sim/archimedesScrew.ts';
import { stepChannels } from '../src/sim/channels.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import { stepParcels } from '../src/sim/parcels.ts';
import { FIXED_DT } from '../src/sim/constants.ts';

test('water parcels hold visibly at misaligned Archimedes gate without disappearing', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  assert.equal(sim.screws[0].aligned, false);

  // Advance long enough for intake channel to emit and hand parcel into gated ch_lift.
  for (let i = 0; i < 360; i++) {
    stepChannels(sim);
  }

  const heldParcels = sim.parcels.filter((p) => p.state === 'held');
  assert.ok(heldParcels.length >= 1, 'expected at least 1 held parcel waiting at closed gate');
  for (const p of heldParcels) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
    assert.equal(p.channelId, 'ch_lift');
  }
});

test('aligning Archimedes rotor releases held parcels upward across elevation into basin', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  for (let i = 0; i < 240; i++) stepChannels(sim);

  const initialHeld = sim.parcels.filter((p) => p.state === 'held');
  assert.ok(initialHeld.length >= 1);
  const trackedId = initialHeld[0].id;
  const startZ = initialHeld[0].z;

  // Align rotor (2 turns: 2 -> 3 -> 0).
  rotateScrew(sim, 's1');
  rotateScrew(sim, 's1');
  assert.equal(sim.screws[0].aligned, true);

  // Step 30 ticks and verify held parcel resumed flowing upward in elevation.
  for (let i = 0; i < 30; i++) stepChannels(sim);
  const tracked = sim.parcels.find((p) => p.id === trackedId);
  assert.ok(tracked, 'tracked parcel must not vanish while flowing');
  assert.equal(tracked.state, 'flowing');
  assert.ok(tracked.z > startZ, `expected parcel z to rise (${tracked.z} > ${startZ})`);

  // Finish traversal and verify clean basin volume increase.
  const basinBefore = sim.basins[0].waterVolume;
  for (let i = 0; i < 180; i++) stepChannels(sim);
  assert.ok(sim.basins[0].waterVolume > basinBefore);
});

test('historical pruning never removes active flowing, held, carried, or ground parcels', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  // Seed 15 old delivered records plus 1 active held parcel.
  for (let i = 0; i < 15; i++) {
    sim.parcels.push({
      id: `done_${i}`,
      sourceCisternId: 'c_small',
      volume: 1,
      purity: 1,
      state: 'delivered',
      x: 3,
      y: 3,
      z: 0,
      startX: 3,
      startY: 3,
      targetX: 3,
      targetY: 3,
      airTime: 0,
      airDuration: 0.42,
      sloshPhase: 0,
    });
  }
  sim.parcels.push({
    id: 'active_held',
    sourceCisternId: 'c_small',
    volume: 1,
    purity: 1,
    state: 'held',
    x: 4.5,
    y: 5.5,
    z: 0.25,
    startX: 4.5,
    startY: 5.5,
    targetX: 3.5,
    targetY: 3.5,
    airTime: 0,
    airDuration: 0.42,
    sloshPhase: 0,
    channelId: 'ch_lift',
    channelProgress: 0,
  });

  stepParcels(sim, FIXED_DT);
  assert.ok(sim.parcels.some((p) => p.id === 'active_held'), 'held parcel must survive pruning');
});
