import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBER_03_BASIN } from '../src/levels/chamber03_basin.ts';
import { INTERACT_COOLDOWN_TICKS } from '../src/sim/constants.ts';
import { stepSimulation } from '../src/sim/engine.ts';
import { findNearestInteractable, findTargetAtWorldPoint } from '../src/sim/interaction.ts';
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
    clickWorldX: null,
    clickWorldY: null,
    ...overrides,
  };
}

test('proximity detection exposes active interaction indicator near Archimedes rotor', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  // Stand beside screw s1 at (4,5).
  sim.player.x = 4.5;
  sim.player.y = 4.5;
  const target = findNearestInteractable(sim);
  assert.ok(target);
  assert.equal(target.kind, 'screw');
  assert.equal(target.id, 's1');
  assert.equal(target.available, true);
});

test('mouse click rotates in-range Archimedes rotor and spawns immediate feedback burst', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  sim.player.x = 4.5;
  sim.player.y = 4.5;
  const screw = sim.screws[0];
  const initialStep = screw.step;

  stepSimulation(sim, input({ clickWorldX: screw.col + 0.5, clickWorldY: screw.row + 0.5 }));
  assert.equal(screw.step, (initialStep + 1) % 4);
  assert.ok(sim.interactionBursts.length >= 1, 'expected immediate visual feedback burst');
  assert.ok(sim.interactCooldownTicks > 0, 'expected debounce cooldown to be armed');
});

test('cooldown debounce prevents unintended multiple activations on rapid clicks/presses', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  sim.player.x = 4.5;
  sim.player.y = 4.5;
  const screw = sim.screws[0];

  // First interact turns rotor once.
  stepSimulation(sim, input({ interactPressed: true }));
  const stepAfterFirst = screw.step;

  // Immediate spam on next frame (both keyboard and mouse) must be ignored!
  stepSimulation(
    sim,
    input({ interactPressed: true, clickWorldX: screw.col + 0.5, clickWorldY: screw.row + 0.5 }),
  );
  assert.equal(screw.step, stepAfterFirst, 'debounce must block second rapid activation');

  // After cooldown elapses, next interact works cleanly.
  for (let i = 0; i < INTERACT_COOLDOWN_TICKS; i++) stepSimulation(sim, input());
  stepSimulation(sim, input({ interactPressed: true }));
  assert.equal(screw.step, (stepAfterFirst + 1) % 4);
});

test('clicking out-of-range mechanism shows Move Closer and does not activate remotely', () => {
  const sim = buildChamberState(CHAMBER_03_BASIN, 2, 5);
  // Player remains at start (2.5, 4.5), far from screw s1 at (4.5, 5.5)? Move to far left edge.
  sim.player.x = 2.2;
  sim.player.y = 2.5;
  const screw = sim.screws[0];
  const initialStep = screw.step;

  const hover = findTargetAtWorldPoint(sim, screw.col + 0.5, screw.row + 0.5);
  assert.ok(hover);
  assert.equal(hover.available, false);
  assert.ok(hover.label.includes('Move Closer'));

  stepSimulation(sim, input({ clickWorldX: screw.col + 0.5, clickWorldY: screw.row + 0.5 }));
  assert.equal(screw.step, initialStep, 'out-of-range click must not rotate mechanism');
});
