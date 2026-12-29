import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_03_BASIN } from '../src/levels/chamber03_basin.ts';
import {
  getStepsToAlign,
  rotateScrew,
  SCREW_LIFT_INTERVAL_TICKS,
  stepScrews,
} from '../src/sim/archimedesScrew.ts';
import { canOccupyCircle } from '../src/sim/collision.ts';
import { PLAYER_RADIUS } from '../src/sim/constants.ts';
import { drainEvents, stepSimulation } from '../src/sim/engine.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import type { InputState } from '../src/sim/types.ts';

const IDLE: InputState = {
  up: false,
  down: false,
  left: false,
  right: false,
  jumpPressed: false,
  interactPressed: false,
  tossPressed: false,
};

test('misaligned Archimedes screw starves linked upper cistern until rotated into alignment', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  const screw = sim.screws[0];
  const upperCistern = sim.cisterns.find((c) => c.id === 'c_small')!;

  assert.equal(screw.aligned, false);
  assert.equal(upperCistern.ready, false);
  assert.equal(getStepsToAlign(screw), 2);

  // One 90° turn keeps it misaligned (step 2 -> 3).
  rotateScrew(sim, screw.id);
  assert.equal(screw.step, 3);
  assert.equal(screw.aligned, false);
  assert.equal(upperCistern.ready, false);

  // Second 90° turn locks alignment (step 3 -> 0) and pressurizes upper cistern!
  rotateScrew(sim, screw.id);
  assert.equal(screw.step, 0);
  assert.equal(screw.aligned, true);
  assert.equal(upperCistern.ready, true);

  const events = drainEvents(sim);
  assert.ok(events.some((e) => e.type === 'screw_aligned'));
});

test('aligned Archimedes screw actively lifts water parcels and raises linked basin height', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  const screw = sim.screws[0];
  const basin = sim.basins[0];
  const initialWater = basin.waterVolume;

  // Align mechanism (2 turns: 2 -> 3 -> 0).
  rotateScrew(sim, screw.id);
  rotateScrew(sim, screw.id);
  assert.ok(screw.liftedParcels.length >= 1, 'expected immediate visual lifted parcel');

  // Step simulation long enough for lifted water parcels to reach upper basin.
  for (let t = 0; t < SCREW_LIFT_INTERVAL_TICKS * 2; t++) {
    stepScrews(sim);
  }
  assert.ok(screw.liftedCount >= 1, `expected >=1 lifted parcel, got ${screw.liftedCount}`);
  assert.ok(
    basin.waterVolume > initialWater,
    `expected basin water volume to rise above ${initialWater}, got ${basin.waterVolume}`,
  );
});

test('rotating out of alignment halts water lifting and starves linked cistern', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  const screw = sim.screws[0];
  const upperCistern = sim.cisterns.find((c) => c.id === 'c_small')!;

  rotateScrew(sim, screw.id);
  rotateScrew(sim, screw.id);
  assert.equal(screw.aligned, true);
  assert.equal(upperCistern.ready, true);

  // Rotate past target -> misaligned again.
  rotateScrew(sim, screw.id);
  assert.equal(screw.aligned, false);
  assert.equal(upperCistern.ready, false);

  const events = drainEvents(sim);
  assert.ok(events.some((e) => e.type === 'screw_misaligned'));
});

test('explorer can rotate Archimedes screw with E and cannot pass through its housing', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  const screw = sim.screws[0];
  assert.equal(canOccupyCircle(sim, screw.col + 0.5, screw.row + 0.5, PLAYER_RADIUS * 0.86, 0), false);

  // Stand right beside rotor at (4,4) and press E.
  sim.player.x = 4.5;
  sim.player.y = 4.5;
  stepSimulation(sim, { ...IDLE, interactPressed: true });
  assert.equal(screw.step, 3);
});
