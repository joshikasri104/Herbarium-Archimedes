import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHAMBER_METADATA,
  CHAMBERS,
  getChamberByIndex,
  TOTAL_CHAMBERS,
  validateAllChambers,
} from '../src/levels/index.ts';

test('all chamber configurations pass structural validation with zero issues', () => {
  const issues = validateAllChambers(CHAMBERS);
  assert.deepEqual(issues, [], `unexpected config issues: ${JSON.stringify(issues)}`);
});

test('chamber metadata matches configured chambers one-to-one', () => {
  assert.equal(TOTAL_CHAMBERS, CHAMBERS.length);
  assert.equal(CHAMBER_METADATA.length, CHAMBERS.length);
  for (let i = 0; i < CHAMBERS.length; i++) {
    assert.equal(CHAMBER_METADATA[i].index, CHAMBERS[i].index);
    assert.equal(CHAMBER_METADATA[i].roman, CHAMBERS[i].roman);
    assert.equal(getChamberByIndex(i).title, CHAMBERS[i].title);
  }
  assert.equal(getChamberByIndex(-5).index, 0);
  assert.equal(getChamberByIndex(99).index, CHAMBERS.length - 1);
});
