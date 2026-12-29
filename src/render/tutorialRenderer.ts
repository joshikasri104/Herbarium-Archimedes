import { clampTossTarget } from '../sim/collision.ts';
import { CRUMBLE_DURATION_TICKS, PARCEL_TOSS_DISTANCE } from '../sim/constants.ts';
import { getCarriedParcel } from '../sim/parcels.ts';
import { PALETTE } from './palette.ts';
import type { RenderViewport } from './viewport.ts';
import type { SimulationState } from '../sim/types.ts';

/**
 * Purely visual tutorial storytelling overlay for Chamber I (Acclimation Gallery):
 * subtle etched brass guide chevrons dynamically highlighting the active tutorial step,
 * plus mounted botanical placard accents — zero gameplay impact.
 */
export function drawLevel1TutorialGuide(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  if (sim.chamberIndex === 1) {
    drawLevel2SplitLaneOverlay(ctx, sim, vp, time);
    return;
  }
  if (sim.chamberIndex === 2) {
    drawLevel3BasinOverlay(ctx, sim, vp, time);
    return;
  }
  if (sim.chamberIndex === 3) {
    drawLevel4SporesOverlay(ctx, sim, vp, time);
    return;
  }
  if (sim.chamberIndex === 4) {
    drawLevel5GrandDomeOverlay(ctx, sim, vp, time);
    return;
  }
  if (sim.chamberIndex !== 0) return;

  const s = vp.tileSize;
  const carried = getCarriedParcel(sim);
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);

  // Subtle dashed guide path along the upper gallery corridor.
  ctx.save();
  ctx.strokeStyle = sim.archOpen
    ? `rgba(242, 216, 141, ${0.42 + pulse * 0.35})`
    : `rgba(85, 214, 235, ${0.28 + pulse * 0.22})`;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([8, 10]);
  ctx.lineDashOffset = -time * 28;
  ctx.beginPath();
  ctx.moveTo(vp.offsetX + 3.5 * s, vp.offsetY + 2.5 * s);
  ctx.lineTo(vp.offsetX + 10.5 * s, vp.offsetY + 2.5 * s);
  if (sim.archOpen) {
    ctx.lineTo(vp.offsetX + 11.5 * s, vp.offsetY + 4.5 * s);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Contextual soft beacon ring guiding new players step by step.
  let beaconCol: number | null = null;
  let beaconRow: number | null = null;
  let beaconColor = 'rgba(85, 214, 235, 0.72)';

  if (sim.archOpen) {
    beaconCol = sim.chamber.exit[0];
    beaconRow = sim.chamber.exit[1];
    beaconColor = 'rgba(242, 216, 141, 0.85)';
  } else if (carried) {
    beaconCol = sim.presses[0]?.col ?? null;
    beaconRow = sim.presses[0]?.row ?? null;
    beaconColor = 'rgba(111, 227, 200, 0.82)';
  } else if (sim.cisterns[0]?.ready) {
    beaconCol = sim.cisterns[0].col;
    beaconRow = sim.cisterns[0].row;
    beaconColor = 'rgba(85, 214, 235, 0.82)';
  }

  if (beaconCol !== null && beaconRow !== null) {
    const bx = vp.offsetX + (beaconCol + 0.5) * s;
    const by = vp.offsetY + (beaconRow + 0.5) * s;
    const r = s * (0.44 + pulse * 0.14);
    ctx.strokeStyle = beaconColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Mid-progress shimmer encouraging final delivery when Press is half hydrated (1/2).
  const p1 = sim.presses[0];
  if (p1 && !p1.complete && p1.deliveredVolume > 0) {
    const px = vp.offsetX + (p1.col + 0.5) * s;
    const py = vp.offsetY + (p1.row - 0.15) * s;
    const text = `${p1.deliveredVolume}/${p1.requiredVolume} HYDRATED — ONE MORE`;
    ctx.font = '700 9.5px Georgia, serif';
    const tw = ctx.measureText(text).width + 14;
    ctx.fillStyle = 'rgba(28, 74, 68, 0.9)';
    ctx.beginPath();
    ctx.roundRect(px - tw * 0.5, py - 9, tw, 17, 8);
    ctx.fill();
    ctx.strokeStyle = '#6fe3c8';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = '#d7fff4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, px, py);
  }

  // Celebratory golden halo & clear entry callout once the Brass Exit Arch unseals.
  if (sim.archOpen) {
    const ex = vp.offsetX + (sim.chamber.exit[0] + 0.5) * s;
    const ey = vp.offsetY + (sim.chamber.exit[1] + 0.5) * s;
    const halo = ctx.createRadialGradient(ex, ey, 4, ex, ey, s * 1.15);
    halo.addColorStop(0, `rgba(255, 238, 165, ${0.32 + pulse * 0.16})`);
    halo.addColorStop(1, 'rgba(255, 238, 165, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, s * 1.15, 0, Math.PI * 2);
    ctx.fill();

    if (!sim.chamberComplete) {
      const label = '✦ ARCH UNSEALED — ENTER';
      ctx.font = '700 10px Georgia, serif';
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(42, 34, 18, 0.92)';
      ctx.beginPath();
      ctx.roundRect(ex - tw * 0.5, ey - s * 0.85, tw, 18, 9);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, ex, ey - s * 0.85 + 9.5);
    }
  }

  // Gentle botanical petal celebration behind the Chamber I completion card.
  if (sim.chamberComplete) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + time * 0.45;
      const dist = (0.1 + ((i * 29) % 100) / 100 * 0.34) * Math.min(vp.boardW, vp.boardH);
      const lx = vp.offsetX + vp.boardW * 0.5 + Math.cos(ang) * dist;
      const ly = vp.offsetY + vp.boardH * 0.5 + Math.sin(ang) * dist * 0.72;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang + time);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(242, 216, 141, 0.78)' : 'rgba(137, 159, 98, 0.74)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Archival specimen brass nameplate on top conservatory gallery cornice.
  const plaqueW = Math.min(240, vp.boardW * 0.42);
  const plaqueX = vp.offsetX + vp.boardW * 0.5 - plaqueW * 0.5;
  const plaqueY = vp.offsetY + s * 0.62;
  ctx.fillStyle = 'rgba(29, 44, 41, 0.86)';
  ctx.beginPath();
  ctx.roundRect(plaqueX, plaqueY, plaqueW, 20, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPECIMEN · FERN FROND NO. 4', vp.offsetX + vp.boardW * 0.5, plaqueY + 10.5);

  ctx.restore();
}

/**
 * Purely visual split-lane & dual-target presentation for Chamber II (Crumbling Causeway):
 * highlights North/South 2.0s bridge integrity pips, chasm framing cables,
 * and dual targets (Specimen Press -> Brass Exit Arch) with zero gameplay impact.
 */
function drawLevel2SplitLaneOverlay(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.0);

  ctx.save();

  // Archival nameplate along top cornice identifying Chamber II dual-lane exhibit.
  const plaqueW = Math.min(280, vp.boardW * 0.48);
  const plaqueX = vp.offsetX + vp.boardW * 0.5 - plaqueW * 0.5;
  const plaqueY = vp.offsetY + s * 0.62;
  ctx.fillStyle = 'rgba(29, 44, 41, 0.86)';
  ctx.beginPath();
  ctx.roundRect(plaqueX, plaqueY, plaqueW, 20, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPECIMEN · SILVER GINKGO · SPLIT CAUSEWAY', vp.offsetX + vp.boardW * 0.5, plaqueY + 10.5);

  // Subtle brass suspension guide cables spanning the central abyss between lanes.
  const cableLeft = vp.offsetX + 4.9 * s;
  const cableRight = vp.offsetX + 8.1 * s;
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(cableLeft, vp.offsetY + 3.05 * s);
  ctx.lineTo(cableRight, vp.offsetY + 3.05 * s);
  ctx.moveTo(cableLeft, vp.offsetY + 5.95 * s);
  ctx.lineTo(cableRight, vp.offsetY + 5.95 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  // Live bridge integrity 3-pip status gauges for North (row 3) and South (row 5) lanes.
  const lanes = [
    { row: 3, y: vp.offsetY + 3.02 * s, name: 'NORTH' },
    { row: 5, y: vp.offsetY + 6.02 * s, name: 'SOUTH' },
  ];
  let anyCritical = false;
  const laneCollapsed = [false, false];

  for (let li = 0; li < lanes.length; li++) {
    const lane = lanes[li];
    const gx = vp.offsetX + 6.5 * s;
    let soonestTicks: number | null = null;

    for (let i = 0; i < 3; i++) {
      const tile = sim.tiles[lane.row]?.[5 + i];
      const intact = tile?.crumbleState === 'intact';
      const warning =
        tile?.crumbleState === 'cracking' ||
        tile?.crumbleState === 'fracturing' ||
        tile?.crumbleState === 'critical';
      if (tile?.crumbleState === 'critical') anyCritical = true;
      if (tile && !intact && !warning) laneCollapsed[li] = true;
      if (warning && tile) {
        const remTicks = CRUMBLE_DURATION_TICKS - tile.crumbleTicks;
        if (soonestTicks === null || remTicks < soonestTicks) soonestTicks = remTicks;
      }

      ctx.fillStyle = intact
        ? 'rgba(111, 227, 200, 0.85)'
        : warning
          ? tile?.crumbleState === 'critical'
            ? '#cf3827'
            : '#e07124'
          : 'rgba(120, 112, 100, 0.45)';
      ctx.beginPath();
      ctx.arc(gx + (i - 1) * 11, lane.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating lane warning timer badge while any bridge tile is actively crumbling.
    if (soonestTicks !== null) {
      const remSec = Math.max(0, soonestTicks / 60);
      const isCrit = remSec <= 0.65;
      const warnText = isCrit
        ? `⚠ ${lane.name} CRITICAL · ${remSec.toFixed(1)}s`
        : `⚠ ${lane.name} · ${remSec.toFixed(1)}s`;
      ctx.font = '700 9.5px Georgia, serif';
      const tw = ctx.measureText(warnText).width + 14;
      const badgeY = lane.row === 3 ? vp.offsetY + 2.66 * s : vp.offsetY + 6.32 * s;
      ctx.fillStyle = isCrit ? 'rgba(92, 24, 18, 0.92)' : 'rgba(66, 42, 16, 0.9)';
      ctx.beginPath();
      ctx.roundRect(gx - tw * 0.5, badgeY - 9, tw, 18, 9);
      ctx.fill();
      ctx.strokeStyle = isCrit ? '#ff7c68' : '#f2c15c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fff3e0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(warnText, gx, badgeY + 0.5);
    }
  }

  // Reassuring alternate-lane cue when one bridge is broken while the other is intact.
  if (laneCollapsed[0] !== laneCollapsed[1]) {
    const safeIdx = laneCollapsed[0] ? 1 : 0;
    const safeY = vp.offsetY + (lanes[safeIdx].row + 0.5) * s;
    const safeLabel = `${lanes[safeIdx].name} OPEN →`;
    ctx.font = '700 9px Georgia, serif';
    const tw = ctx.measureText(safeLabel).width + 12;
    ctx.fillStyle = 'rgba(24, 66, 58, 0.85)';
    ctx.beginPath();
    ctx.roundRect(vp.offsetX + 6.5 * s - tw * 0.5, safeY - 22, tw, 16, 8);
    ctx.fill();
    ctx.strokeStyle = '#6fe3c8';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#c8fff0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(safeLabel, vp.offsetX + 6.5 * s, safeY - 13.5);
  }

  // Dotted parabolic toss-arc preview while carrying a water parcel across the chasm.
  const carried = getCarriedParcel(sim);
  if (carried && sim.player.fallingTicks === 0) {
    const dLen = Math.hypot(sim.player.facingX, sim.player.facingY) || 1;
    const target = clampTossTarget(
      sim,
      sim.player.x,
      sim.player.y,
      sim.player.x + (sim.player.facingX / dLen) * PARCEL_TOSS_DISTANCE,
      sim.player.y + (sim.player.facingY / dLen) * PARCEL_TOSS_DISTANCE,
    );
    ctx.strokeStyle = 'rgba(124, 226, 239, 0.62)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    for (let step = 0; step <= 10; step++) {
      const t = step / 10;
      const ax = vp.offsetX + (sim.player.x + (target.x - sim.player.x) * t) * s;
      const ay =
        vp.offsetY +
        (sim.player.y + (target.y - sim.player.y) * t) * s -
        Math.sin(t * Math.PI) * s * 0.55;
      if (step === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    // Landing reticle dot.
    ctx.fillStyle = 'rgba(124, 226, 239, 0.78)';
    ctx.beginPath();
    ctx.arc(vp.offsetX + target.x * s, vp.offsetY + target.y * s, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Check flanking unstable spur tiles (4,4) and (8,4) for critical urgency vignette too.
  if (
    sim.tiles[4]?.[4]?.crumbleState === 'critical' ||
    sim.tiles[4]?.[8]?.crumbleState === 'critical'
  ) {
    anyCritical = true;
  }

  // Soft burnt-orange edge urgency vignette during any critical (<0.65s) tile state.
  if (anyCritical) {
    const urg = 0.08 + pulse * 0.1;
    const vig = ctx.createRadialGradient(
      vp.cssWidth * 0.5,
      vp.cssHeight * 0.5,
      Math.min(vp.cssWidth, vp.cssHeight) * 0.34,
      vp.cssWidth * 0.5,
      vp.cssHeight * 0.5,
      Math.max(vp.cssWidth, vp.cssHeight) * 0.72,
    );
    vig.addColorStop(0, 'rgba(207, 56, 39, 0)');
    vig.addColorStop(1, `rgba(207, 56, 39, ${urg})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, vp.cssWidth, vp.cssHeight);
  }

  // Dual-target highlight rings: Target A (Press) & Target B (Exit Arch).
  const press = sim.presses[0];
  if (press && !press.complete) {
    const px = vp.offsetX + (press.col + 0.5) * s;
    const py = vp.offsetY + (press.row + 0.5) * s;
    ctx.strokeStyle = `rgba(85, 214, 235, ${0.42 + pulse * 0.3})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px, py, s * (0.46 + pulse * 0.08), 0, Math.PI * 2);
    ctx.stroke();
  }

  const ex = vp.offsetX + (sim.chamber.exit[0] + 0.5) * s;
  const ey = vp.offsetY + (sim.chamber.exit[1] + 0.5) * s;
  ctx.strokeStyle = sim.archOpen
    ? `rgba(242, 216, 141, ${0.65 + pulse * 0.3})`
    : 'rgba(201, 162, 82, 0.28)';
  ctx.lineWidth = sim.archOpen ? 2.6 : 1.6;
  ctx.beginPath();
  ctx.arc(ex, ey, s * (sim.archOpen ? 0.48 + pulse * 0.1 : 0.42), 0, Math.PI * 2);
  ctx.stroke();

  if (sim.archOpen && !sim.chamberComplete) {
    const label = '✦ TARGET B · EXIT';
    ctx.font = '700 9.5px Georgia, serif';
    const tw = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(42, 34, 18, 0.92)';
    ctx.beginPath();
    ctx.roundRect(ex - tw * 0.5, ey + s * 0.52, tw, 17, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, ex, ey + s * 0.52 + 8.5);
  }

  ctx.restore();
}

/**
 * Purely visual Archimedes Basin showcase overlay for Chamber III:
 * highlights the 3-step causal progression (Align Helix -> Raise Raft -> Upper Press -> Exit),
 * brass terrace dock lock indicators, and live raft-height badge.
 */
function drawLevel3BasinOverlay(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);
  const screw = sim.screws[0];
  const basin = sim.basins[0];
  const press = sim.presses[0];

  ctx.save();

  // Archival nameplate along top conservatory cornice.
  const plaqueW = Math.min(286, vp.boardW * 0.5);
  const plaqueX = vp.offsetX + vp.boardW * 0.5 - plaqueW * 0.5;
  const plaqueY = vp.offsetY + s * 0.62;
  ctx.fillStyle = 'rgba(29, 44, 41, 0.86)';
  ctx.beginPath();
  ctx.roundRect(plaqueX, plaqueY, plaqueW, 20, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPECIMEN · LOTUS LAMINA · ARCHIMEDES BASIN', vp.offsetX + vp.boardW * 0.5, plaqueY + 10.5);

  // Dynamic concise instruction banner adapting to exact Chamber III step.
  const stepText = sim.archOpen
    ? 'Step 4 — Brass Arch unsealed! Step onto NEXT to finish.'
    : screw && !screw.aligned
      ? 'Step 1 — Rotate the Archimedes Helix (E / Click) to lift water.'
      : basin && !basin.aligned
        ? 'Step 2 — Watch the Helix raise the raft (or pour water to speed up).'
        : 'Step 3 — Cross the floating raft & hydrate Lotus Lamina.';
  ctx.font = '600 10px Georgia, serif';
  const stw = ctx.measureText(stepText).width + 18;
  ctx.fillStyle = 'rgba(24, 42, 39, 0.82)';
  ctx.beginPath();
  ctx.roundRect(vp.offsetX + vp.boardW * 0.5 - stw * 0.5, plaqueY + 24, stw, 18, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(124, 226, 239, 0.42)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#e7f8f5';
  ctx.fillText(stepText, vp.offsetX + vp.boardW * 0.5, plaqueY + 33.5);

  // Ambient floating pressed-lotus blossoms gently bobbing inside basin corners.
  const lotusSpots = [
    { x: vp.offsetX + 5.45 * s, y: vp.offsetY + 2.55 * s, phase: 0.4 },
    { x: vp.offsetX + 7.45 * s, y: vp.offsetY + 6.35 * s, phase: 2.1 },
  ];
  for (const ls of lotusSpots) {
    const bob = Math.sin(time * 1.8 + ls.phase) * 2.5;
    const waterLift = (basin?.waterHeight ?? 0.3) * s * 0.1;
    ctx.save();
    ctx.translate(ls.x, ls.y + bob - waterLift);
    // Soft lily pad base.
    ctx.fillStyle = 'rgba(76, 122, 98, 0.78)';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.18, 0.25, Math.PI * 2 - 0.25);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    // Delicate pressed-lotus bloom petals.
    ctx.fillStyle = 'rgba(247, 212, 218, 0.9)';
    for (let p = 0; p < 5; p++) {
      ctx.save();
      ctx.rotate((p * Math.PI * 2) / 5 + time * 0.14);
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.065, s * 0.032, s * 0.068, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.032, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Animated water-lift caustic ripples & upper cistern discharge droplets when aligned.
  if (screw?.aligned) {
    const dischargeX = vp.offsetX + 3.5 * s;
    const dischargeY = vp.offsetY + 3.5 * s;
    for (let d = 0; d < 3; d++) {
      const f = (time * 1.8 + d / 3) % 1;
      const rr = s * (0.12 + f * 0.28);
      ctx.strokeStyle = `rgba(175, 248, 255, ${(1 - f) * 0.6})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dischargeX, dischargeY, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Brass elevation dock latch between floating raft (7,4) and elevated terrace (8,4).
  if (basin) {
    const latchX = vp.offsetX + 8.0 * s;
    const latchY = vp.offsetY + 4.5 * s - basin.raftHeight * s * 0.28;

    // Animated water-wake shimmer lines flanking the floating pressed-flora raft deck.
    const wakePhase = (time * 1.4) % 1;
    ctx.strokeStyle = `rgba(210, 252, 255, ${(1 - wakePhase) * 0.45})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(
      vp.offsetX + 5.0 * s - wakePhase * 8,
      vp.offsetY + 4.0 * s - wakePhase * 6,
      3.0 * s + wakePhase * 16,
      1.0 * s + wakePhase * 12,
      12,
    );
    ctx.stroke();

    // Glowing lock-aligned sparkle halo right at the brass latch when raft meets terrace.
    if (basin.aligned) {
      const lockGlow = ctx.createRadialGradient(latchX, latchY, 2, latchX, latchY, 24);
      lockGlow.addColorStop(0, `rgba(111, 227, 200, ${0.42 + pulse * 0.25})`);
      lockGlow.addColorStop(1, 'rgba(111, 227, 200, 0)');
      ctx.fillStyle = lockGlow;
      ctx.beginPath();
      ctx.arc(latchX, latchY, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = basin.aligned ? '#6fe3c8' : 'rgba(201, 162, 82, 0.65)';
    ctx.strokeStyle = PALETTE.floraInk;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(latchX - 5, latchY - 12, 10, 24, 3);
    ctx.fill();
    ctx.stroke();

    // Subtle bridge-height readout floating just below the raft bridge.
    if (!basin.aligned && screw?.aligned) {
      const label = `▲ RAFT RISING · h ${basin.waterHeight.toFixed(2)}/${basin.requiredHeight.toFixed(1)}`;
      ctx.font = '700 9.5px Georgia, serif';
      const tw = ctx.measureText(label).width + 14;
      const rx = vp.offsetX + 6.5 * s;
      const ry = vp.offsetY + 5.26 * s;
      ctx.fillStyle = 'rgba(22, 54, 60, 0.9)';
      ctx.beginPath();
      ctx.roundRect(rx - tw * 0.5, ry - 9, tw, 17, 8);
      ctx.fill();
      ctx.strokeStyle = '#7ce2ef';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = '#d7fbff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, rx, ry);
    }
  }

  // Dynamic causal step beacon guiding player cleanly through Chamber III.
  if (sim.archOpen) {
    const ex = vp.offsetX + (sim.chamber.exit[0] + 0.5) * s;
    const ey = vp.offsetY + (sim.chamber.exit[1] + 0.5) * s - s * 0.28;
    const halo = ctx.createRadialGradient(ex, ey, 4, ex, ey, s * 1.05);
    halo.addColorStop(0, `rgba(255, 238, 165, ${0.32 + pulse * 0.16})`);
    halo.addColorStop(1, 'rgba(255, 238, 165, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, s * 1.05, 0, Math.PI * 2);
    ctx.fill();

    if (!sim.chamberComplete) {
      const label = '✦ ARCH UNSEALED — ENTER';
      ctx.font = '700 9.5px Georgia, serif';
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(42, 34, 18, 0.92)';
      ctx.beginPath();
      ctx.roundRect(ex - tw * 0.5, ey - s * 0.85, tw, 18, 9);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, ex, ey - s * 0.85 + 9.5);
    }
  } else if (screw && !screw.aligned) {
    const sx = vp.offsetX + (screw.col + 0.5) * s;
    const sy = vp.offsetY + (screw.row + 0.5) * s;
    ctx.strokeStyle = `rgba(242, 216, 141, ${0.5 + pulse * 0.35})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(sx, sy, s * (0.48 + pulse * 0.1), 0, Math.PI * 2);
    ctx.stroke();
  } else if (basin?.aligned && press && !press.complete) {
    const px = vp.offsetX + (press.col + 0.5) * s;
    const py = vp.offsetY + (press.row + 0.5) * s - s * 0.28;
    ctx.strokeStyle = `rgba(111, 227, 200, ${0.5 + pulse * 0.3})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px, py, s * (0.48 + pulse * 0.08), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Purely visual showcase overlay for Chamber IV (Spore-Draft Crossing):
 * displays specimen nameplate, dynamic live instruction banner factoring in
 * Archimedes helix alignment, carried parcel purity, and spore waves.
 */
function drawLevel4SporesOverlay(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);
  const screw = sim.screws[0];
  const carried = getCarriedParcel(sim);
  const press = sim.presses[0];

  ctx.save();

  // Archival upper cornice nameplate.
  const plaqueW = Math.min(312, vp.boardW * 0.54);
  const plaqueX = vp.offsetX + vp.boardW * 0.5 - plaqueW * 0.5;
  const plaqueY = vp.offsetY + s * 0.62;
  ctx.fillStyle = 'rgba(29, 44, 41, 0.86)';
  ctx.beginPath();
  ctx.roundRect(plaqueX, plaqueY, plaqueW, 20, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 82, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPECIMEN · GLASS BELL ORCHID · SPORE-DRAFT CROSSING', vp.offsetX + vp.boardW * 0.5, plaqueY + 10.5);

  // Live contextual instruction banner.
  const stepText = sim.archOpen
    ? 'Arch Unsealed — step onto NEXT to enter the Grand Dome.'
    : carried && carried.purity < 0.7
      ? 'Water contaminated! Rinse at the center Filter Basin (7,4) first.'
      : screw && !screw.aligned
        ? 'Step 1 — Align Spore Helix (E / Click) to supply the Pure Cistern.'
        : sim.sporeWavePhase === 'warning' || sim.sporeWavePhase === 'active'
          ? 'Spore surge! Duck inside Glass Cloches between crossings.'
          : 'Step 2 — Deliver 3 pure water (≥70%) to Glass Bell Orchid.';
  ctx.font = '600 10px Georgia, serif';
  const stw = ctx.measureText(stepText).width + 18;
  ctx.fillStyle = carried && carried.purity < 0.7
    ? 'rgba(72, 34, 68, 0.9)'
    : 'rgba(24, 42, 39, 0.82)';
  ctx.beginPath();
  ctx.roundRect(vp.offsetX + vp.boardW * 0.5 - stw * 0.5, plaqueY + 24, stw, 18, 9);
  ctx.fill();
  ctx.strokeStyle = carried && carried.purity < 0.7 ? '#b9e348' : 'rgba(139, 224, 223, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#eefaf7';
  ctx.fillText(stepText, vp.offsetX + vp.boardW * 0.5, plaqueY + 33.5);

  // Subtle pulsing sanctuary glow around Glass Cloches during warning/active spore waves.
  if (sim.sporeWavePhase === 'warning' || sim.sporeWavePhase === 'active') {
    for (let r = 0; r < sim.chamber.rows; r++) {
      for (let c = 0; c < sim.chamber.cols; c++) {
        if (sim.tiles[r][c].kind !== 'cloche') continue;
        const cx = vp.offsetX + (c + 0.5) * s;
        const cy = vp.offsetY + (r + 0.5) * s;
        ctx.strokeStyle = `rgba(139, 224, 223, ${0.35 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, s * (0.42 + pulse * 0.06), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Clear purity progress objective pill beside Glass Bell Orchid press.
  if (press && !press.complete) {
    const px = vp.offsetX + (press.col + 0.5) * s;
    const py = vp.offsetY + (press.row + 0.5) * s + s * 0.52;
    const pText = press.rejectedTimer > 0
      ? '✕ TOO CONTAMINATED'
      : `PURE ${press.deliveredVolume}/${press.requiredVolume} (≥70%)`;
    ctx.font = '700 9px Georgia, serif';
    const tw = ctx.measureText(pText).width + 12;
    ctx.fillStyle = press.rejectedTimer > 0 ? 'rgba(96, 28, 34, 0.92)' : 'rgba(20, 56, 62, 0.88)';
    ctx.beginPath();
    ctx.roundRect(px - tw * 0.5, py - 8, tw, 16, 8);
    ctx.fill();
    ctx.strokeStyle = press.rejectedTimer > 0 ? '#ff8b7b' : '#7ce2ef';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#e8fbff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pText, px, py + 0.5);
  }

  // Dynamic causal beacons for Helix -> Filter (if dirty) -> Pure Press -> Exit Arch.
  if (sim.archOpen) {
    const ex = vp.offsetX + (sim.chamber.exit[0] + 0.5) * s;
    const ey = vp.offsetY + (sim.chamber.exit[1] + 0.5) * s;
    const halo = ctx.createRadialGradient(ex, ey, 4, ex, ey, s * 1.1);
    halo.addColorStop(0, `rgba(255, 238, 165, ${0.32 + pulse * 0.16})`);
    halo.addColorStop(1, 'rgba(255, 238, 165, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, s * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(242, 216, 141, ${0.62 + pulse * 0.3})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ex, ey, s * (0.48 + pulse * 0.1), 0, Math.PI * 2);
    ctx.stroke();
    if (!sim.chamberComplete) {
      const label = '✦ ARCH UNSEALED — ENTER';
      ctx.font = '700 9.5px Georgia, serif';
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(42, 34, 18, 0.92)';
      ctx.beginPath();
      ctx.roundRect(ex - tw * 0.5, ey + s * 0.52, tw, 17, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassBright;
      ctx.fillText(label, ex, ey + s * 0.52 + 8.5);
    } else {
      // Gentle orchid petal drift celebrating Chamber IV completion.
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + time * 0.42;
        const dist = (0.1 + ((i * 29) % 100) / 100 * 0.34) * Math.min(vp.boardW, vp.boardH);
        const lx = vp.offsetX + vp.boardW * 0.5 + Math.cos(ang) * dist;
        const ly = vp.offsetY + vp.boardH * 0.5 + Math.sin(ang) * dist * 0.72;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang + time);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(216, 152, 224, 0.74)' : 'rgba(242, 216, 141, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (carried && carried.purity < 0.7) {
    const fx = vp.offsetX + 7.5 * s;
    const fy = vp.offsetY + 4.5 * s;
    ctx.strokeStyle = `rgba(111, 227, 200, ${0.58 + pulse * 0.34})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(fx, fy, s * (0.48 + pulse * 0.12), 0, Math.PI * 2);
    ctx.stroke();
  } else if (screw && !screw.aligned) {
    const sx = vp.offsetX + (screw.col + 0.5) * s;
    const sy = vp.offsetY + (screw.row + 0.5) * s;
    ctx.strokeStyle = `rgba(242, 216, 141, ${0.52 + pulse * 0.34})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(sx, sy, s * (0.48 + pulse * 0.1), 0, Math.PI * 2);
    ctx.stroke();
  } else if (press && !press.complete) {
    const px = vp.offsetX + (press.col + 0.5) * s;
    const py = vp.offsetY + (press.row + 0.5) * s;
    ctx.strokeStyle = `rgba(85, 214, 235, ${0.42 + pulse * 0.28})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px, py, s * (0.46 + pulse * 0.08), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Purely visual showcase overlay for Chamber V (Grand Dome Synthesis — Final Level):
 * displays Grand Dome nameplate, dynamic objective banner, raft terrace dock latch,
 * flush-valve readiness ring during spore waves, and golden finale aura.
 */
function drawLevel5GrandDomeOverlay(
  ctx: CanvasRenderingContext2D,
  sim: SimulationState,
  vp: RenderViewport,
  time: number,
): void {
  const s = vp.tileSize;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.4);
  const screw = sim.screws[0];
  const basin = sim.basins[0];
  const valve = sim.valves[0];
  const press = sim.presses[0];
  const carried = getCarriedParcel(sim);

  ctx.save();

  // Grand Dome archival cornice nameplate.
  const plaqueW = Math.min(318, vp.boardW * 0.55);
  const plaqueX = vp.offsetX + vp.boardW * 0.5 - plaqueW * 0.5;
  const plaqueY = vp.offsetY + s * 0.62;
  ctx.fillStyle = 'rgba(29, 44, 41, 0.88)';
  ctx.beginPath();
  ctx.roundRect(plaqueX, plaqueY, plaqueW, 20, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 216, 141, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINALE · ARCHIMEDES ROYAL FERN · GRAND DOME', vp.offsetX + vp.boardW * 0.5, plaqueY + 10.5);

  // Dynamic synthesis objective prompt adapting live to current player state.
  const stepText = sim.archOpen
    ? 'Finale Ready — Enter the unsealed Brass Arch to restore the Herbarium!'
    : carried && carried.purity < 0.7
      ? 'Water spoiled! Rinse at Filter Basin (6,5) before crossing.'
      : carried && carried.volume >= 2
        ? 'Caution — Heavy (2) parcel cracks brass-riveted (2+) tiles in 2.0s!'
        : screw && !screw.aligned
          ? 'Step 1 — Align Dome Helix (2,6) to feed Pure Cistern & floating bridge.'
          : basin && !basin.aligned
            ? 'Step 2 — Lift the Grand Dome bridge via Helix or pouring water.'
            : 'Step 3 — Cross the bridge & bloom Archimedes Royal Fern (≥70% purity).';
  ctx.font = '600 10px Georgia, serif';
  const stw = ctx.measureText(stepText).width + 18;
  ctx.fillStyle = 'rgba(24, 42, 39, 0.84)';
  ctx.beginPath();
  ctx.roundRect(vp.offsetX + vp.boardW * 0.5 - stw * 0.5, plaqueY + 24, stw, 18, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 216, 141, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#fff5d8';
  ctx.fillText(stepText, vp.offsetX + vp.boardW * 0.5, plaqueY + 33.5);

  // Brass elevation dock latch between Grand Dome raft (9,4) and terrace (10,4).
  if (basin) {
    const latchX = vp.offsetX + 10.0 * s;
    const latchY = vp.offsetY + 4.5 * s - basin.raftHeight * s * 0.28;
    ctx.fillStyle = basin.aligned ? '#6fe3c8' : 'rgba(201, 162, 82, 0.65)';
    ctx.strokeStyle = PALETTE.floraInk;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(latchX - 5, latchY - 12, 10, 24, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Highlight ready Flush Valve during warning/active spore waves.
  if (
    valve &&
    valve.cooldownTicks <= 0 &&
    (sim.sporeWavePhase === 'warning' || sim.sporeWavePhase === 'active')
  ) {
    const vx = vp.offsetX + (valve.col + 0.5) * s;
    const vy = vp.offsetY + (valve.row + 0.5) * s;
    ctx.strokeStyle = `rgba(124, 226, 239, ${0.52 + pulse * 0.35})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(vx, vy, s * (0.48 + pulse * 0.1), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft sanctuary pulse on Glass Cloches during surge warning/active.
  if (sim.sporeWavePhase === 'warning' || sim.sporeWavePhase === 'active') {
    for (let r = 0; r < sim.chamber.rows; r++) {
      for (let c = 0; c < sim.chamber.cols; c++) {
        if (sim.tiles[r][c].kind !== 'cloche') continue;
        const cx = vp.offsetX + (c + 0.5) * s;
        const cy = vp.offsetY + (r + 0.5) * s;
        ctx.strokeStyle = `rgba(139, 224, 223, ${0.32 + pulse * 0.32})`;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, s * (0.42 + pulse * 0.05), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Golden sunburst aura on Grand Arch once unsealed.
  if (sim.archOpen) {
    const ex = vp.offsetX + (sim.chamber.exit[0] + 0.5) * s;
    const ey = vp.offsetY + (sim.chamber.exit[1] + 0.5) * s - s * 0.28;
    const halo = ctx.createRadialGradient(ex, ey, 6, ex, ey, s * 1.25);
    halo.addColorStop(0, `rgba(255, 240, 175, ${0.38 + pulse * 0.2})`);
    halo.addColorStop(1, 'rgba(255, 240, 175, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ex, ey, s * 1.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (basin?.aligned && press && !press.complete) {
    const px = vp.offsetX + (press.col + 0.5) * s;
    const py = vp.offsetY + (press.row + 0.5) * s - s * 0.28;
    ctx.strokeStyle = `rgba(242, 216, 141, ${0.52 + pulse * 0.3})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(px, py, s * (0.48 + pulse * 0.08), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
