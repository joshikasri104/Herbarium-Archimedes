import type { ChamberDef } from '../sim/types.ts';
import { CHAMBER_01_GALLERY } from './chamber01_gallery.ts';
import { CHAMBER_02_CAUSEWAY } from './chamber02_causeway.ts';
import { CHAMBER_03_BASIN } from './chamber03_basin.ts';
import { CHAMBER_04_SPORES } from './chamber04_spores.ts';
import { CHAMBER_05_DOME } from './chamber05_dome.ts';

export const CHAMBERS: ChamberDef[] = [
  CHAMBER_01_GALLERY,
  CHAMBER_02_CAUSEWAY,
  CHAMBER_03_BASIN,
  CHAMBER_04_SPORES,
  CHAMBER_05_DOME,
];

export const TOTAL_CHAMBERS = CHAMBERS.length;

export function getChamberByIndex(index: number): ChamberDef {
  return CHAMBERS[Math.max(0, Math.min(CHAMBERS.length - 1, index))];
}

export { CHAMBER_METADATA, getChamberMeta, type ChamberMeta } from './metadata.ts';
export { validateAllChambers, validateChamberConfig, type ConfigIssue } from './validator.ts';
