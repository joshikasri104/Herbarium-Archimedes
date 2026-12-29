import assert from 'node:assert/strict';
import test from 'node:test';
import { recordChamberCompletion } from '../src/ui/progress.ts';

test('recordChamberCompletion tracks best time, par badge, and zero-falls indicator', () => {
  let prog = recordChamberCompletion({}, 0, 32, 28, 1);
  assert.equal(prog[0].completed, true);
  assert.equal(prog[0].bestTimeSec, 32);
  assert.equal(prog[0].madePar, false);
  assert.equal(prog[0].zeroFalls, false);

  // Better run upgrades best time and badges while preserving completion.
  prog = recordChamberCompletion(prog, 0, 21, 28, 0);
  assert.equal(prog[0].bestTimeSec, 21);
  assert.equal(prog[0].madePar, true);
  assert.equal(prog[0].zeroFalls, true);

  // Slower later run never overwrites best time or earned badges.
  prog = recordChamberCompletion(prog, 0, 40, 28, 2);
  assert.equal(prog[0].bestTimeSec, 21);
  assert.equal(prog[0].madePar, true);
  assert.equal(prog[0].zeroFalls, true);
});
