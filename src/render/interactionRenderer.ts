import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { InteractableTarget, SimulationState } from '../sim/types.ts';

/**
 * Renders live mechanical interaction highlights, floating `[E / Click]` action prompts,
 * out-of-range hover indicators, and immediate shockwave feedback bursts.
 */
export function drawInteractionFeedback(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;

  // 1. Expanding feedback burst rings immediately on every mechanism activation.
  for (const burst of sim.interactionBursts) {
    const t = Math.min(1, burst.life / burst.maxLife);
    const bx = vp.offsetX + burst.x * s;
    const by = vp.offsetY + burst.y * s;
    ctx.save();
    ctx.strokeStyle = burst.color;
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.lineWidth = 3.2 * (1 - t * 0.5);
    ctx.beginPath();
    ctx.arc(bx, by, s * (0.28 + t * 0.65), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Highlight hovered target (mouse) or nearest active target (keyboard proximity).
  const target = sim.hoveredTarget ?? sim.activeTarget;
  if (target) {
    drawTargetPrompt(ctx, target, sim, vp, time, Boolean(sim.hoveredTarget));
  }
}

function drawTargetPrompt(
  ctx: CanvasRenderingContext2D,
  target: InteractableTarget,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
  isHover: boolean,
): void {
  const s = vp.tileSize;
  const tx = vp.offsetX + target.x * s;
  const tile = sim.tiles[Math.floor(target.y)]?.[Math.floor(target.x)];
  const elevLift = tile?.elevation === 1 ? s * 0.28 : 0;
  const ty = vp.offsetY + target.y * s - elevLift;

  const pulse = 1 + Math.sin(time * 5.2) * 0.06;
  const ringColor = target.available ? PALETTE.brassBright : 'rgba(205, 200, 190, 0.55)';

  ctx.save();
  // Focus reticle ring surrounding the mechanism.
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = target.available ? 2.6 : 1.8;
  ctx.setLineDash(target.available ? [] : [5, 5]);
  ctx.beginPath();
  ctx.arc(tx, ty, s * 0.48 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Diegetic floating prompt pill directly below or above the mechanism.
  const prefix = target.available ? (isHover ? 'CLICK / E · ' : 'E / CLICK · ') : '';
  const text = `${prefix}${target.label}`;
  ctx.font = `700 ${Math.max(10, Math.round(s * 0.145))}px Georgia, serif`;
  const tw = ctx.measureText(text).width + 16;
  const pillY = ty + s * 0.62;

  ctx.fillStyle = target.available
    ? 'rgba(26, 44, 40, 0.92)'
    : 'rgba(42, 40, 36, 0.78)';
  ctx.beginPath();
  ctx.roundRect(tx - tw * 0.5, pillY - 10, tw, 20, 10);
  ctx.fill();
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = target.available ? '#fff9ea' : '#d2cab6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, tx, pillY + 0.5);
  ctx.restore();
}
