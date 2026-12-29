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
    { row: 3, y: vp.offsetY + 3.02 * s, label: 'N' },
    { row: 5, y: vp.offsetY + 6.02 * s, label: 'S' },
  ];
  for (const lane of lanes) {
    const gx = vp.offsetX + 6.5 * s;
    for (let i = 0; i < 3; i++) {
      const tile = sim.tiles[lane.row]?.[5 + i];
      const intact = tile?.crumbleState === 'intact';
      const warning =
        tile?.crumbleState === 'cracking' ||
        tile?.crumbleState === 'fracturing' ||
        tile?.crumbleState === 'critical';
      ctx.fillStyle = intact
        ? 'rgba(111, 227, 200, 0.85)'
        : warning
          ? '#e07124'
          : 'rgba(120, 112, 100, 0.45)';
      ctx.beginPath();
      ctx.arc(gx + (i - 1) * 11, lane.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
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
