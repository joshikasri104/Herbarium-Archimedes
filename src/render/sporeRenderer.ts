import { getSporeWaveRemainingSec } from '../sim/spores.ts';
import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { SimulationState } from '../sim/types.ts';

/**
 * Renders contamination zones, periodic surge warning indicators, wind draft ribbons,
 * pulsing spore pods, drifting contamination plumes, and player-warning vignette.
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

  // 0. Designated floor contamination zones with warning telegraphs & active mist carpets.
  if (sim.chamber.contaminationZones && sim.chamber.sporeWave) {
    const phase = sim.sporeWavePhase;
    const rem = getSporeWaveRemainingSec(sim);

    for (const z of sim.chamber.contaminationZones) {
      const zx = vp.offsetX + z.minCol * s;
      const zy = vp.offsetY + z.minRow * s;
      const zw = (z.maxCol - z.minCol + 1) * s;
      const zh = (z.maxRow - z.minRow + 1) * s;

      ctx.save();
      if (phase === 'warning') {
        const pulse = 0.5 + 0.5 * Math.sin(time * 10);
        ctx.fillStyle = `rgba(216, 175, 48, ${0.08 + pulse * 0.1})`;
        ctx.fillRect(zx, zy, zw, zh);
        ctx.strokeStyle = `rgba(232, 196, 68, ${0.55 + pulse * 0.4})`;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(zx + 2, zy + 2, zw - 4, zh - 4);
        ctx.setLineDash([]);

        const label = `⚠ SURGE IN ${rem.toFixed(1)}s`;
        ctx.font = '700 10px Georgia, serif';
        const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = 'rgba(58, 42, 16, 0.9)';
        ctx.beginPath();
        ctx.roundRect(zx + zw * 0.5 - tw * 0.5, zy + 6, tw, 18, 9);
        ctx.fill();
        ctx.strokeStyle = '#f2d88d';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, zx + zw * 0.5, zy + 15.5);
      } else if (phase === 'active') {
        ctx.fillStyle = 'rgba(141, 75, 191, 0.16)';
        ctx.fillRect(zx, zy, zw, zh);
        ctx.strokeStyle = 'rgba(185, 227, 72, 0.58)';
        ctx.lineWidth = 2;
        ctx.strokeRect(zx + 2, zy + 2, zw - 4, zh - 4);

        ctx.fillStyle = 'rgba(218, 255, 102, 0.62)';
        for (let k = 0; k < 8; k++) {
          const sx = zx + (((k * 53 + time * 18) % 100) / 100) * zw;
          const sy = zy + (((k * 37 - time * 14 + 1000) % 100) / 100) * zh;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.0 + (k % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (phase === 'clearing') {
        ctx.fillStyle = 'rgba(124, 226, 239, 0.08)';
        ctx.fillRect(zx, zy, zw, zh);
      } else {
        ctx.strokeStyle = 'rgba(185, 227, 72, 0.18)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 8]);
        ctx.strokeRect(zx + 2, zy + 2, zw - 4, zh - 4);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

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

    // Soft swirling bioluminescent spore halo ring.
    ctx.strokeStyle = `rgba(185, 227, 72, ${p.intensity * 0.28})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(
      px,
      py,
      r * (0.68 + Math.sin(time * 2.4 + p.seed) * 0.08),
      time * 0.9 + p.seed,
      time * 0.9 + p.seed + Math.PI * 1.15,
    );
    ctx.stroke();

    // Sharp drifting particulate dots so clouds are distinct by shape from sunlit dust!
    ctx.fillStyle = `rgba(218, 255, 102, ${p.intensity * 0.78})`;
    for (let k = 0; k < 6; k++) {
      const ang = time * 1.45 + p.seed + (k * Math.PI * 2) / 6;
      const dist = r * (0.24 + (k % 3) * 0.22);
      ctx.beginPath();
      ctx.arc(px + Math.cos(ang) * dist, py + Math.sin(ang) * dist, 2.0 + (k % 2) * 0.8, 0, Math.PI * 2);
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
