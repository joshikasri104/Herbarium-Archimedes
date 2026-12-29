import { drawArchimedesScrews } from './archimedesRenderer.ts';
import { drawBotanicalChannels } from './channelRenderer.ts';
import { drawInteractionFeedback } from './interactionRenderer.ts';
import {
  drawConservatoryBackground,
  drawConservatoryStructures,
  drawForegroundGlassFrame,
} from './conservatoryBg.ts';
import {
  drawArchimedesBasinProps,
  drawCistern,
  drawClocheDomesOverlay,
  drawPlayer,
  drawPress,
  drawValve,
  drawWaterParcel,
} from './entityRenderer.ts';
import { drawSporeSystem } from './sporeRenderer.ts';
import { drawTile } from './tileRenderer.ts';
import { drawLevel1TutorialGuide } from './tutorialRenderer.ts';
import { computeViewport, type RenderViewport } from './viewport.ts';
import type { SimulationState } from '../sim/types.ts';

/**
 * Full-frame single-screen conservatory Canvas 2D renderer with crisp DPR scaling,
 * responsive viewport sizing, greenhouse structures, upper cisterns, water channels,
 * mechanical platforms, layered 2.5D tile sorting, and screen-shake polish.
 */
export function renderSimulation(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  cssWidth: number,
  cssHeight: number,
  time: number,
  cachedVp?: RenderViewport,
): void {
  ctx.save();

  // Reuse precomputed responsive viewport when available (recomputed only on resize/chamber change).
  const vp = cachedVp ?? computeViewport(cssWidth, cssHeight, sim.chamber.cols, sim.chamber.rows);
  const { tileSize } = vp;

  // Transparent glass dome backdrop, botanical foliage, caustics, and pollen motes.
  drawConservatoryBackground(ctx, vp, time, sim.bloomProgress);

  // Subtle camera shake on crumbling collapse / fall.
  if (sim.screenShake > 0) {
    const mag = sim.screenShake * 7;
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  // Mechanical brass trusses, water channel aqueducts, and upper cistern tanks/pipes.
  drawConservatoryStructures(ctx, sim, vp, time);

  // Draw tiles row-by-row for clean 2.5D bevel overlap.
  for (let r = 0; r < sim.chamber.rows; r++) {
    for (let c = 0; c < sim.chamber.cols; c++) {
      drawTile(ctx, sim.tiles[r][c], vp, time, sim.basins, sim.archOpen);
    }
  }

  // Draw crumbling limestone shard debris & dust particles falling beneath broken tiles.
  if (sim.tileDebris.length > 0) {
    ctx.save();
    for (const d of sim.tileDebris) {
      const alpha = Math.max(0, 1 - d.life / d.maxLife);
      const dx = vp.offsetX + d.x * tileSize;
      const dy = vp.offsetY + d.y * tileSize;
      const sz = d.size * tileSize;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(dx, dy);
      ctx.rotate(d.rotation);
      ctx.fillStyle = d.color;
      ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz * 0.85);
      ctx.restore();
    }
    ctx.restore();
  }

  // Draw Archimedes floating pressed-flora rafts & gauges.
  for (const basin of sim.basins) {
    drawArchimedesBasinProps(ctx, basin, vp, time);
  }

  // Draw designated botanical aqueduct channel troughs beneath lifted parcels.
  if (sim.channels.length > 0) {
    drawBotanicalChannels(ctx, sim, vp, time);
  }

  // Draw rotating pressed-flora Archimedes water-lifting screw mechanisms & conduits.
  if (sim.screws.length > 0) {
    drawArchimedesScrews(ctx, sim, vp, time);
  }

  // Draw interactive conservatory props.
  for (const cistern of sim.cisterns) {
    drawCistern(ctx, cistern, vp, time);
  }
  for (const valve of sim.valves) {
    drawValve(ctx, valve, vp, time);
  }
  for (const press of sim.presses) {
    drawPressWithElevation(ctx, press, sim, vp, time);
  }

  // Draw resting ground parcels.
  for (const parcel of sim.parcels) {
    if (parcel.state === 'ground') {
      drawWaterParcel(ctx, parcel, vp);
    }
  }

  // Draw courier character.
  drawPlayer(ctx, sim.player, vp, time);

  // Draw subtle Chamber I tutorial beacons & archival placard (purely visual).
  drawLevel1TutorialGuide(ctx, sim, vp, time);

  // Draw interaction reticles, floating `[E / Click]` prompts, and feedback bursts.
  drawInteractionFeedback(ctx, sim, vp, time);

  // Draw carried, airborne, flowing, and held water container parcels above channels & explorer.
  for (const parcel of sim.parcels) {
    if (
      parcel.state === 'carried' ||
      parcel.state === 'airborne' ||
      parcel.state === 'flowing' ||
      parcel.state === 'held'
    ) {
      drawWaterParcel(ctx, parcel, vp);
    }
  }

  // Glass cloche shelter domes over player for true enclosure depth.
  drawClocheDomesOverlay(ctx, sim, vp);

  // Airborne spore-drift system & wind ribbons.
  drawSporeSystem(ctx, sim, vp, time, cssWidth, cssHeight);

  // Diegetic chalk/brass floor signposts teaching mechanics organically.
  if (sim.chamber.hints) {
    ctx.save();
    for (const h of sim.chamber.hints) {
      const hx = vp.offsetX + (h.col + 0.5) * tileSize;
      const hy = vp.offsetY + (h.row + 0.14) * tileSize;
      ctx.font = `600 ${Math.max(10, Math.round(tileSize * 0.165))}px Georgia, serif`;
      const tw = ctx.measureText(h.text).width + 14;
      ctx.fillStyle = 'rgba(34, 48, 44, 0.72)';
      ctx.beginPath();
      ctx.roundRect(hx - tw * 0.5, hy - 11, tw, 20, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201, 162, 82, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f8efd8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.text, hx, hy - 0.5);
    }
    ctx.restore();
  }

  // Grand Dome Bloom golden petal burst when Chamber V completes!
  if (sim.gameComplete && sim.bloomProgress > 0) {
    ctx.save();
    const count = 28;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + time * 0.35;
      const dist = (0.08 + ((i * 37) % 100) / 100 * 0.45) * Math.min(cssWidth, cssHeight) * sim.bloomProgress;
      const px = cssWidth * 0.5 + Math.cos(angle) * dist;
      const py = cssHeight * 0.5 + Math.sin(angle) * dist * 0.72;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(247, 224, 134, 0.8)' : 'rgba(216, 125, 139, 0.78)';
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + time);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Subtle transparent greenhouse glass-corner reflection frame enclosing the atrium.
  drawForegroundGlassFrame(ctx, vp);

  ctx.restore();
}

function drawPressWithElevation(
  ctx: CanvasRenderingContext2D,
  press: Parameters<typeof drawPress>[1],
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const tile = sim.tiles[press.row]?.[press.col];
  const lift = tile?.elevation === 1 ? vp.tileSize * 0.28 : 0;
  ctx.save();
  ctx.translate(0, -lift);
  // Avoid double-lifting inside drawPress by delegating with neutral id handling.
  drawPress(ctx, { ...press, id: 'p1' }, vp, time);
  ctx.restore();
}
