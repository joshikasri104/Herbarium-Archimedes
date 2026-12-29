import { getStepsToAlign } from '../sim/archimedesScrew.ts';
import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { ArchimedesScrewState, SimulationState } from '../sim/types.ts';

/**
 * Draws every interactive rotating pressed-flora Archimedes screw mechanism:
 * connecting lower-to-upper copper conduits, ascending lifted water parcels,
 * 4-state etched brass dial, stationary target alignment chevron, rotating
 * pressed-flora blades, and crisp status badge.
 */
export function drawArchimedesScrews(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  for (const screw of sim.screws) {
    drawConduitPipes(ctx, screw, vp, time);
  }
  for (const screw of sim.screws) {
    drawScrewHousing(ctx, screw, vp, time);
  }
}

function drawConduitPipes(
  ctx: CanvasRenderingContext2D,
  screw: ArchimedesScrewState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const cx = vp.offsetX + (screw.col + 0.5) * s;
  const cy = vp.offsetY + (screw.row + 0.5) * s;

  const srcX = screw.sourceCoord ? vp.offsetX + (screw.sourceCoord[0] + 0.5) * s : cx;
  const srcY = screw.sourceCoord ? vp.offsetY + (screw.sourceCoord[1] + 0.5) * s : cy + s * 1.1;
  const dstX = screw.targetCoord ? vp.offsetX + (screw.targetCoord[0] + 0.5) * s : cx;
  const dstY = screw.targetCoord ? vp.offsetY + (screw.targetCoord[1] + 0.5) * s : cy - s * 1.2;

  ctx.save();
  // Intake & discharge copper pipes beneath rotor.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(110, 77, 38, 0.72)';
  ctx.lineWidth = Math.max(7, s * 0.14);
  ctx.beginPath();
  ctx.moveTo(srcX, srcY);
  ctx.lineTo(cx, cy);
  ctx.lineTo(dstX, dstY);
  ctx.stroke();

  // Inner water channel flow (dim dry brass when misaligned, luminous aqua when aligned!).
  ctx.strokeStyle = screw.aligned ? PALETTE.waterPure : 'rgba(84, 96, 98, 0.45)';
  ctx.lineWidth = Math.max(3, s * 0.068);
  if (screw.aligned) {
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -time * 42;
  } else {
    ctx.setLineDash([4, 8]);
  }
  ctx.beginPath();
  ctx.moveTo(srcX, srcY);
  ctx.lineTo(cx, cy);
  ctx.lineTo(dstX, dstY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Render glowing water parcels actively spiraling UP the pressed-flora Archimedes conduit!
  for (const parcel of screw.liftedParcels) {
    const t = Math.max(0, Math.min(1, parcel.progress));
    let px: number;
    let py: number;
    if (t < 0.5) {
      const u = t * 2;
      px = srcX + (cx - srcX) * u;
      py = srcY + (cy - srcY) * u;
    } else {
      const u = (t - 0.5) * 2;
      px = cx + (dstX - cx) * u;
      py = cy + (dstY - cy) * u;
    }
    const r = Math.max(4, s * 0.105);
    const grad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, 1, px, py, r);
    grad.addColorStop(0, '#f2ffff');
    grad.addColorStop(0.55, PALETTE.waterPure);
    grad.addColorStop(1, PALETTE.waterDeep);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.restore();
}

function drawScrewHousing(
  ctx: CanvasRenderingContext2D,
  screw: ArchimedesScrewState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const cx = vp.offsetX + (screw.col + 0.5) * s;
  const cy = vp.offsetY + (screw.row + 0.5) * s;
  const r = s * 0.42;

  ctx.save();
  // Ground pedestal shadow.
  ctx.fillStyle = 'rgba(28, 36, 33, 0.34)';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, r * 1.02, 0, Math.PI * 2);
  ctx.fill();

  // Outer brass alignment pulse halo on rotation or active lifting.
  if (screw.pulseTimer > 0 || screw.aligned) {
    const glowAlpha = screw.aligned
      ? 0.28 + Math.sin(time * 4) * 0.1
      : screw.pulseTimer * 0.42;
    ctx.strokeStyle = screw.aligned
      ? `rgba(79, 232, 198, ${glowAlpha})`
      : `rgba(242, 216, 141, ${glowAlpha})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark bronze circular casing housing the pressed-flora rotor.
  ctx.fillStyle = '#33423f';
  ctx.strokeStyle = screw.aligned ? '#6fe3c8' : PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner shimmering aqua reservoir disc when aligned & lifting.
  if (screw.aligned) {
    ctx.fillStyle = 'rgba(56, 203, 230, 0.28)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4 cardinal etched dial ticks showing discrete 90° rotation states.
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 - Math.PI / 2;
    const isTarget = i === screw.targetStep;
    ctx.strokeStyle = isTarget ? PALETTE.brassBright : 'rgba(247, 239, 216, 0.35)';
    ctx.lineWidth = isTarget ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (r * 0.74), cy + Math.sin(ang) * (r * 0.74));
    ctx.lineTo(cx + Math.cos(ang) * (r * 0.96), cy + Math.sin(ang) * (r * 0.96));
    ctx.stroke();
  }

  // Stationary bright target alignment chevron outside the rim so player sees exact goal!
  const targetAng = (screw.targetStep * Math.PI) / 2 - Math.PI / 2;
  ctx.save();
  ctx.translate(cx + Math.cos(targetAng) * (r + 8), cy + Math.sin(targetAng) * (r + 8));
  ctx.rotate(targetAng + Math.PI / 2);
  ctx.fillStyle = screw.aligned ? '#6fe3c8' : PALETTE.brassBright;
  ctx.strokeStyle = PALETTE.floraInk;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(-6, -4);
  ctx.lineTo(6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Rotating pressed-flora Archimedes helix blades!
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(screw.visualAngle - Math.PI / 2);

  // 4 organic curved pressed-leaf rotor scoops.
  for (let b = 0; b < 4; b++) {
    ctx.save();
    ctx.rotate((b * Math.PI) / 2);
    const isMainPointer = b === 0;
    ctx.fillStyle = isMainPointer
      ? screw.aligned
        ? '#6fe3c8'
        : PALETTE.brassBright
      : PALETTE.floraLeaf;
    ctx.strokeStyle = PALETTE.floraInk;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.36, -r * 0.24, r * 0.72, 0);
    ctx.quadraticCurveTo(r * 0.36, r * 0.14, 0, 0);
    ctx.fill();
    ctx.stroke();

    // Pointer arrowhead on primary alignment blade (color-blind safe!).
    if (isMainPointer) {
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.moveTo(r * 0.78, 0);
      ctx.lineTo(r * 0.54, -5);
      ctx.lineTo(r * 0.54, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Central helical brass hub cap.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Diegetic crisp status pill directly above the rotor housing.
  const turnsLeft = getStepsToAlign(screw);
  const badgeText = screw.aligned
    ? 'LIFTING ✓'
    : `E: TURN (${turnsLeft * 90}°)`;
  ctx.font = '700 10px Georgia, serif';
  const tw = ctx.measureText(badgeText).width + 14;
  ctx.fillStyle = screw.aligned ? 'rgba(28, 78, 74, 0.92)' : 'rgba(47, 41, 32, 0.88)';
  ctx.beginPath();
  ctx.roundRect(cx - tw * 0.5, cy - r - 24, tw, 17, 8);
  ctx.fill();
  ctx.strokeStyle = screw.aligned ? '#6fe3c8' : PALETTE.brassBright;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#fff9eb';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, cx, cy - r - 15.5);

  ctx.restore();
}
