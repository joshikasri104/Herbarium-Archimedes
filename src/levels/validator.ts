import type { ChamberDef } from '../sim/types.ts';

const VALID_TILE_CHARS = new Set(['.', '#', 'S', 'E', 'U', 'H', 'W', 'C', 'P', 'B', 'T', 'O', 'F', 'V', 'A']);

export interface ConfigIssue {
  chamber: string;
  message: string;
}

/**
 * Validates the structural integrity of a chamber configuration without mutating it:
 * checks ASCII bounds/chars, unique entity IDs, start/exit bounds, screw links, and channels.
 */
export function validateChamberConfig(ch: ChamberDef): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  const label = `Chamber ${ch.roman} (${ch.title})`;

  if (ch.layout.length !== ch.rows) {
    issues.push({ chamber: label, message: `Expected ${ch.rows} rows, got ${ch.layout.length}` });
  }
  for (let r = 0; r < ch.layout.length; r++) {
    const row = ch.layout[r];
    if (row.length !== ch.cols) {
      issues.push({ chamber: label, message: `Row ${r} expected ${ch.cols} cols, got ${row.length}` });
    }
    for (let c = 0; c < row.length; c++) {
      if (!VALID_TILE_CHARS.has(row[c])) {
        issues.push({ chamber: label, message: `Unknown tile char '${row[c]}' at (${c},${r})` });
      }
    }
  }

  const inBounds = (c: number, r: number) => c >= 0 && c < ch.cols && r >= 0 && r < ch.rows;
  if (!inBounds(ch.start[0], ch.start[1])) {
    issues.push({ chamber: label, message: `Start coordinate out of bounds: (${ch.start[0]},${ch.start[1]})` });
  }
  if (!inBounds(ch.exit[0], ch.exit[1])) {
    issues.push({ chamber: label, message: `Exit coordinate out of bounds: (${ch.exit[0]},${ch.exit[1]})` });
  }

  const cisternIds = new Set<string>();
  for (const c of ch.cisterns) {
    if (cisternIds.has(c.id)) issues.push({ chamber: label, message: `Duplicate cistern id '${c.id}'` });
    cisternIds.add(c.id);
  }

  const basinIds = new Set<string>();
  for (const b of ch.basins) {
    if (basinIds.has(b.id)) issues.push({ chamber: label, message: `Duplicate basin id '${b.id}'` });
    basinIds.add(b.id);
  }

  const screwIds = new Set<string>();
  for (const s of ch.screws ?? []) {
    if (screwIds.has(s.id)) issues.push({ chamber: label, message: `Duplicate screw id '${s.id}'` });
    screwIds.add(s.id);
    if (s.targetCisternId && !cisternIds.has(s.targetCisternId)) {
      issues.push({ chamber: label, message: `Screw '${s.id}' references missing cistern '${s.targetCisternId}'` });
    }
    if (s.targetBasinId && !basinIds.has(s.targetBasinId)) {
      issues.push({ chamber: label, message: `Screw '${s.id}' references missing basin '${s.targetBasinId}'` });
    }
  }

  const channelIds = new Set((ch.channels ?? []).map((c) => c.id));
  for (const seg of ch.channels ?? []) {
    if (seg.requiresScrewId && !screwIds.has(seg.requiresScrewId)) {
      issues.push({ chamber: label, message: `Channel '${seg.id}' references missing screw '${seg.requiresScrewId}'` });
    }
    if (seg.nextChannelId && !channelIds.has(seg.nextChannelId)) {
      issues.push({ chamber: label, message: `Channel '${seg.id}' references missing next channel '${seg.nextChannelId}'` });
    }
  }

  return issues;
}

export function validateAllChambers(chambers: ChamberDef[]): ConfigIssue[] {
  return chambers.flatMap((c) => validateChamberConfig(c));
}
