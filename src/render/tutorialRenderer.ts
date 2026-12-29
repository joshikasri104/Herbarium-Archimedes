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
