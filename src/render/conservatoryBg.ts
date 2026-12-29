import { PALETTE } from './palette.ts';

interface DustMote {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

const DUST_MOTES: DustMote[] = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73) % 100) / 100,
  y: ((i * 41) % 100) / 100,
  r: 1.1 + (i % 3) * 0.85,
  speed: 0.008 + (i % 5) * 0.003,
  phase: i * 1.17,
}));

/**
 * Renders the sunlit Victorian iron-and-glass botanical conservatory backdrop,
 * caustic sun shafts, hanging ferns, vaulted iron mullions, and drifting dust motes.
 */
export function drawConservatoryBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  bloomProgress: number,
): void {
  // Base glass conservatory gradient (brightens warmly during Grand Dome bloom finale).
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.58, PALETTE.skyMid);
  grad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (bloomProgress > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 232, 165, ${bloomProgress * 0.26})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Vaulted glass roof arches & iron trusswork in background.
  ctx.save();
  ctx.strokeStyle = 'rgba(42, 61, 59, 0.16)';
  ctx.lineWidth = Math.max(1.5, w * 0.0022);
  const archCount = 7;
  for (let i = 0; i <= archCount; i++) {
    const x = (w / archCount) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(w * 0.5, h * 0.18, x, h);
    ctx.stroke();
  }
  for (let j = 1; j <= 4; j++) {
    const y = (h / 5) * j;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(w * 0.5, y - h * 0.09, w, y);
    ctx.stroke();
  }

  // Subtle brass central dome ring behind top.
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.22)';
  ctx.lineWidth = Math.max(2, w * 0.003);
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.08, w * 0.34, h * 0.14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Parallax corner botanical fronds (silhouetted palms & hanging ferns).
  drawCornerFoliage(ctx, w, h, time);

  // Diagonal sunlit caustic shafts piercing glass panes.
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const baseX = w * (0.14 + i * 0.22) + Math.sin(time * 0.28 + i * 1.9) * 18;
    const beamW = w * (0.08 + (i % 2) * 0.035);
    const beamGrad = ctx.createLinearGradient(baseX, 0, baseX + beamW * 1.6, h);
    beamGrad.addColorStop(0, 'rgba(255, 250, 224, 0.20)');
    beamGrad.addColorStop(0.55, 'rgba(255, 248, 212, 0.07)');
    beamGrad.addColorStop(1, 'rgba(255, 248, 212, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX + beamW, 0);
    ctx.lineTo(baseX + beamW * 2.5, h);
    ctx.lineTo(baseX + beamW * 1.15, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Soft sunlit pollen / dust motes (visually soft & warm, distinct from sharp spores).
  ctx.save();
  for (const m of DUST_MOTES) {
    const x = ((m.x + time * m.speed) % 1) * w;
    const y = (m.y + Math.sin(time * 0.55 + m.phase) * 0.025) * h;
    const alpha = 0.25 + Math.sin(time * 1.1 + m.phase) * 0.14;
    ctx.fillStyle = `rgba(255, 248, 215, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCornerFoliage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
): void {
  const sway = Math.sin(time * 0.7) * 0.035;
  ctx.save();

  // Left lush fern cluster
  ctx.fillStyle = 'rgba(46, 81, 68, 0.22)';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(-10, h * (0.12 + i * 0.15));
    ctx.rotate(-0.35 + i * 0.14 + sway);
    drawLeafSilhouette(ctx, w * 0.11, h * 0.035);
    ctx.restore();
  }

  // Right lush fern cluster
  ctx.fillStyle = 'rgba(46, 81, 68, 0.22)';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(w + 10, h * (0.14 + i * 0.14));
    ctx.scale(-1, 1);
    ctx.rotate(-0.3 + i * 0.13 - sway);
    drawLeafSilhouette(ctx, w * 0.11, h * 0.035);
    ctx.restore();
  }

  // Bloom petals floating during Chamber V finale
  ctx.restore();
}

function drawLeafSilhouette(ctx: CanvasRenderingContext2D, len: number, width: number): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -width, len, 0);
  ctx.quadraticCurveTo(len * 0.45, width, 0, 0);
  ctx.fill();
}
