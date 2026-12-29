import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAMBERS } from '../src/levels/index.ts';
import { stepSimulation } from '../src/sim/engine.ts';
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

test('all 5 chambers have valid uniform dimensions and required entities', () => {
  assert.equal(CHAMBERS.length, 5);
  for (const ch of CHAMBERS) {
    assert.equal(ch.layout.length, ch.rows, `${ch.title} row count`);
    for (const row of ch.layout) {
      assert.equal(row.length, ch.cols, `${ch.title} col width`);
    }
    assert.ok(ch.cisterns.length >= 1, `${ch.title} cisterns`);
    assert.ok(ch.presses.length >= 1, `${ch.title} presses`);
    const sim = buildChamberState(ch, ch.index, CHAMBERS.length);
    assert.equal(sim.tiles[ch.start[1]][ch.start[0]].kind, 'safe_start');
    assert.equal(sim.tiles[ch.exit[1]][ch.exit[0]].kind, 'arch');
  }
});

test('progressive chambers escalate mechanics cleanly', () => {
  const c1 = buildChamberState(CHAMBERS[0], 0, 5);
  const c2 = buildChamberState(CHAMBERS[1], 1, 5);
  const c3 = buildChamberState(CHAMBERS[2], 2, 5);
  const c4 = buildChamberState(CHAMBERS[3], 3, 5);
  const c5 = buildChamberState(CHAMBERS[4], 4, 5);

  const countUnstable = (sim: ReturnType<typeof buildChamberState>) =>
    sim.tiles.flat().filter((t) => t.kind === 'unstable' || t.kind === 'unstable_heavy').length;

  assert.equal(countUnstable(c1), 2); // preview ledge only
  assert.equal(countUnstable(c2), 8); // crumbling causeway
  assert.ok(c3.basins.length === 1); // Archimedes displacement introduced
  assert.ok(c4.emitters.length >= 2); // spore-drift introduced
  assert.ok(c5.basins.length === 1 && c5.emitters.length >= 3 && c5.valves.length === 1);
});

test('chamber simulation runs cleanly with zero errors across 600 ticks', () => {
  for (const ch of CHAMBERS) {
    const sim = buildChamberState(ch, ch.index, CHAMBERS.length);
    for (let t = 0; t < 600; t++) {
      stepSimulation(sim, IDLE);
    }
    assert.equal(sim.tick, 600);
    assert.equal(sim.player.fallingTicks, 0);
  }
});

test('every chamber has unobstructed walkable access to cistern, basin, press, and exit', () => {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function reachable(
    sim: ReturnType<typeof buildChamberState>,
    includeRafts: boolean,
  ): Set<string> {
    const raftSet = new Set<string>();
    if (includeRafts) {
      for (const b of sim.basins) {
        for (const [rc, rr] of b.raftTiles) raftSet.add(`${rc},${rr}`);
      }
    }
    const walkable = (c: number, r: number): boolean => {
      const t = sim.tiles[r]?.[c];
      if (!t) return false;
      if (t.kind === 'void' || t.kind === 'wall') return false;
      if (
        t.kind === 'cistern' ||
        t.kind === 'press' ||
        t.kind === 'filter' ||
        t.kind === 'valve' ||
        t.kind === 'screw'
      ) {
        return false;
      }
      if (t.kind === 'basin') return raftSet.has(`${c},${r}`);
      if (t.elevation === 1 && !includeRafts) return false;
      return true;
    };

    const startKey = `${sim.chamber.start[0]},${sim.chamber.start[1]}`;
    const visited = new Set<string>([startKey]);
    const queue: Array<[number, number]> = [sim.chamber.start];
    while (queue.length > 0) {
      const [c, r] = queue.shift()!;
      for (const [dc, dr] of dirs) {
        const nc = c + dc;
        const nr = r + dr;
        const key = `${nc},${nr}`;
        if (!visited.has(key) && walkable(nc, nr)) {
          visited.add(key);
          queue.push([nc, nr]);
        }
      }
    }
    return visited;
  }

  function hasAdjacent(visited: Set<string>, col: number, row: number): boolean {
    return dirs.some(([dc, dr]) => visited.has(`${col + dc},${row + dr}`));
  }

  for (const ch of CHAMBERS) {
    const sim = buildChamberState(ch, ch.index, CHAMBERS.length);
    const baseReach = reachable(sim, false);
    const fullReach = reachable(sim, true);

    for (const c of ch.cisterns) {
      assert.ok(hasAdjacent(baseReach, c.col, c.row), `${ch.title}: cistern ${c.id} unreachable`);
    }
    for (const sc of ch.screws ?? []) {
      assert.ok(hasAdjacent(baseReach, sc.col, sc.row), `${ch.title}: screw ${sc.id} unreachable`);
    }
    for (const b of ch.basins) {
      assert.ok(
        baseReach.has(`${b.intakeTile[0]},${b.intakeTile[1]}`) ||
          hasAdjacent(baseReach, b.intakeTile[0], b.intakeTile[1]),
        `${ch.title}: basin ${b.id} intake unreachable`,
      );
      // Confirm raft connects straight onto terrace elevation 1 or exit lane.
      for (const [rc, rr] of b.raftTiles) {
        assert.ok(fullReach.has(`${rc},${rr}`), `${ch.title}: raft tile ${rc},${rr} unreachable`);
      }
    }
    for (const p of ch.presses) {
      assert.ok(hasAdjacent(fullReach, p.col, p.row), `${ch.title}: press ${p.id} unreachable`);
    }
    assert.ok(
      fullReach.has(`${ch.exit[0]},${ch.exit[1]}`),
      `${ch.title}: exit arch unreachable`,
    );
  }
});
