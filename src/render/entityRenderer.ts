import { PALETTE } from './palette.ts';
import type { RenderViewport } from './tileRenderer.ts';
import type {
  ArchimedesBasinState,
  CisternState,
  PlayerState,
  PressState,
  SimulationState,
  ValveState,
  WaterParcel,
} from '../sim/types.ts';

/**
 * Draws the floating pressed-flora Archimedes raft bridge + sight-glass pressure gauge.
 */
export function drawArchimedesBasinProps(
  ctx: CanvasRenderingContext2D,
  basin: ArchimedesBasinState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const liftPx = basin.raftHeight * s * 0.28;

  // Draw the glowing intake funnel ring where players pour water parcels.
  const ix = vp.offsetX + (basin.intakeTile[0] + 0.5) * s;
  const iy = vp.offsetY + (basin.intakeTile[1] + 0.5) * s;
  ctx.save();
  ctx.strokeStyle = basin.aligned ? PALETTE.brassBright : PALETTE.waterLight;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(ix, iy, s * 0.36 + Math.sin(time * 3.2) * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Draw floating pressed-flora raft deck spanning raftTiles.
  const minCol = Math.min(...basin.raftTiles.map(([c]) => c));
  const maxCol = Math.max(...basin.raftTiles.map(([c]) => c));
  const minRow = Math.min(...basin.raftTiles.map(([, r]) => r));
  const maxRow = Math.max(...basin.raftTiles.map(([, r]) => r));

  const rx = vp.offsetX + minCol * s + 3;
  const ry = vp.offsetY + minRow * s + 4 - liftPx;
  const rw = (maxCol - minCol + 1) * s - 6;
  const rh = (maxRow - minRow + 1) * s - 8;

  // Contact shadow on water beneath buoyant raft.
  ctx.save();
  ctx.fillStyle = 'rgba(13, 49, 61, 0.42)';
  ctx.beginPath();
  ctx.roundRect(rx + 2, vp.offsetY + minRow * s + 10, rw - 4, rh - 4, 10);
  ctx.fill();

  // Mechanical brass vertical guide rails anchoring the rising raft inside the basin.
  const railBottom = vp.offsetY + (maxRow + 1) * s - 4;
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.62)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx + 12, ry + rh - 2);
  ctx.lineTo(rx + 12, railBottom);
  ctx.moveTo(rx + rw - 12, ry + rh - 2);
  ctx.lineTo(rx + rw - 12, railBottom);
  ctx.stroke();

  // Cork / pressed-flora underside thickness showing submergence!
  ctx.fillStyle = '#8b6a3b';
  ctx.beginPath();
  ctx.roundRect(rx, ry + rh - 6, rw, 12, 6);
  ctx.fill();

  // Brass mechanical corner rivets along floating platform frame.
  ctx.fillStyle = PALETTE.brassBright;
  const corners = [
    [rx + 9, ry + 9],
    [rx + rw - 9, ry + 9],
    [rx + 9, ry + rh - 9],
    [rx + rw - 9, ry + rh - 9],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parchment pressed-flora deck top.
  const deckGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  deckGrad.addColorStop(0, PALETTE.floraCream);
  deckGrad.addColorStop(1, '#e0cfa2');
  ctx.fillStyle = deckGrad;
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 10);
  ctx.fill();

  ctx.strokeStyle = basin.aligned ? PALETTE.brassBright : PALETTE.floraGold;
  ctx.lineWidth = basin.aligned ? 3.2 : 2.2;
  ctx.stroke();

  // Pressed botanical leaf vein artwork etched across raft surface.
  const midY = ry + rh * 0.5;
  ctx.strokeStyle = 'rgba(137, 159, 98, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 14, midY);
  ctx.lineTo(rx + rw - 14, midY);
  for (let i = 1; i <= 5; i++) {
    const lx = rx + (rw * i) / 6;
    ctx.moveTo(lx, midY);
    ctx.lineTo(lx - 10, midY - 12);
    ctx.moveTo(lx, midY);
    ctx.lineTo(lx - 10, midY + 12);
  }
  ctx.stroke();

  // Brass sight-glass water-level gauge above the basin.
  const minBasinRow = Math.min(...basin.basinTiles.map(([, r]) => r));
  const gx = vp.offsetX + ((minCol + maxCol + 1) * 0.5) * s - 46;
  const gy = vp.offsetY + minBasinRow * s - 10;
  drawSightGlassGauge(ctx, gx, gy, 92, 18, basin);
  ctx.restore();
}

