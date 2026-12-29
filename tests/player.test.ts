import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_01_GALLERY } from '../src/levels/chamber01_gallery.ts';
import { CHAMBER_03_BASIN } from '../src/levels/chamber03_basin.ts';
import { canOccupyCircle } from '../src/sim/collision.ts';
import { PLAYER_RADIUS } from '../src/sim/constants.ts';
import { drainEvents, stepSimulation } from '../src/sim/engine.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import type { InputState } from '../src/sim/types.ts';

function input(overrides: Partial<InputState> = {}): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    jumpPressed: false,
    interactPressed: false,
    tossPressed: false,
    ...overrides,
  };
}

test('player moves left/right smoothly and updates facing orientation', () => {
  const sim = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  const startX = sim.player.x;

  for (let i = 0; i < 20; i++) stepSimulation(sim, input({ right: true }));
  assert.ok(sim.player.x > startX + 0.5, 'expected rightward movement');
  assert.equal(sim.player.facingSign, 1);
  assert.ok(sim.player.walkPhase > 0, 'expected walk stride phase to advance');

  const midX = sim.player.x;
  for (let i = 0; i < 20; i++) stepSimulation(sim, input({ left: true }));
  assert.ok(sim.player.x < midX - 0.3, 'expected leftward movement');
  assert.equal(sim.player.facingSign, -1);
});

test('jump rises smoothly under gravity, lands cleanly, and emits jump/land events', () => {
  const sim = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  stepSimulation(sim, input({ jumpPressed: true }));
  assert.equal(sim.player.isGrounded, false);
  assert.ok(sim.player.vz > 0);

  let maxZ = 0;
  for (let i = 0; i < 60; i++) {
    stepSimulation(sim, input());
    if (sim.player.z > maxZ) maxZ = sim.player.z;
  }

  assert.ok(maxZ > 0.5, `expected noticeable jump apex, got ${maxZ}`);
  assert.equal(sim.player.isGrounded, true);
  assert.equal(sim.player.z, 0);

  const events = drainEvents(sim);
  assert.ok(events.some((e) => e.type === 'player_jump'));
  assert.ok(events.some((e) => e.type === 'player_land'));
});

test('interact triggers pulse animation and draws water parcel from adjacent cistern', () => {
  const sim = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  // Stand beside cistern at (3,3).
  sim.player.x = 3.5;
  sim.player.y = 4.2;
  stepSimulation(sim, input({ interactPressed: true }));
  assert.ok(sim.player.interactAnimTicks > 0);
  assert.ok(sim.player.carriedParcelId !== null);
});

test('multi-point circle collision prevents passing through walls, pedestals, and water channels', () => {
  const c1 = buildChamberState(CHAMBER_01_GALLERY, 0, 5);
  // Push left into outer wall at col 1 for 120 ticks.
  for (let i = 0; i < 120; i++) stepSimulation(c1, input({ left: true }));
  assert.ok(
    c1.player.x >= 2 + PLAYER_RADIUS * 0.85,
    `player clipped into left wall at x=${c1.player.x}`,
  );

  // Cistern pedestal at (3,3) is solid.
  assert.equal(canOccupyCircle(c1, 3.5, 3.5, PLAYER_RADIUS * 0.86, 0), false);
  // Shoulder probe near wall corner is rejected.
  assert.equal(canOccupyCircle(c1, 2.05, 4.5, PLAYER_RADIUS * 0.86, 0), false);

  // Unbridged basin water channel in Chamber III blocks player entry.
  const c3 = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  assert.equal(canOccupyCircle(c3, 5.5, 3.5, PLAYER_RADIUS * 0.86, 0), false);
});
