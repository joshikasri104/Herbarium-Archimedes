import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { SimulationState } from '../sim/types.ts';

interface DustMote {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

const DUST_MOTES: DustMote[] = Array.from({ length: 44 }, (_, i) => ({
  x: ((i * 73) % 100) / 100,
  y: ((i * 41) % 100) / 100,
  r: 1.1 + (i % 3) * 0.85,
  speed: 0.008 + (i % 5) * 0.003,
  phase: i * 1.17,
}));

// Offscreen static backdrop cache — invalidated only on viewport resize.
let cachedBgCanvas: HTMLCanvasElement | null = null;
let cachedBgW = 0;
let cachedBgH = 0;

function getStaticDomeCanvas(w: number, h: number): HTMLCanvasElement {
  if (cachedBgCanvas && cachedBgW === w && cachedBgH === h) {
    return cachedBgCanvas;
  }
  const off = cachedBgCanvas ?? document.createElement('canvas');
  off.width = Math.max(1, Math.floor(w));
  off.height = Math.max(1, Math.floor(h));
  const octx = off.getContext('2d');
  if (octx) {
    const sky = octx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#d9efe9');
    sky.addColorStop(0.45, PALETTE.skyMid);
    sky.addColorStop(0.82, '#9abcb2');
    sky.addColorStop(1, '#799c92');
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    // Distant glasshouse canopy haze for atmospheric depth.
    octx.fillStyle = 'rgba(54, 88, 76, 0.14)';
    octx.beginPath();
    octx.moveTo(0, h);
    for (let i = 0; i <= 12; i++) {
      const px = (w / 12) * i;
      const py = h * (0.68 - Math.sin(i * 1.15) * 0.045 - (i % 2) * 0.035);
      octx.lineTo(px, py);
    }
    octx.lineTo(w, h);
    octx.closePath();
    octx.fill();

    drawGreenhouseDome(octx, w, h);

    // Static condensation droplets on upper glass panes.
    octx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    for (let i = 0; i < 18; i++) {
      const dx = ((i * 59 + 11) % 100) * 0.01 * w;
      const dy = ((i * 23 + 7) % 45) * 0.01 * h;
      octx.beginPath();
      octx.arc(dx, dy, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
      octx.fill();
    }
  }
  cachedBgCanvas = off;
  cachedBgW = w;
  cachedBgH = h;
  return off;
}

/**
 * Draws the transparent Victorian botanical glass conservatory backdrop:
 * cached sky/glass dome/canopy layer + animated prismatic glints, foliage,
 * mist drift, caustic light shafts, and floating pollen motes.
 */
export function drawConservatoryBackground(
  ctx: CanvasRenderingContext2D,
  vp: RenderViewport,
  time: number,
  bloomProgress: number,
): void {
  const w = vp.cssWidth;
  const h = vp.cssHeight;

  // Blit cached static greenhouse dome in a single GPU draw call.
  ctx.drawImage(getStaticDomeCanvas(w, h), 0, 0, w, h);

  if (bloomProgress > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 232, 165, ${bloomProgress * 0.28})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Animated prismatic skylight glints sliding gently across dome transoms.
  ctx.save();
  for (let g = 0; g < 3; g++) {
    const gx = ((time * 0.018 + g * 0.33) % 1) * w;
    const gy = h * (0.08 + g * 0.045);
    const gg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 38);
    gg.addColorStop(0, 'rgba(255, 252, 232, 0.28)');
    gg.addColorStop(1, 'rgba(255, 252, 232, 0)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(gx, gy, 38, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Soft low atmospheric greenhouse mist ribbon behind the chamber deck.
  ctx.save();
  const mistY = h * 0.8 + Math.sin(time * 0.35) * 8;
  const mistGrad = ctx.createLinearGradient(0, mistY - 40, 0, h);
  mistGrad.addColorStop(0, 'rgba(224, 245, 240, 0)');
  mistGrad.addColorStop(0.55, 'rgba(224, 245, 240, 0.14)');
  mistGrad.addColorStop(1, 'rgba(200, 228, 220, 0.22)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, mistY - 40, w, h - (mistY - 40));
  ctx.restore();

  // Potted botanical silhouettes flanking the gallery + hanging ferns.
  drawBotanicalDecorations(ctx, vp, time, bloomProgress);

  // Diagonal sunlit caustic shafts piercing arched panes.
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const baseX = w * (0.14 + i * 0.22) + Math.sin(time * 0.25 + i * 1.9) * 16;
    const beamW = w * (0.075 + (i % 2) * 0.035);
    const beamGrad = ctx.createLinearGradient(baseX, 0, baseX + beamW * 1.6, h);
    beamGrad.addColorStop(0, 'rgba(255, 251, 226, 0.22)');
    beamGrad.addColorStop(0.55, 'rgba(255, 248, 212, 0.07)');
    beamGrad.addColorStop(1, 'rgba(255, 248, 212, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX + beamW, 0);
    ctx.lineTo(baseX + beamW * 2.45, h);
    ctx.lineTo(baseX + beamW * 1.12, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Warm floating pollen & sunlit dust motes (soft/warm, distinct from sharp spores).
  ctx.save();
  for (const m of DUST_MOTES) {
    const x = ((m.x + time * m.speed) % 1) * w;
    const y = (m.y + Math.sin(time * 0.52 + m.phase) * 0.025) * h;
    const alpha = 0.26 + Math.sin(time * 1.1 + m.phase) * 0.14;
    ctx.fillStyle = `rgba(255, 248, 215, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGreenhouseDome(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save();
  // Translucent arched pane tint highlights.
  const paneGrad = ctx.createLinearGradient(0, 0, w, h * 0.45);
  paneGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  paneGrad.addColorStop(0.5, 'rgba(220, 246, 244, 0.05)');
  paneGrad.addColorStop(1, 'rgba(255, 255, 255, 0.13)');
  ctx.fillStyle = paneGrad;
  ctx.fillRect(0, 0, w, h * 0.55);

  // Curved wrought-iron vertical ribs.
  ctx.strokeStyle = 'rgba(42, 61, 59, 0.22)';
  ctx.lineWidth = Math.max(1.5, w * 0.0022);
  const archCount = 8;
  for (let i = 0; i <= archCount; i++) {
    const x = (w / archCount) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(w * 0.5, h * 0.16, x, h);
    ctx.stroke();
  }

  // Horizontal transom rings arcing across the vaulted ceiling.
  ctx.lineWidth = Math.max(1.2, w * 0.0017);
  for (let j = 1; j <= 4; j++) {
    const y = (h / 5) * j;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(w * 0.5, y - h * 0.085, w, y);
    ctx.stroke();
  }

  // Central brass skylight oculus ring & fine filigree spokes.
  const cx = w * 0.5;
  const cy = h * 0.09;
  const rx = w * 0.34;
  const ry = h * 0.12;
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.32)';
  ctx.lineWidth = Math.max(2, w * 0.0028);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(201, 162, 82, 0.18)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Glasshouse horizontal balcony gallery beam spanning across upper conservatory.
  const beamY = Math.max(66, h * 0.125);
  ctx.fillStyle = 'rgba(42, 61, 59, 0.24)';
  ctx.fillRect(0, beamY, w, 6);
  ctx.fillStyle = 'rgba(201, 162, 82, 0.26)';
  ctx.fillRect(0, beamY + 6, w, 2);
  ctx.restore();
}

function drawBotanicalDecorations(
  ctx: CanvasRenderingContext2D,
  vp: RenderViewport,
  time: number,
  bloomProgress: number,
): void {
  const w = vp.cssWidth;
  const h = vp.cssHeight;
  const sway = Math.sin(time * 0.72) * 0.04;

  // Hanging fern baskets on delicate brass chains.
  if (!vp.compact) {
    const basketPositions = [
      { x: Math.max(54, vp.offsetX * 0.48), y: h * 0.18 },
      { x: Math.min(w - 54, vp.offsetX + vp.boardW + (w - vp.offsetX - vp.boardW) * 0.52), y: h * 0.2 },
    ];
    for (let b = 0; b < basketPositions.length; b++) {
      const bp = basketPositions[b];
      ctx.save();
      ctx.translate(bp.x, 0);
      ctx.strokeStyle = 'rgba(123, 93, 39, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(time * 0.7 + b) * 4, bp.y);
      ctx.stroke();

      ctx.translate(Math.sin(time * 0.7 + b) * 4, bp.y);
      ctx.rotate(sway * (b === 0 ? 1 : -1));
      // Terracotta pot / brass basket rim
      ctx.fillStyle = 'rgba(123, 93, 39, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 2, 11, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(46, 81, 68, 0.42)';
      for (let f = -3; f <= 3; f++) {
        ctx.save();
        ctx.rotate(f * 0.36);
        drawLeafSilhouette(ctx, 24 + Math.abs(f) * 3, 6);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // Creeping conservatory ivy garlands curling along top corners.
  ctx.save();
  ctx.strokeStyle = 'rgba(46, 81, 68, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.08);
  ctx.quadraticCurveTo(w * 0.14, h * 0.18 + Math.sin(time * 0.6) * 3, w * 0.25, h * 0.04);
  ctx.moveTo(w, h * 0.09);
  ctx.quadraticCurveTo(w * 0.86, h * 0.19 - Math.sin(time * 0.6) * 3, w * 0.74, h * 0.04);
  ctx.stroke();

  ctx.fillStyle = 'rgba(76, 122, 98, 0.36)';
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const lx = w * 0.25 * t;
    const ly = h * (0.08 + Math.sin(t * Math.PI) * 0.06);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(0.5 + sway);
    drawLeafSilhouette(ctx, 14, 5);
    ctx.restore();

    ctx.save();
    ctx.translate(w - lx, ly);
    ctx.scale(-1, 1);
    ctx.rotate(0.5 - sway);
    drawLeafSilhouette(ctx, 14, 5);
    ctx.restore();
  }

  // Corner palm & monstera frond clusters flanking the chamber cleanly.
  ctx.fillStyle = 'rgba(46, 81, 68, 0.26)';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(-8, h * (0.24 + i * 0.13));
    ctx.rotate(-0.32 + i * 0.12 + sway);
    drawLeafSilhouette(ctx, Math.min(140, w * 0.115), Math.min(34, h * 0.036));
    ctx.restore();

    ctx.save();
    ctx.translate(w + 8, h * (0.26 + i * 0.13));
    ctx.scale(-1, 1);
    ctx.rotate(-0.28 + i * 0.12 - sway);
    drawLeafSilhouette(ctx, Math.min(140, w * 0.115), Math.min(34, h * 0.036));
    ctx.restore();
  }

  // Subtle cream/rose botanical conservatory blooms along edges.
  if (bloomProgress > 0 || !vp.compact) {
    const bloomAlpha = 0.28 + bloomProgress * 0.45;
    ctx.fillStyle = `rgba(216, 125, 139, ${bloomAlpha})`;
    const spots = [
      [w * 0.05, h * 0.34],
      [w * 0.95, h * 0.38],
      [w * 0.07, h * 0.72],
      [w * 0.93, h * 0.7],
    ];
    for (const [bx, by] of spots) {
      for (let p = 0; p < 5; p++) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate((p * Math.PI * 2) / 5 + time * 0.1);
        ctx.beginPath();
        ctx.ellipse(0, -6, 3.5, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

/**
 * Draws elevated brass-and-glass upper cistern tanks, aqueduct water channels,
 * descending feed pipes, and mechanical gear/truss platforms anchoring the chamber
 * visibly inside the botanical glass conservatory.
 */
export function drawConservatoryStructures(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const bx = vp.offsetX;
  const by = vp.offsetY;
  const bw = vp.boardW;
  const bh = vp.boardH;

  ctx.save();

  // 1. Mechanical brass support girders & rotating escapement gears under the gallery floor.
  drawMechanicalSupportPlatform(ctx, bx, by, bw, bh, s, time, vp.compact);

  // 2. Perimeter stone-and-copper water channels flanking the chamber edges.
  drawWaterChannels(ctx, bx, by, bw, bh, s, time);

  // 3. Elevated upper cistern tanks connected via copper pipes to active spring cisterns.
  const tankW = Math.max(44, s * 1.15);
  const tankH = Math.max(18, s * 0.34);
  const tankY = Math.max(46, by - tankH - s * 0.36);

  // Choose up to 2 overhead supply tanks positioned cleanly over cisterns (or left/right).
  const tankAnchors =
    sim.cisterns.length > 0
      ? sim.cisterns.slice(0, 2).map((c) => bx + (c.col + 0.5) * s)
      : [bx + bw * 0.25, bx + bw * 0.75];

  for (let i = 0; i < tankAnchors.length; i++) {
    const cx = Math.max(tankW * 0.65, Math.min(vp.cssWidth - tankW * 0.65, tankAnchors[i]));
    const matchingCistern = sim.cisterns[i];
    const fill = matchingCistern ? (matchingCistern.ready ? 0.88 : 0.42) : 0.76;

    // Copper feed pipe descending from upper cistern to chamber wall line.
    const targetY = matchingCistern ? by + (matchingCistern.row + 0.5) * s : by + s;
    ctx.strokeStyle = '#9c6e3b';
    ctx.lineWidth = Math.max(4, s * 0.1);
    ctx.beginPath();
    ctx.moveTo(cx, tankY + tankH);
    ctx.lineTo(cx, targetY - s * 0.3);
    ctx.stroke();

    // Animated shimmering water pulse travelling down the glass sight-pipe.
    ctx.strokeStyle = 'rgba(124, 226, 239, 0.72)';
    ctx.lineWidth = Math.max(1.5, s * 0.036);
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.moveTo(cx, tankY + tankH);
    ctx.lineTo(cx, targetY - s * 0.3);
    ctx.stroke();
    ctx.setLineDash([]);

    // Overhead cistern riveted glass cylinder tank.
    const tx = cx - tankW * 0.5;
    ctx.fillStyle = 'rgba(32, 54, 58, 0.72)';
    ctx.beginPath();
    ctx.roundRect(tx, tankY, tankW, tankH, 7);
    ctx.fill();

    // Animated turquoise reservoir level inside tank.
    const wave = Math.sin(time * 2.2 + i * 1.4) * 1.5;
    const innerH = Math.max(4, (tankH - 6) * fill + wave);
    ctx.fillStyle = PALETTE.waterPure;
    ctx.beginPath();
    ctx.roundRect(tx + 3, tankY + tankH - 3 - innerH, tankW - 6, innerH, 4);
    ctx.fill();

    // Glass specular highlight + brass frame bands.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(tx + 5, tankY + 4, tankW - 10, Math.max(2, tankH * 0.18));

    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tx, tankY, tankW, tankH, 7);
    ctx.stroke();

    // Riveted brass end-caps.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(tx + 6, tankY - 3, 6, tankH + 6);
    ctx.fillRect(tx + tankW - 12, tankY - 3, 6, tankH + 6);
  }

  // Overhead horizontal brass supply manifold linking both upper cisterns.
  if (tankAnchors.length >= 2) {
    const leftX = Math.min(...tankAnchors);
    const rightX = Math.max(...tankAnchors);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = Math.max(3, s * 0.065);
    ctx.beginPath();
    ctx.moveTo(leftX, tankY + tankH * 0.5);
    ctx.lineTo(rightX, tankY + tankH * 0.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawMechanicalSupportPlatform(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  s: number,
  time: number,
  compact: boolean,
): void {
  // Ground shadow directly beneath the elevated conservatory deck.
  ctx.fillStyle = 'rgba(24, 42, 38, 0.22)';
  ctx.beginPath();
  ctx.roundRect(bx + s * 0.7, by + s * 0.9, bw - s * 1.4, bh - s * 1.2, 18);
  ctx.fill();

  // Horizontal brass support frame tying the floor slab together.
  const deckX = bx + s * 0.65;
  const deckY = by + s * 0.6;
  const deckW = bw - s * 1.3;
  const deckH = bh - s * 1.25;

  ctx.strokeStyle = 'rgba(123, 93, 39, 0.45)';
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath();
  ctx.roundRect(deckX, deckY, deckW, deckH, 12);
  ctx.stroke();

  if (compact) return;

  // Vertical suspension rods anchoring left/right sides to the glass dome arches.
  const rods = [bx + s * 1.4, bx + bw - s * 1.4];
  ctx.strokeStyle = 'rgba(42, 61, 59, 0.26)';
  ctx.lineWidth = 2;
  for (const rx of rods) {
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx, by + bh * 0.85);
    ctx.stroke();
  }

  // Subtle slowly meshing brass gears on left & right mechanical trusses.
  drawBrassGear(ctx, bx + s * 0.72, by + bh * 0.5, s * 0.34, 8, time * 0.28);
  drawBrassGear(ctx, bx + bw - s * 0.72, by + bh * 0.5, s * 0.34, 8, -time * 0.28);
  drawBrassGear(ctx, bx + s * 0.72, by + bh * 0.5 + s * 0.58, s * 0.22, 6, -time * 0.42);
  drawBrassGear(ctx, bx + bw - s * 0.72, by + bh * 0.5 - s * 0.58, s * 0.22, 6, time * 0.42);
}

function drawWaterChannels(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  s: number,
  time: number,
): void {
  const chY = by + bh - s * 0.78;
  const chX = bx + s * 1.1;
  const chW = bw - s * 2.2;
  const chH = Math.max(7, s * 0.16);

  // Recessed stone drainage aqueduct trough running cleanly along the front apron.
  ctx.fillStyle = '#33535b';
  ctx.beginPath();
  ctx.roundRect(chX, chY, chW, chH, 4);
  ctx.fill();

  ctx.fillStyle = PALETTE.waterMid;
  ctx.beginPath();
  ctx.roundRect(chX + 2, chY + 2, chW - 4, chH - 4, 3);
  ctx.fill();

  // Flowing shimmer streaks along the aqueduct trough.
  ctx.strokeStyle = 'rgba(190, 248, 255, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([12, 16]);
  ctx.lineDashOffset = -time * 32;
  ctx.beginPath();
  ctx.moveTo(chX + 4, chY + chH * 0.5);
  ctx.lineTo(chX + chW - 4, chY + chH * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(chX, chY, chW, chH, 4);
  ctx.stroke();
}

function drawBrassGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(163, 128, 56, 0.42)';
  ctx.strokeStyle = 'rgba(84, 62, 24, 0.5)';
  ctx.lineWidth = 1.4;

  ctx.beginPath();
  const outer = radius;
  const inner = radius * 0.78;
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / teeth;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(42, 61, 59, 0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a subtle transparent greenhouse glass-corner reflection frame at the outer screen rim
 * so the player feels enclosed inside the conservatory without obscuring gameplay tiles.
 */
export function drawForegroundGlassFrame(
  ctx: CanvasRenderingContext2D,
  vp: RenderViewport,
): void {
  const w = vp.cssWidth;
  const h = vp.cssHeight;
  ctx.save();
  ctx.strokeStyle = 'rgba(42, 61, 59, 0.28)';
  ctx.lineWidth = Math.max(4, Math.min(w, h) * 0.008);
  ctx.strokeRect(2, 2, w - 4, h - 4);

  ctx.strokeStyle = 'rgba(201, 162, 82, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Subtle corner glass sheen arcs.
  const sheen = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.42, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(24, 48, 44, 0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawLeafSilhouette(ctx: CanvasRenderingContext2D, len: number, width: number): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -width, len, 0);
  ctx.quadraticCurveTo(len * 0.45, width, 0, 0);
  ctx.fill();
}
