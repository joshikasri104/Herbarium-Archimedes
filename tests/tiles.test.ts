import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COYOTE_TIME_TICKS,
  CRUMBLE_CRITICAL_TICKS,
  CRUMBLE_DURATION_TICKS,
  CRUMBLE_FRACTURING_TICKS,
  CRUMBLE_REGEN_TICKS,
} from '../src/sim/constants.ts';
import { CHAMBER_02_CAUSEWAY } from '../src/levels/chamber02_causeway.ts';
import { hasFooting } from '../src/sim/collision.ts';
import { stepSimulation } from '../src/sim/engine.ts';
import { buildChamberState } from '../src/sim/levelEngine.ts';
import { stepTiles, triggerTileIfUnstable } from '../src/sim/tiles.ts';
import type { InputState, SimEvent, Tile } from '../src/sim/types.ts';

const IDLE: InputState = {
  up: false,
  down: false,
  left: false,
  right: false,
  jumpPressed: false,
  interactPressed: false,
  tossPressed: false,
  clickWorldX: null,
  clickWorldY: null,
};

function makeTile(kind: 'unstable' | 'unstable_heavy', regenerates = true): Tile {
  return {
    col: 0,
    row: 0,
    kind,
    elevation: 0,
    crumbleState: 'intact',
    crumbleTicks: 0,
    fallTicks: 0,
    regenTicks: 0,
    regenerates,
    variant: 0.5,
  };
}

test('unstable tile collapses strictly at 2.000s (120 ticks at 60 FPS)', () => {
  const tile = makeTile('unstable');
  const events: SimEvent[] = [];
  const grid = [[tile]];

  assert.equal(triggerTileIfUnstable(tile, 0, events), true);
  assert.equal(tile.crumbleState, 'cracking');

  for (let tick = 1; tick < CRUMBLE_DURATION_TICKS; tick++) {
    stepTiles(grid, events);
    if (tick < CRUMBLE_FRACTURING_TICKS) {
      assert.equal(tile.crumbleState, 'cracking', `tick ${tick}`);
    } else if (tick < CRUMBLE_CRITICAL_TICKS) {
      assert.equal(tile.crumbleState, 'fracturing', `tick ${tick}`);
    } else {
      assert.equal(tile.crumbleState, 'critical', `tick ${tick}`);
    }
  }

  // Exact tick 120 (2.000s) must transition to falling.
  stepTiles(grid, events);
  assert.equal(tile.crumbleTicks, CRUMBLE_DURATION_TICKS);
  assert.equal(tile.crumbleState, 'falling');
  assert.ok(events.some((e) => e.type === 'tile_collapse'));
});

test('regenerable tile restores cleanly after void cooldown', () => {
  const tile = makeTile('unstable', true);
  const events: SimEvent[] = [];
  const grid = [[tile]];
  triggerTileIfUnstable(tile, 0, events);
  for (let i = 0; i < CRUMBLE_DURATION_TICKS + 30; i++) stepTiles(grid, events);
  assert.equal(tile.crumbleState, 'respawning');

  for (let i = 0; i < CRUMBLE_REGEN_TICKS; i++) stepTiles(grid, events);
  assert.equal(tile.crumbleState, 'intact');
});

test('brass-riveted heavy tile only triggers under volume >= 2', () => {
  const tile = makeTile('unstable_heavy');
  const events: SimEvent[] = [];
  assert.equal(triggerTileIfUnstable(tile, 0, events), false);
  assert.equal(triggerTileIfUnstable(tile, 1, events), false);
  assert.equal(tile.crumbleState, 'intact');

  assert.equal(triggerTileIfUnstable(tile, 2, events), true);
  assert.equal(tile.crumbleState, 'cracking');
});

test('standing on unstable tile spawns debris at 2.0s, drops player, and recovers to checkpoint', () => {
  const sim = buildChamberState(CHAMBER_02_CAUSEWAY, 1, 5);
  const startX = sim.player.checkpointX;
  const startY = sim.player.checkpointY;

  // Step onto unstable limestone tile at (4,4).
  sim.player.x = 4.5;
  sim.player.y = 4.5;
  stepSimulation(sim, IDLE);
  const tile = sim.tiles[4][4];
  assert.equal(tile.crumbleState, 'cracking');

  // Wait for exact 2.000s collapse.
  for (let i = 0; i < CRUMBLE_DURATION_TICKS; i++) stepSimulation(sim, IDLE);
  assert.equal(tile.crumbleState, 'falling');
  assert.ok(sim.tileDebris.length >= 8, 'expected tumbling limestone debris shards');
  assert.equal(hasFooting(sim, 4.5, 4.5), false, 'crumbled tile must not support player');

  // Coyote expires -> player falls and recovers cleanly back at checkpoint.
  for (let i = 0; i < COYOTE_TIME_TICKS + 4; i++) stepSimulation(sim, IDLE);
  assert.ok(sim.stats.falls >= 1);
  assert.ok(sim.player.fallingTicks > 0);

  for (let i = 0; i < 36; i++) stepSimulation(sim, IDLE);
  assert.equal(sim.player.fallingTicks, 0);
  assert.equal(sim.player.x, startX);
  assert.equal(sim.player.y, startY);
  assert.equal(sim.player.isGrounded, true);
});
