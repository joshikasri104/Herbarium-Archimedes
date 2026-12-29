import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { SimulationState } from '../sim/types.ts';

/**
 * Draws designated brass-and-stone botanical aqueduct channel troughs
 * showing live directional flow (active flowing aqua vs gated holding lock).
 */
export function drawBotanicalChannels(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  for (const ch of sim.channels) {
    const x1 = vp.offsetX + (ch.from[0] + 0.5) * s;
    const y1 = vp.offsetY + (ch.from[1] + 0.5) * s - ch.fromElevation * s * 0.22;
    const x2 = vp.offsetX + (ch.to[0] + 0.5) * s;
    const y2 = vp.offsetY + (ch.to[1] + 0.5) * s - ch.toElevation * s * 0.22;

    ctx.save();
    ctx.lineCap = 'round';

    // Outer carved stone channel casing.
    ctx.strokeStyle = 'rgba(54, 72, 68, 0.72)';
    ctx.lineWidth = Math.max(9, s * 0.19);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Brass aqueduct rim highlight.
    ctx.strokeStyle = ch.active ? PALETTE.brass : 'rgba(123, 93, 39, 0.58)';
    ctx.lineWidth = Math.max(6, s * 0.13);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Inner water channel stream (dashed animated aqua when open, amber hold line when gated).
    ctx.strokeStyle = ch.active ? PALETTE.waterLight : 'rgba(216, 155, 50, 0.45)';
    ctx.lineWidth = Math.max(2.6, s * 0.056);
    ctx.setLineDash([7, 8]);
    ctx.lineDashOffset = ch.active ? -time * 36 : 0;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small directional chevron at midpoint showing exact flow direction.
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.fillStyle = ch.active ? '#e6ffff' : PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(-4, -3.5);
    ctx.lineTo(-4, 3.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
