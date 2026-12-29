import assert from 'node:assert/strict';
import test from 'node:test';
import { computeViewport } from '../src/render/viewport.ts';

const SCREEN_SIZES = [
  { name: 'Desktop 1920x1080', w: 1920, h: 1080 },
  { name: 'Laptop 1366x768', w: 1366, h: 768 },
  { name: 'Small Laptop 1024x640', w: 1024, h: 640 },
  { name: 'Tablet Portrait 768x1024', w: 768, h: 1024 },
  { name: 'Mobile Landscape 667x375', w: 667, h: 375 },
  { name: 'Mobile Portrait 390x844', w: 390, h: 844 },
];

test('single-screen viewport keeps full 14x9 conservatory board visible on all screen sizes', () => {
  for (const s of SCREEN_SIZES) {
    const vp = computeViewport(s.w, s.h, 14, 9);
    assert.ok(vp.tileSize >= 14, `${s.name}: tileSize too small (${vp.tileSize})`);
    assert.ok(vp.offsetX >= 0, `${s.name}: clipped left (${vp.offsetX})`);
    assert.ok(vp.offsetY >= 0, `${s.name}: clipped top (${vp.offsetY})`);
    assert.ok(
      vp.offsetX + vp.boardW <= s.w,
      `${s.name}: clipped right (${vp.offsetX + vp.boardW} > ${s.w})`,
    );
    assert.ok(
      vp.offsetY + vp.boardH <= s.h,
      `${s.name}: clipped bottom (${vp.offsetY + vp.boardH} > ${s.h})`,
    );
  }
});

test('viewport centers chamber horizontally and adapts compact flag properly', () => {
  const desktop = computeViewport(1440, 900, 14, 9);
  const mobile = computeViewport(390, 844, 14, 9);

  assert.equal(desktop.compact, false);
  assert.equal(mobile.compact, true);
  assert.ok(Math.abs(desktop.offsetX - (1440 - desktop.boardW) / 2) <= 1);
  assert.ok(Math.abs(mobile.offsetX - (390 - mobile.boardW) / 2) <= 1);
});
