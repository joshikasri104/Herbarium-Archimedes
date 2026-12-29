import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_01_GALLERY } from '../src/levels/chamber01_gallery.ts';
import { CHAMBER_03_BASIN } from '../src/levels/chamber03_basin.ts';
import { pourVolumeIntoBasin, stepBasins } from '../src/sim/buoyancy.ts';
import { canStandAt, clampTossTarget, hasFooting, sampleElevation } from '../src/sim/collision.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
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
