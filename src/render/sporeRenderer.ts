import { PALETTE } from './palette.ts';
import type { RenderViewport } from './tileRenderer.ts';
import type { SimulationState } from '../sim/types.ts';

/**
 * Renders conservatory wind draft ribbons, pulsing spore pods, drifting contamination plumes,
 * and subtle player-warning edge tint when exposed.
 */
export function drawSporeSystem(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
  canvasW: number,
  canvasH: number,
): void {
  const s = vp.tileSize;

  // 1. Translucent wind draft ribbons showing direction and calm phases.
  const windMag = Math.hypot(sim.windX, sim.windY);
  if (windMag > 0.15) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    const nx = sim.windX / windMag;
    const ny = sim.windY / windMag;
    const boardW = sim.chamber.cols * s;
    const boardH = sim.chamber.rows * s;

    for (let i = 0; i < 14; i++) {
      const base = ((time * windMag * 0.25 + i * 0.17) % 1);
      const sx = vp.offsetX + ((base * boardW + i * 97) % boardW);
      const sy = vp.offsetY + ((base * boardH * 0.4 + i * 67) % boardH);
      const len = 24 + (i % 3) * 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + nx * len, sy + ny * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Spore emitters (mossy pods with telegraphing inflate ring before puffing).
  for (const e of sim.emitters) {
    const cx = vp.offsetX + (e.col + 0.5) * s;
    const cy = vp.offsetY + (e.row + 0.5) * s;
    const pulseScale = 1 + e.telegraph * 0.45;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulseScale, pulseScale);

    ctx.fillStyle = e.telegraph > 0.1 ? '#a3d93b' : '#586942';
    ctx.strokeStyle = PALETTE.sporeCore;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (e.telegraph > 0.1) {
      ctx.strokeStyle = `rgba(185, 227, 72, ${e.telegraph})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, s * (0.2 + e.telegraph * 0.26), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Drifting spore-contamination plumes.
  for (const p of sim.plumes) {
    const px = vp.offsetX + p.x * s;
    const py = vp.offsetY + p.y * s;
    const r = p.radius * s;

    ctx.save();
    const grad = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
    grad.addColorStop(0, `rgba(141, 75, 191, ${p.intensity * 0.48})`);
    grad.addColorStop(0.55, `rgba(164, 212, 68, ${p.intensity * 0.34})`);
    grad.addColorStop(1, 'rgba(164, 212, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    // Sharp drifting particulate dots so clouds are distinct by shape from sunlit dust!
    ctx.fillStyle = `rgba(218, 255, 102, ${p.intensity * 0.72})`;
    for (let k = 0; k < 5; k++) {
      const ang = time * 1.4 + p.seed + (k * Math.PI * 2) / 5;
      const dist = r * (0.28 + (k % 2) * 0.24);
      ctx.beginPath();
      ctx.arc(px + Math.cos(ang) * dist, py + Math.sin(ang) * dist, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Subtle contamination vignette around screen edges when player builds spore exposure.
  if (sim.player.contamination > 12) {
    const strength = Math.min(0.42, ((sim.player.contamination - 12) / 88) * 0.42);
    const vig = ctx.createRadialGradient(
      canvasW * 0.5,
      canvasH * 0.5,
      Math.min(canvasW, canvasH) * 0.32,
      canvasW * 0.5,
      canvasH * 0.5,
      Math.max(canvasW, canvasH) * 0.65,
    );
    vig.addColorStop(0, 'rgba(141, 75, 191, 0)');
    vig.addColorStop(1, `rgba(141, 75, 191, ${strength})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }
}