function drawSightGlassGauge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  basin: ArchimedesBasinState,
): void {
  ctx.fillStyle = 'rgba(30, 44, 42, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();

  const fillFrac = Math.min(1, basin.waterHeight / Math.max(0.1, basin.requiredHeight));
  ctx.fillStyle = basin.aligned ? '#4fe8c6' : PALETTE.waterPure;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, Math.max(4, (w - 6) * fillFrac), h - 6, 6);
  ctx.fill();

  ctx.strokeStyle = basin.aligned ? PALETTE.brassBright : PALETTE.brass;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.stroke();

  ctx.fillStyle = '#fff9ea';
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    basin.aligned ? 'LIFTED ✓' : `h ${basin.waterHeight.toFixed(1)}/${basin.requiredHeight.toFixed(1)}`,
    x + w * 0.5,
    y + h * 0.5 + 0.5,
  );
}

export function drawCistern(
  ctx: CanvasRenderingContext2D,
  cistern: CisternState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const cx = vp.offsetX + (cistern.col + 0.5) * s;
  const cy = vp.offsetY + (cistern.row + 0.5) * s;

  ctx.save();
  // Stone pedestal ring.
  ctx.fillStyle = '#a89f8c';
  ctx.beginPath();
  ctx.arc(cx, cy + 3, s * 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.37, 0, Math.PI * 2);
  ctx.fill();

  // Inner shimmering spring water.
  ctx.fillStyle = cistern.ready ? PALETTE.waterPure : '#4d7e8a';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.28, 0, Math.PI * 2);
  ctx.fill();

  if (cistern.ready) {
    const r = s * (0.1 + ((time * 0.6) % 1) * 0.17);
    ctx.strokeStyle = 'rgba(220, 252, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Floating parcel bubble indicator scaled by volume.
    drawWaterOrb(ctx, cx, cy - 8 - Math.sin(time * 3.4) * 2.5, s * (0.12 + cistern.volume * 0.045), 1.0, cistern.volume);
  }

  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.37, 0, Math.PI * 2);
  ctx.stroke();

  if (cistern.label) {
    ctx.fillStyle = PALETTE.floraInk;
    ctx.font = `700 ${Math.max(10, Math.round(s * 0.13))}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(cistern.label, cx, cy + s * 0.44);
  }
  ctx.restore();
}

export function drawPress(
  ctx: CanvasRenderingContext2D,
  press: PressState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const x = vp.offsetX + press.col * s;
  const y = vp.offsetY + press.row * s;
  const lift = vp.tileSize * 0.28 * (press.col >= 10 && press.row === 3 && press.id !== 'p1' ? 1 : 0);
  // Auto-align elevation when on elevated terrace.
  const cx = x + s * 0.5;
  const cy = y + s * 0.5 - lift;

  ctx.save();
  // Rejection shake pulse when contaminated parcel is rejected.
  const rx = press.rejectedTimer > 0 ? Math.sin(time * 40) * 4 : 0;

  // Mahogany & brass Herbarium Press frame.
  ctx.fillStyle = press.complete ? '#4e6f4a' : '#6c4d35';
  ctx.beginPath();
  ctx.roundRect(cx - s * 0.38 + rx, cy - s * 0.38, s * 0.76, s * 0.76, 8);
  ctx.fill();

  ctx.strokeStyle = press.complete ? PALETTE.brassBright : press.rejectedTimer > 0 ? '#e04f3a' : PALETTE.brass;
  ctx.lineWidth = press.complete ? 3 : 2.2;
  ctx.stroke();

  // Parchment specimen sheet inside.
  ctx.fillStyle = press.complete ? '#fff9e6' : PALETTE.floraCream;
  ctx.beginPath();
  ctx.roundRect(cx - s * 0.27 + rx, cy - s * 0.27, s * 0.54, s * 0.54, 4);
  ctx.fill();

  // Pressed botanical fern/flower blooms vibrant green+gold when complete!
  ctx.save();
  ctx.translate(cx + rx, cy);
  const scale = press.complete ? 1.0 + Math.sin(time * 3) * 0.06 : 0.72 + (press.deliveredVolume / press.requiredVolume) * 0.28;
  ctx.scale(scale, scale);
  ctx.fillStyle = press.complete ? '#4c9a63' : '#9c9278';
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.11, s * 0.055, s * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = press.complete ? PALETTE.brassBright : PALETTE.floraGold;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Progress pill above press.
  const progText = press.complete ? 'BLOOMED ✓' : `${press.deliveredVolume}/${press.requiredVolume}`;
  ctx.fillStyle = press.complete ? 'rgba(46, 81, 68, 0.9)' : 'rgba(47, 41, 32, 0.85)';
  ctx.beginPath();
  ctx.roundRect(cx - 28, cy - s * 0.56, 56, 17, 8);
  ctx.fill();
  ctx.fillStyle = '#fff9eb';
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(progText, cx, cy - s * 0.56 + 9);

  if (press.minPurity > 0 && !press.complete) {
    ctx.fillStyle = '#1f5e6e';
    ctx.font = '700 9px Georgia, serif';
    ctx.fillText('PURE ≥70%', cx, cy + s * 0.44);
  }
  ctx.restore();
}

export function drawValve(
  ctx: CanvasRenderingContext2D,
  valve: ValveState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const cx = vp.offsetX + (valve.col + 0.5) * s;
  const cy = vp.offsetY + (valve.row + 0.5) * s;

  ctx.save();
  // Active cleansing mist rectangle overlay across the flushed spore lane!
  if (valve.activeTicks > 0) {
    const r = valve.clearRect;
    const fx = vp.offsetX + r.minCol * s;
    const fy = vp.offsetY + r.minRow * s;
    const fw = (r.maxCol - r.minCol + 1) * s;
    const fh = (r.maxRow - r.minRow + 1) * s;
    ctx.fillStyle = 'rgba(124, 226, 239, 0.14)';
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = 'rgba(124, 226, 239, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(fx, fy, fw, fh);
  }

  // Brass valve wheel.
  ctx.translate(cx, cy);
  ctx.rotate(valve.activeTicks > 0 ? time * 5 : 0);
  ctx.strokeStyle = valve.cooldownTicks > 0 && valve.activeTicks === 0 ? '#7b7468' : PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.28, 0);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = PALETTE.floraInk;
  ctx.font = `700 ${Math.max(10, Math.round(s * 0.12))}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(valve.activeTicks > 0 ? 'FLUSHING' : 'VALVE', cx, cy + s * 0.44);
}

