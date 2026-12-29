import { CRUMBLE_DURATION_TICKS, CRUMBLE_REGEN_TICKS } from '../sim/constants.ts';
import { getTileCrumbleProgress } from '../sim/tiles.ts';
import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { ArchimedesBasinState, Tile } from '../sim/types.ts';

export type { RenderViewport };

/**
 * Draws a single conservatory tile with angled 2.5D bevel extrusion,
 * moss seams, exact 2.000s crumbling crack choreography, and radial countdown ring.
 */
export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  vp: RenderViewport,
  time: number,
  basins: ArchimedesBasinState[],
  archOpen: boolean,
): void {
  const s = vp.tileSize;
  const x = vp.offsetX + tile.col * s;
  const y = vp.offsetY + tile.row * s;
  const depth = s * 0.22;
  const elevLift = tile.elevation * s * 0.28;

  if (tile.kind === 'void') return;

  // Handle respawning unstable tile (golden botanical root tendrils mending the gap).
  if (tile.crumbleState === 'void' || tile.crumbleState === 'respawning') {
    if (tile.crumbleState === 'respawning') {
      const p = tile.regenTicks / CRUMBLE_REGEN_TICKS;
      ctx.save();
      ctx.strokeStyle = `rgba(201, 162, 82, ${0.25 + p * 0.45})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]);
      ctx.strokeRect(x + 4, y + 4, s - 8, s - 8);
      ctx.setLineDash([]);
      // Growing root ring
      ctx.beginPath();
      ctx.arc(x + s * 0.5, y + s * 0.5, s * 0.22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // Compute jitter & drop for 2.0s crumbling sequence.
  let jx = 0;
  let jy = 0;
  let fallDrop = 0;
  let alpha = 1;

  if (tile.crumbleState === 'cracking') {
    const p = tile.crumbleTicks / CRUMBLE_DURATION_TICKS;
    jy = 2;
    jx = Math.sin(time * 24 + tile.variant * 10) * p * 1.4;
  } else if (tile.crumbleState === 'fracturing') {
    const p = tile.crumbleTicks / CRUMBLE_DURATION_TICKS;
    jx = Math.sin(time * 42 + tile.variant * 10) * (1.2 + p * 2.2);
    jy = Math.cos(time * 38 + tile.variant * 7) * 1.2 + 2.5;
  } else if (tile.crumbleState === 'critical') {
    jx = Math.sin(time * 66 + tile.variant * 13) * 3.8;
    jy = Math.cos(time * 58 + tile.variant * 9) * 2.6 + 3.5;
  } else if (tile.crumbleState === 'falling') {
    const ft = Math.min(1, tile.fallTicks / 21);
    fallDrop = ft * ft * s * 1.25;
    alpha = Math.max(0, 1 - ft);
  }

  const tx = x + jx;
  const ty = y + jy - elevLift + fallDrop;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (tile.kind === 'basin') {
    drawBasinWaterTile(ctx, tx, ty, s, time, tile, basins);
    ctx.restore();
    return;
  }

  if (tile.kind === 'wall') {
    drawConservatoryWall(ctx, tx, ty, s, depth);
    ctx.restore();
    return;
  }

  // Base limestone block extrusion side.
  const isTerrace = tile.kind === 'terrace' || tile.elevation === 1;
  ctx.fillStyle = isTerrace ? PALETTE.terraceSide : PALETTE.stoneSide;
  ctx.fillRect(tx, ty + s - 1, s, depth + elevLift);

  // Subtle brass trim strip along elevated terrace lip.
  if (isTerrace) {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(tx, ty + s - 1, s, 4);
  }

  // Top surface fill.
  let topColor = tile.variant > 0.5 ? PALETTE.stoneTop : PALETTE.stoneAlt;
  if (tile.kind === 'terrace') topColor = PALETTE.terraceTop;
  if (tile.kind === 'unstable') topColor = PALETTE.unstableBase;
  if (tile.kind === 'unstable_heavy') topColor = PALETTE.unstableHeavy;
  if (tile.kind === 'safe_start') topColor = '#ebe4d2';
  if (tile.kind === 'arch') topColor = archOpen ? '#f3e5ba' : '#cfc9b8';
  if (tile.kind === 'cloche') topColor = '#dcefe9';
  if (tile.kind === 'filter') topColor = '#d3e2db';

  ctx.fillStyle = topColor;
  ctx.fillRect(tx + 1, ty + 1, s - 2, s - 2);

  // Inner beveled stone border.
  ctx.strokeStyle = PALETTE.stoneSeam;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(tx + 1.5, ty + 1.5, s - 3, s - 3);

  // Decorative subtle moss accents on select stone pavers.
  if ((tile.kind === 'stone' || tile.kind === 'safe_start') && tile.variant > 0.72) {
    ctx.fillStyle = 'rgba(99, 137, 93, 0.34)';
    ctx.beginPath();
    ctx.arc(tx + 6, ty + 6, 4.5, 0, Math.PI * 2);
    ctx.arc(tx + 12, ty + 4.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Special tile engravings.
  if (tile.kind === 'safe_start') {
    drawCompassMedallion(ctx, tx + s * 0.5, ty + s * 0.5, s * 0.3);
  } else if (tile.kind === 'arch') {
    drawArchDoorway(ctx, tx, ty, s, archOpen, time);
  } else if (tile.kind === 'unstable' || tile.kind === 'unstable_heavy') {
    drawUnstableTileDetails(ctx, tx, ty, s, tile, time);
  } else if (tile.kind === 'cloche') {
    drawClocheBase(ctx, tx + s * 0.5, ty + s * 0.5, s * 0.42);
  } else if (tile.kind === 'filter') {
    drawFilterBasin(ctx, tx, ty, s, time);
  }

  ctx.restore();
}

function drawBasinWaterTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  time: number,
  tile: Tile,
  basins: ArchimedesBasinState[],
): void {
  const basin = basins.find((b) => b.id === tile.linkedId);
  const waterFrac = basin ? Math.min(1, basin.waterHeight / Math.max(1, basin.requiredHeight)) : 0.3;

  // Recessed stone rim cavity.
  ctx.fillStyle = '#33535b';
  ctx.fillRect(x, y, s, s + s * 0.12);

  // Shimmering aqua water depth proportional to Archimedes water height.
  const waterGrad = ctx.createLinearGradient(x, y, x, y + s);
  waterGrad.addColorStop(0, waterFrac > 0.85 ? '#35b8ce' : '#24899e');
  waterGrad.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = waterGrad;
  const inset = 2;
  ctx.fillRect(x + inset, y + inset + (1 - waterFrac) * 6, s - inset * 2, s - inset * 2);

  // Gentle multi-harmonic caustic wave lines & sunlit surface glints.
  ctx.strokeStyle = 'rgba(170, 240, 250, 0.38)';
  ctx.lineWidth = 1.6;
  const wy = y + s * (0.35 + 0.2 * Math.sin(time * 2.1 + tile.col * 0.9 + tile.row * 0.6));
  ctx.beginPath();
  ctx.moveTo(x + 8, wy);
  ctx.quadraticCurveTo(x + s * 0.5, wy - 4.5, x + s - 8, wy);
  ctx.stroke();

  const wy2 = y + s * (0.66 + 0.14 * Math.cos(time * 1.7 + tile.col * 0.7 - tile.row * 0.8));
  ctx.strokeStyle = 'rgba(220, 252, 255, 0.24)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 12, wy2);
  ctx.quadraticCurveTo(x + s * 0.45, wy2 + 3.5, x + s - 12, wy2);
  ctx.stroke();

  const glintAlpha = Math.max(0, Math.sin(time * 2.9 + tile.col * 2.1 + tile.row * 1.7));
  if (glintAlpha > 0.65) {
    ctx.fillStyle = `rgba(240, 255, 255, ${(glintAlpha - 0.65) * 1.9})`;
    ctx.beginPath();
    ctx.arc(x + s * (0.28 + tile.variant * 0.45), wy - 2, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  if (basin && basin.rippleTimer > 0) {
    ctx.strokeStyle = `rgba(220, 255, 255, ${basin.rippleTimer * 0.65})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + s * 0.5, y + s * 0.5, (1 - basin.rippleTimer) * s * 0.48 + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawConservatoryWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  depth: number,
): void {
  const wallH = s * 0.44;
  // Front vertical stone+iron facade.
  ctx.fillStyle = PALETTE.ironArch;
  ctx.fillRect(x, y - wallH + s, s, wallH + depth * 0.5);

  // Glass window pane inset.
  ctx.fillStyle = 'rgba(170, 214, 212, 0.48)';
  ctx.fillRect(x + 8, y - wallH + s - 2, s - 16, wallH * 0.62);

  // Top iron & brass cornice cap.
  ctx.fillStyle = PALETTE.ironLight;
  ctx.fillRect(x, y - wallH, s, s);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 4, y - wallH + 4, s - 8, s - 8);

  // Diagonal mullion sheen.
  ctx.strokeStyle = 'rgba(235, 248, 246, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - wallH + 10);
  ctx.lineTo(x + s - 16, y - wallH + s - 14);
  ctx.stroke();
}

function drawUnstableTileDetails(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  tile: Tile,
  time: number,
): void {
  const progress = getTileCrumbleProgress(tile);
  const cx = x + s * 0.5;
  const cy = y + s * 0.5;

  // Heavy-sensitive tiles show bold brass corner rivets + weight badge.
  if (tile.kind === 'unstable_heavy') {
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x + 5, y + 5, s - 10, s - 10);
    ctx.fillStyle = PALETTE.brass;
    const rivets = [
      [x + 9, y + 9],
      [x + s - 9, y + 9],
      [x + 9, y + s - 9],
      [x + s - 9, y + s - 9],
    ];
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (progress === 0) {
      ctx.fillStyle = PALETTE.brassDark;
      ctx.font = `700 ${Math.round(s * 0.19)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2+', cx, cy + 1);
    }
  } else if (progress === 0) {
    // Faint pre-existing stress lines signal "unstable tile" visually before stepping on.
    ctx.strokeStyle = 'rgba(138, 114, 78, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.22, y + s * 0.28);
    ctx.lineTo(cx, cy - s * 0.04);
    ctx.lineTo(x + s * 0.72, y + s * 0.34);
    ctx.moveTo(cx, cy - s * 0.04);
    ctx.lineTo(x + s * 0.44, y + s * 0.72);
    ctx.stroke();
  }

  // Active 2.000s crumbling choreography: progressive cracks + glow + diegetic radial ring!
  if (progress > 0 && tile.crumbleState !== 'falling') {
    const color =
      tile.crumbleState === 'critical'
        ? PALETTE.unstableCritical
        : tile.crumbleState === 'fracturing'
          ? PALETTE.unstableFracture
          : PALETTE.unstableCrack;

    // Urgent pulsing rim tint during critical stage.
    const pulse = tile.crumbleState === 'critical' ? 0.5 + 0.5 * Math.sin(time * 28) : 0.25;
    ctx.fillStyle =
      tile.crumbleState === 'critical'
        ? `rgba(207, 56, 39, ${0.18 + pulse * 0.18})`
        : tile.crumbleState === 'fracturing'
          ? 'rgba(224, 113, 36, 0.14)'
          : 'rgba(216, 155, 50, 0.10)';
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);

    // Branching hairline cracks intensifying with progress.
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8 + progress * 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + s * 0.32);
    ctx.lineTo(cx - 4, cy);
    ctx.lineTo(x + s - 8, y + s * 0.26);
    if (progress > 0.25) {
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(x + s * 0.36, y + s - 6);
      ctx.moveTo(cx + 2, cy - 2);
      ctx.lineTo(x + s - 10, y + s - 12);
    }
    if (progress > 0.65) {
      ctx.moveTo(x + s * 0.2, y + 8);
      ctx.lineTo(cx - 4, cy);
      ctx.lineTo(x + 8, y + s - 14);
    }
    ctx.stroke();

    // Diegetic draining radial countdown ring (color-blind safe!).
    const radius = s * 0.31;
    ctx.strokeStyle = 'rgba(47, 41, 32, 0.32)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      radius,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * (1 - progress),
    );
    ctx.stroke();

    // Crisp remaining seconds readout (e.g., "1.4").
    const remaining = Math.max(0, 2.0 * (1 - progress));
    ctx.fillStyle = PALETTE.floraInk;
    ctx.font = `700 ${Math.round(s * 0.19)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(remaining.toFixed(1), cx, cy + 1);
  }
}

function drawCompassMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.68)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(201, 162, 82, 0.38)';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(r * 0.18, 0);
    ctx.lineTo(0, r * 0.12);
    ctx.lineTo(-r * 0.18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawArchDoorway(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  open: boolean,
  time: number,
): void {
  const cx = x + s * 0.5;
  const cy = y + s * 0.5;
  const r = s * 0.36;

  if (open) {
    const glow = 0.55 + Math.sin(time * 4.2) * 0.2;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.25);
    grad.addColorStop(0, `rgba(255, 238, 165, ${glow})`);
    grad.addColorStop(1, 'rgba(201, 162, 82, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = open ? PALETTE.brassBright : PALETTE.brassDark;
  ctx.lineWidth = open ? 4 : 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.lineTo(cx + r, cy + r * 0.8);
  ctx.lineTo(cx - r, cy + r * 0.8);
  ctx.closePath();
  ctx.stroke();

  if (!open) {
    // Crossed brass seal bars when locked.
    ctx.strokeStyle = 'rgba(123, 93, 39, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.6, cy - r * 0.2);
    ctx.lineTo(cx + r * 0.6, cy + r * 0.5);
    ctx.moveTo(cx + r * 0.6, cy - r * 0.2);
    ctx.lineTo(cx - r * 0.6, cy + r * 0.5);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.font = `700 ${Math.round(s * 0.16)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEXT', cx, cy + 4);
  }
}

function drawClocheBase(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.strokeStyle = PALETTE.clocheRim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(139, 224, 223, 0.18)';
  ctx.fill();
}

function drawFilterBasin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  time: number,
): void {
  const cx = x + s * 0.5;
  const cy = y + s * 0.5;
  // Charcoal ring + shimmering purified center pool.
  ctx.fillStyle = '#3b4340';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6fe3ee';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.25 + Math.sin(time * 3) * 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.36, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = PALETTE.floraInk;
  ctx.font = `700 ${Math.round(s * 0.13)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('FILTER', cx, y + s - 4);
}
