import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_01_GALLERY } from '../src/levels/chamber01_gallery.ts';
import { CHAMBER_03_BASIN } from '../src/levels/chamber03_basin.ts';
import { CHAMBER_04_SPORES } from '../src/levels/chamber04_spores.ts';
import { pourVolumeIntoBasin, stepBasins } from '../src/sim/buoyancy.ts';
import {
  canStandAt,
  clampTossTarget,
  findSafeAdjacentSpot,
  hasFooting,
  isSolidPropAt,
  sampleElevation,
} from '../src/sim/collision.ts';
import { FIXED_DT } from '../src/sim/constants.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import { stepParcels } from '../src/sim/parcels.ts';
import type { SimEvent } from '../src/sim/types.ts';

test('collision blocks walls and solid pedestals', () => {
  const sim = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  assert.equal(canStandAt(sim, 1.5, 4.5, 0), false); // outer wall
  assert.equal(canStandAt(sim, 3.5, 3.5, 0), false); // cistern pedestal
  assert.equal(canStandAt(sim, 10.5, 3.5, 0), false); // press pedestal
  assert.equal(canStandAt(sim, 2.5, 4.5, 0), true); // safe start tile
});

test('elevated terrace requires lifted Archimedes raft to enter', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  // Terrace at (8,4) blocked from elevation 0.
  assert.equal(canStandAt(sim, 8.5, 4.5, 0), false);
  // Floating raft at (5,4) lifts player once basin water rises.
  const events: SimEvent[] = [];
  pourVolumeIntoBasin(sim.basins[0], 2.0, events);
  for (let i = 0; i < 60; i++) stepBasins(sim.basins, 5.5, 4.5, 0);
  const raftElev = sampleElevation(sim, 5.5, 4.5);
  assert.ok(raftElev > 0.75);
  assert.equal(canStandAt(sim, 8.5, 4.5, raftElev), true);
});

test('hasFooting detects collapsed tiles and void pits', () => {
  const sim = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  assert.equal(hasFooting(sim, 0.5, 0.5), false); // void pit
  assert.equal(hasFooting(sim, 6.5, 6.5), true); // intact unstable tile
  sim.tiles[6][6].crumbleState = 'void';
  assert.equal(hasFooting(sim, 6.5, 6.5), false);
});

test('clampTossTarget stops before conservatory walls', () => {
  const sim = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  const clamped = clampTossTarget(sim, 2.5, 4.5, 0.5, 4.5);
  assert.ok(clamped.x >= 2.0, `expected toss stopped before wall at col 1, got x=${clamped.x}`);
});

test('tossed parcel landing on solid mechanism pops onto nearest walkable tile', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  // Screw s1 at (4,5) is solid.
  const safe = findSafeAdjacentSpot(sim, 4, 5, 3.5, 4.5);
  assert.equal(isSolidPropAt(sim, Math.floor(safe.x), Math.floor(safe.y)), false);

  sim.parcels.push({
    id: 'toss_screw',
    sourceCisternId: 'c_small',
    volume: 1,
    purity: 1,
    state: 'airborne',
    x: 4.5,
    y: 4.5,
    z: 0.5,
    startX: 4.5,
    startY: 4.5,
    targetX: 4.5,
    targetY: 5.5,
    airTime: 0.41,
    airDuration: 0.42,
    sloshPhase: 0,
  });
  stepParcels(sim, FIXED_DT);
  const landed = sim.parcels.find((p) => p.id === 'toss_screw')!;
  assert.equal(landed.state, 'ground');
  assert.equal(isSolidPropAt(sim, Math.floor(landed.x), Math.floor(landed.y)), false);
});

test('contaminated parcel landing on filter purifies and exits solid pedestal cleanly', () => {
  const sim = buildChamberState(CHAMBER_04_SPORES, 3, 5);
  // Filter in Chamber IV is at (7,4).
  sim.parcels.push({
    id: 'dirty_toss',
    sourceCisternId: 'c1',
    volume: 1,
    purity: 0.3,
    state: 'airborne',
    x: 6.5,
    y: 4.5,
    z: 0.4,
    startX: 6.5,
    startY: 4.5,
    targetX: 7.5,
    targetY: 4.5,
    airTime: 0.41,
    airDuration: 0.42,
    sloshPhase: 0,
  });
  stepParcels(sim, FIXED_DT);
  const purified = sim.parcels.find((p) => p.id === 'dirty_toss')!;
  assert.equal(purified.purity, 1.0);
  assert.equal(purified.state, 'ground');
  assert.equal(isSolidPropAt(sim, Math.floor(purified.x), Math.floor(purified.y)), false);
});

test('ground parcel splashes on unbridged basin water and elevates on terrace', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  sim.parcels.push({
    id: 'basin_drop',
    sourceCisternId: 'c_small',
    volume: 1,
    purity: 1,
    state: 'ground',
    x: 5.5,
    y: 2.5, // unbridged basin water tile
    z: 0,
    startX: 5.5,
    startY: 2.5,
    targetX: 5.5,
    targetY: 2.5,
    airTime: 0,
    airDuration: 0.42,
    sloshPhase: 0,
  });
  sim.parcels.push({
    id: 'terrace_rest',
    sourceCisternId: 'c_small',
    volume: 1,
    purity: 1,
    state: 'ground',
    x: 9.5,
    y: 3.5, // elevated terrace tile
    z: 0,
    startX: 9.5,
    startY: 3.5,
    targetX: 9.5,
    targetY: 3.5,
    airTime: 0,
    airDuration: 0.42,
    sloshPhase: 0,
  });

  stepParcels(sim, FIXED_DT);
  assert.equal(sim.parcels.find((p) => p.id === 'basin_drop')!.state, 'lost');
  assert.equal(sim.parcels.find((p) => p.id === 'terrace_rest')!.z, 0.52);
});
