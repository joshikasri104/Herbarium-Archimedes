import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBERS } from '../src/levels/index.ts';
import { rotateScrew } from '../src/sim/archimedesScrew.ts';
import { pourVolumeIntoBasin } from '../src/sim/buoyancy.ts';
import { stepChannels } from '../src/sim/channels.ts';
import { CRUMBLE_DURATION_TICKS, INTERACT_COOLDOWN_TICKS } from '../src/sim/constants.ts';
import { drainEvents, stepSimulation } from '../src/sim/engine.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import { deliverParcelToPress, spawnParcelFromCistern } from '../src/sim/parcels.ts';
import type { InputState } from '../src/sim/types.ts';

function inp(overrides: Partial<InputState> = {}): InputState {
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

function clearCooldown(sim: ReturnType<typeof buildChamberState>): void {
  for (let i = 0; i < INTERACT_COOLDOWN_TICKS + 1; i++) stepSimulation(sim, inp());
}

test('E2E Chamber I: draw 2 parcels, hydrate press, unseal arch, complete level', () => {
  const sim = buildChamberState(CHAMBERS[0], 0, CHAMBERS.length);

  // Draw parcel 1 from cistern c1 at (3,3).
  sim.player.x = 3.5;
  sim.player.y = 2.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.ok(sim.player.carriedParcelId);

  // Deliver parcel 1 to press p1 at (10,3).
  clearCooldown(sim);
  sim.player.x = 9.5;
  sim.player.y = 3.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.equal(sim.presses[0].deliveredVolume, 1);
  assert.equal(sim.archOpen, false);

  // Wait for cistern replenish & deliver parcel 2.
  for (let i = 0; i < 120; i++) stepSimulation(sim, inp());
  assert.equal(sim.cisterns[0].ready, true);
  sim.player.x = 3.5;
  sim.player.y = 2.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.ok(sim.player.carriedParcelId);

  clearCooldown(sim);
  sim.player.x = 9.5;
  sim.player.y = 3.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.equal(sim.presses[0].complete, true);
  assert.equal(sim.archOpen, true);

  // Step onto Brass Exit Arch at (11,4).
  sim.player.x = 11.5;
  sim.player.y = 4.5;
  stepSimulation(sim, inp());
  assert.equal(sim.chamberComplete, true);
  assert.equal(sim.gameComplete, false);
});

test('E2E Chamber II: crumbling preview & causeway completion without soft-lock', () => {
  const sim = buildChamberState(CHAMBERS[1], 1, CHAMBERS.length);
  // Step onto North causeway unstable tile (5,3) and verify exact 2.0s collapse.
  sim.player.x = 5.5;
  sim.player.y = 3.5;
  stepSimulation(sim, inp());
  assert.equal(sim.tiles[3][5].crumbleState, 'cracking');

  // Escape safely to right stone landing before 2.0s.
  sim.player.x = 9.5;
  sim.player.y = 3.5;
  for (let i = 0; i < CRUMBLE_DURATION_TICKS; i++) stepSimulation(sim, inp());
  assert.equal(sim.tiles[3][5].crumbleState, 'falling');

  // Complete press using cistern deliveries.
  const p1 = spawnParcelFromCistern(sim, 'c1')!;
  deliverParcelToPress(sim, p1, 'p1');
  const p2 = spawnParcelFromCistern(sim, 'c1')!;
  deliverParcelToPress(sim, p2, 'p1');
  stepSimulation(sim, inp());
  assert.equal(sim.archOpen, true);

  sim.player.x = sim.chamber.exit[0] + 0.5;
  sim.player.y = sim.chamber.exit[1] + 0.5;
  stepSimulation(sim, inp());
  assert.equal(sim.chamberComplete, true);
});

test('E2E Chamber III: align Archimedes helix, lift raft, hydrate Lotus Lamina, complete', () => {
  const sim = buildChamberState(CHAMBERS[2], 2, CHAMBERS.length);
  const screw = sim.screws[0];
  assert.equal(screw.aligned, false);
  assert.equal(sim.cisterns.find((c) => c.id === 'c_small')!.ready, false);

  // Align Archimedes helix via interaction (2 turns: 2 -> 3 -> 0).
  sim.player.x = 4.5;
  sim.player.y = 4.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  clearCooldown(sim);
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.equal(screw.aligned, true);
  assert.equal(sim.cisterns.find((c) => c.id === 'c_small')!.ready, true);

  // Lift water via channels & basin pour until raft aligns flush with terrace.
  pourVolumeIntoBasin(sim.basins[0], 2.0, drainEvents(sim));
  for (let i = 0; i < 60; i++) stepChannels(sim);
  stepSimulation(sim, inp());
  assert.equal(sim.basins[0].aligned, true);

  // Deliver pure parcel to upper press p1 & enter terrace exit arch.
  const parcel = spawnParcelFromCistern(sim, 'c_small')!;
  deliverParcelToPress(sim, parcel, 'p1');
  stepSimulation(sim, inp());
  assert.equal(sim.archOpen, true);

  sim.player.x = sim.chamber.exit[0] + 0.5;
  sim.player.y = sim.chamber.exit[1] + 0.5;
  stepSimulation(sim, inp());
  assert.equal(sim.chamberComplete, true);
});

test('E2E Chamber IV: align Spore Helix, reject spoiled water, purify, deliver pure, complete', () => {
  const sim = buildChamberState(CHAMBERS[3], 3, CHAMBERS.length);
  // Align Spore Helix s4 (step 3 -> 0).
  rotateScrew(sim, 's4');
  assert.equal(sim.screws[0].aligned, true);

  // Spoiled parcel (<70%) must be rejected by Glass Bell Orchid pure press.
  const dirty = spawnParcelFromCistern(sim, 'c1')!;
  dirty.purity = 0.35;
  assert.equal(deliverParcelToPress(sim, dirty, 'p1'), false);
  assert.equal(sim.presses[0].deliveredVolume, 0);

  // Purify at filter (7,4) using E interact.
  sim.player.x = 7.5;
  sim.player.y = 3.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.equal(dirty.purity, 1.0);

  // Deliver purified parcel + heavy parcel (total 3 pure water).
  assert.equal(deliverParcelToPress(sim, dirty, 'p1'), true);
  const heavy = spawnParcelFromCistern(sim, 'c2')!;
  assert.equal(deliverParcelToPress(sim, heavy, 'p1'), true);

  stepSimulation(sim, inp());
  assert.equal(sim.archOpen, true);
  sim.player.x = sim.chamber.exit[0] + 0.5;
  sim.player.y = sim.chamber.exit[1] + 0.5;
  stepSimulation(sim, inp());
  assert.equal(sim.chamberComplete, true);
});

test('E2E Chamber V (Grand Dome Finale): triggers gameComplete and bloom finale', () => {
  const sim = buildChamberState(CHAMBERS[4], 4, CHAMBERS.length);
  rotateScrew(sim, 's_dome');
  rotateScrew(sim, 's_dome');
  rotateScrew(sim, 's_dome');
  assert.equal(sim.screws[0].aligned, true);

  // Flush spore lane using valve v1 at (4,3).
  sim.player.x = 3.8;
  sim.player.y = 3.5;
  stepSimulation(sim, inp({ interactPressed: true }));
  assert.ok(sim.valves[0].activeTicks > 0);

  // Raise Grand Dome bridge & bloom Archimedes Royal Fern.
  pourVolumeIntoBasin(sim.basins[0], 2.2, drainEvents(sim));
  const p = spawnParcelFromCistern(sim, 'c2')!;
  assert.equal(deliverParcelToPress(sim, p, 'p_grand'), true);

  stepSimulation(sim, inp());
  assert.equal(sim.archOpen, true);
  sim.player.x = sim.chamber.exit[0] + 0.5;
  sim.player.y = sim.chamber.exit[1] + 0.5;
  stepSimulation(sim, inp());
  assert.equal(sim.chamberComplete, true);
  assert.equal(sim.gameComplete, true);
});