export function drawWaterParcel(
  ctx: CanvasRenderingContext2D,
  parcel: WaterParcel,
  vp: RenderViewport,
): void {
  if (parcel.state === 'delivered' || parcel.state === 'lost') return;
  const s = vp.tileSize;
  const px = vp.offsetX + parcel.x * s;
  const py = vp.offsetY + parcel.y * s;

  // Ground shadow scaled by toss height.
  ctx.save();
  ctx.fillStyle = 'rgba(30, 48, 52, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px, py + 6, s * (0.14 + parcel.volume * 0.04) * (1 - parcel.z * 0.25), s * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  const orbRadius = s * (0.13 + parcel.volume * 0.042);
  drawWaterOrb(ctx, px, py - parcel.z * s * 0.52, orbRadius, parcel.purity, parcel.volume, parcel.sloshPhase);
  ctx.restore();
}

function drawWaterOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  purity: number,
  volume: number,
  sloshPhase = 0,
): void {
  const color =
    purity >= 0.7 ? PALETTE.waterPure : purity >= 0.4 ? PALETTE.waterCloudy : PALETTE.waterToxic;

  // Crafted Victorian botanical glass water ampoule / flask container.
  ctx.save();
  // Brass neck collar at top of flask.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(x - r * 0.34, y - r * 1.16, r * 0.68, r * 0.38, 2);
  ctx.fill();
  ctx.stroke();

  // Glass bulb filled with sloshing aqua water matching live purity.
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.12, x, y, r);
  grad.addColorStop(0, '#f2ffff');
  grad.addColorStop(0.46, color);
  grad.addColorStop(1, purity >= 0.7 ? PALETTE.waterDeep : '#512a6c');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle internal sloshing meniscus glint reacting to flask phase.
  if (r >= 6) {
    ctx.strokeStyle = 'rgba(235, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    const waveTilt = Math.sin(sloshPhase) * r * 0.22;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.62, y - r * 0.12 + waveTilt);
    ctx.quadraticCurveTo(x, y + r * 0.14 - waveTilt * 0.5, x + r * 0.62, y - r * 0.12 - waveTilt);
    ctx.stroke();
  }

  // Crisp translucent glass rim + curved specular glint.
  ctx.strokeStyle = 'rgba(232, 252, 255, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, Math.PI * 1.12, Math.PI * 1.52);
  ctx.stroke();

  // Volume pip for heavy flasks (Vol 2+).
  if (volume >= 2) {
    ctx.fillStyle = '#fff9ea';
    ctx.font = `700 ${Math.max(10, Math.round(r * 0.95))}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(volume), x, y + 1);
  }
  ctx.restore();
}

/**
 * Draws the animated botanical explorer character:
 * stepping boots, flowing sage leaf-cloak, satchel, explorer leaf-cap with golden plume,
 * blinking eyes, jump height/shadow scaling, squash-and-stretch, dust puffs, and interact ring.
 */
export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const px = vp.offsetX + player.x * s;
  const py = vp.offsetY + player.y * s;
  const elevLift = player.elevation * s * 0.28;
  const jumpLift = player.z * s * 0.56;
  const speedNorm = Math.min(1, Math.hypot(player.vx, player.vy) / 4.2);

  ctx.save();

  let scale = 1;
  let fallOffset = 0;
  if (player.fallingTicks > 0) {
    const f = 1 - player.fallingTicks / 28;
    scale = Math.max(0.2, 1 - f * 0.8);
    fallOffset = f * f * s * 0.9;
    // Crisp recovery countdown arc around the explorer while returning to safe checkpoint.
    ctx.strokeStyle = 'rgba(242, 216, 141, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(px, py - elevLift, s * 0.34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f);
    ctx.stroke();
  }

  // Soft landing / takeoff dust puffs anchored on ground plane.
  if (player.landDust > 0.04) {
    const dustSpread = (1 - player.landDust) * s * 0.34;
    ctx.fillStyle = `rgba(235, 224, 198, ${player.landDust * 0.58})`;
    for (let d = -1; d <= 1; d += 2) {
      ctx.beginPath();
      ctx.arc(px + d * (s * 0.14 + dustSpread), py - elevLift + s * 0.15, s * 0.08 * player.landDust + 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ground contact shadow shrinks gently while jumping.
  const shadowScale = Math.max(0.45, 1 - player.z * 0.48) * scale;
  ctx.fillStyle = `rgba(40, 35, 28, ${0.3 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(px, py - elevLift + s * 0.16, s * 0.25 * shadowScale, s * 0.11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden brass interaction pulse ring when pressing E / Enter.
  if (player.interactAnimTicks > 0) {
    const p = 1 - player.interactAnimTicks / 16;
    ctx.strokeStyle = `rgba(242, 216, 141, ${(1 - p) * 0.9})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(px, py - elevLift - jumpLift, s * (0.28 + p * 0.48), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Diegetic contamination arc around player ground plane when above 2%.
  if (player.contamination > 2) {
    const frac = player.contamination / 100;
    ctx.strokeStyle = player.wiltTicks > 0 ? '#cf3827' : PALETTE.sporeRim;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(px, py - elevLift, s * 0.34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();
  }

  ctx.translate(px, py - elevLift - jumpLift + fallOffset);

  // Brief golden respawn halo.
  if (player.respawnFlash > 0) {
    ctx.strokeStyle = `rgba(236, 208, 132, ${player.respawnFlash})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.38, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Velocity lean + squash-and-stretch.
  const lean = Math.max(-0.18, Math.min(0.18, player.vx * 0.036));
  const bob = player.isGrounded ? Math.sin(player.bobPhase) * (1.2 + speedNorm * 2.1) : 0;
  ctx.translate(0, bob - 4);
  ctx.rotate(lean);
  ctx.scale(scale * player.squashX, scale * player.squashY);

  // Animated stepping explorer boots!
  const stride = player.isGrounded ? Math.sin(player.walkPhase) * speedNorm * s * 0.095 : s * 0.05;
  const liftL = player.isGrounded ? Math.max(0, Math.cos(player.walkPhase)) * speedNorm * 3.5 : 3;
  const liftR = player.isGrounded ? Math.max(0, -Math.cos(player.walkPhase)) * speedNorm * 3.5 : 1;
  ctx.fillStyle = '#5a432c';
  ctx.strokeStyle = PALETTE.floraInk;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-s * 0.1 + stride, s * 0.18 - liftL, s * 0.075, s * 0.052, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.1 - stride, s * 0.18 - liftR, s * 0.075, s * 0.052, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flowing pressed-leaf adventurer cloak behind torso.
  const capeSway = -player.facingSign * s * 0.11 + Math.sin(player.bobPhase * 0.9) * 2.5;
  ctx.fillStyle = PALETTE.floraLeaf;
  ctx.strokeStyle = PALETTE.floraInk;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, -s * 0.04);
  ctx.quadraticCurveTo(capeSway * 1.4, s * 0.08, capeSway, s * 0.18);
  ctx.lineTo(s * 0.14, s * 0.12);
  ctx.lineTo(s * 0.14, -s * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Explorer parchment coat / body.
  const bodyColor = player.wiltTicks > 0 ? '#d8c3a5' : PALETTE.floraCream;
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = PALETTE.floraInk;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-s * 0.17, -s * 0.06, s * 0.34, s * 0.23, s * 0.09);
  ctx.fill();
  ctx.stroke();

  // Leather botanical satchel strap across chest.
  ctx.strokeStyle = '#7b542b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-s * 0.11 * player.facingSign, -s * 0.05);
  ctx.lineTo(s * 0.12 * player.facingSign, s * 0.14);
  ctx.stroke();

  // Explorer head.
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = PALETTE.floraInk;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -s * 0.12, s * 0.165, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Botanical explorer leaf-brim cap + swaying golden fern plume.
  ctx.fillStyle = '#4e7758';
  ctx.strokeStyle = PALETTE.floraInk;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.23, s * 0.21, s * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -s * 0.23, s * 0.14, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Golden botanical feather plume.
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-player.facingSign * s * 0.08, -s * 0.31);
  ctx.quadraticCurveTo(
    -player.facingSign * s * 0.2,
    -s * 0.42 + Math.sin(time * 6) * 2,
    -player.facingSign * s * 0.24,
    -s * 0.33,
  );
  ctx.stroke();

  // Expressive eyes tracking facing direction with occasional gentle blink.
  const isBlinking = (time % 4.2) > 4.08;
  const eyeOffX = player.facingX * 3.2;
  const eyeOffY = player.facingY * 1.6;
  ctx.fillStyle = PALETTE.floraInk;
  if (isBlinking) {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = PALETTE.floraInk;
    ctx.beginPath();
    ctx.moveTo(-6 + eyeOffX, -s * 0.11 + eyeOffY);
    ctx.lineTo(-2.5 + eyeOffX, -s * 0.11 + eyeOffY);
    ctx.moveTo(2.5 + eyeOffX, -s * 0.11 + eyeOffY);
    ctx.lineTo(6 + eyeOffX, -s * 0.11 + eyeOffY);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-4.2 + eyeOffX, -s * 0.11 + eyeOffY, 2.0, 0, Math.PI * 2);
    ctx.arc(4.2 + eyeOffX, -s * 0.11 + eyeOffY, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft translucent shield halo when inside a Glass Cloche shelter.
  if (player.inCloche) {
    ctx.strokeStyle = `rgba(139, 224, 223, ${0.65 + Math.sin(time * 4) * 0.2})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -s * 0.04, s * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws the subtle glass cloche dome arch OVER the player for depth!
 */
export function drawClocheDomesOverlay(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
): void {
  const s = vp.tileSize;
  for (let r = 0; r < sim.chamber.rows; r++) {
    for (let c = 0; c < sim.chamber.cols; c++) {
      if (sim.tiles[r][c].kind !== 'cloche') continue;
      const cx = vp.offsetX + (c + 0.5) * s;
      const cy = vp.offsetY + (r + 0.5) * s;
      ctx.save();
      ctx.fillStyle = PALETTE.clocheFill;
      ctx.strokeStyle = 'rgba(139, 224, 223, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glass specular arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy - 2, s * 0.33, Math.PI * 1.15, Math.PI * 1.58);
      ctx.stroke();
      ctx.restore();
    }
  }
}
