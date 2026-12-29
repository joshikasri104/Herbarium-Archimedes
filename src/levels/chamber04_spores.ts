import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_04_SPORES: ChamberDef = {
  index: 3,
  roman: 'IV',
  title: 'Spore-Draft Crossing',
  subtitle: '1. Align Helix (E) to feed Pure Cistern. 2. Cross spore waves via Glass Cloches & Filter (≥70% purity). 3. Hydrate Glass Bell Orchid.',
  cols: 14,
  rows: 9,
  layout: [
    '..............',
    '.WWWWWWWWWWWW.',
    '.W#C#OUU#O#PW.',
    '.WS##UU##U##W.',
    '.W###O#F#O#EW.',
    '.W###UU##U##W.',
    '.WAC#OUU#O##W.',
    '.WWWWWWWWWWWW.',
    '..............',
  ],
  start: [2, 3],
  exit: [11, 4],
  cisterns: [
    { id: 'c1', col: 3, row: 2, volume: 1, maxActive: 2, label: 'Pure (1)' },
    { id: 'c2', col: 3, row: 6, volume: 2, maxActive: 1, label: 'Heavy (2)' },
  ],
  presses: [
    {
      id: 'p1',
      col: 11,
      row: 2,
      requiredVolume: 3,
      minPurity: 0.7,
      label: 'Pure Press',
      specimen: 'Glass Bell Orchid',
    },
  ],
  basins: [],
  windSchedule: [
    { vx: 1.45, vy: 0, durationTicks: 360, label: 'East Draft' },
    { vx: 0, vy: 0, durationTicks: 120, label: 'Calm' },
    { vx: -1.45, vy: 0, durationTicks: 360, label: 'West Draft' },
    { vx: 0, vy: 0, durationTicks: 120, label: 'Calm' },
  ],
  sporeWave: {
    cleanTicks: 540, // 9.0s safe window
    warningTicks: 210, // 3.5s warning telegraph
    activeTicks: 420, // 7.0s active spore surge
    clearingTicks: 180, // 3.0s calm venting
  },
  contaminationZones: [
    { id: 'z_north', minCol: 6, maxCol: 8, minRow: 2, maxRow: 3, label: 'North Drift Zone' },
    { id: 'z_south', minCol: 6, maxCol: 8, minRow: 5, maxRow: 6, label: 'South Drift Zone' },
  ],
  emitters: [
    { id: 'e1', col: 6, row: 2, intervalTicks: 185, offsetTicks: 40, radius: 0.95 },
    { id: 'e2', col: 6, row: 6, intervalTicks: 210, offsetTicks: 110, radius: 0.95 },
  ],
  valves: [],
  screws: [
    {
      id: 's4',
      col: 2,
      row: 6,
      initialStep: 3,
      targetStep: 0,
      targetCisternId: 'c1',
      sourceCoord: [2, 7],
      targetCoord: [3, 2],
      label: 'Spore Helix',
    },
  ],
  channels: [
    {
      id: 'ch4_intake',
      from: [2, 7],
      to: [2, 6],
      fromElevation: 0.0,
      toElevation: 0.25,
      speed: 0.6,
      nextChannelId: 'ch4_lift',
      autoEmit: true,
    },
    {
      id: 'ch4_lift',
      from: [2, 6],
      to: [3, 2],
      fromElevation: 0.25,
      toElevation: 0.85,
      speed: 0.5,
      requiresScrewId: 's4',
      targetCisternId: 'c1',
    },
  ],
  hints: [
    { col: 2, row: 5, text: '1. E: Align Helix' },
    { col: 5, row: 4, text: 'Cloche Shelter' },
    { col: 7, row: 4, text: 'Purify Filter' },
    { col: 11, row: 3, text: 'Pure ≥70% (3 Water)' },
  ],
  parTimeSec: 55,
};
