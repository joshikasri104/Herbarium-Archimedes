import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_05_DOME: ChamberDef = {
  index: 4,
  roman: 'V',
  title: 'Grand Dome Synthesis',
  subtitle: 'Flush the spores, guard heavy parcels on riveted tiles, raise the floating bridge, and bloom the Grand Herbarium Press.',
  cols: 14,
  rows: 9,
  layout: [
    '..............',
    '.WWWWWWWWWWWW.',
    '.W#C#OUHBBTTW.',
    '.WS#VU#OBBPTW.',
    '.W##HU##BBETW.',
    '.W###UFOBBTTW.',
    '.WAC#UH#BBTTW.',
    '.WWWWWWWWWWWW.',
    '..............',
  ],
  start: [2, 3],
  exit: [10, 4],
  cisterns: [
    { id: 'c1', col: 3, row: 2, volume: 1, maxActive: 2, label: 'Pure (1)' },
    { id: 'c2', col: 3, row: 6, volume: 2, maxActive: 1, label: 'Heavy (2)' },
  ],
  presses: [
    {
      id: 'p_grand',
      col: 10,
      row: 3,
      requiredVolume: 2,
      minPurity: 0.7,
      label: 'Grand Press',
      specimen: 'Archimedes Royal Fern',
    },
  ],
  basins: [
    {
      id: 'b_dome',
      basinTiles: [
        [8, 2], [9, 2],
        [8, 3], [9, 3],
        [8, 4], [9, 4],
        [8, 5], [9, 5],
        [8, 6], [9, 6],
      ],
      raftTiles: [
        [8, 4],
        [9, 4],
      ],
      intakeTile: [7, 6],
      area: 3.0,
      initialVolume: 0.9,
      maxVolume: 4.0,
      requiredHeight: 1.0,
      targetElevation: 1,
    },
  ],
  windSchedule: [
    { vx: 1.3, vy: 0.35, durationTicks: 270, label: 'SE Draft' },
    { vx: 0, vy: -1.15, durationTicks: 240, label: 'North Draft' },
    { vx: -1.3, vy: 0.25, durationTicks: 270, label: 'SW Draft' },
    { vx: 0, vy: 0, durationTicks: 100, label: 'Calm' },
  ],
  sporeWave: {
    cleanTicks: 390, // 6.5s safe window (harder than Chamber IV)
    warningTicks: 180, // 3.0s warning telegraph
    activeTicks: 540, // 9.0s active spore surge
    clearingTicks: 150, // 2.5s calm venting
  },
  contaminationZones: [
    { id: 'z_central', minCol: 4, maxCol: 7, minRow: 2, maxRow: 6, label: 'Dome Drift Corridor' },
  ],
  emitters: [
    {
      id: 'e1',
      col: 5,
      row: 2,
      intervalTicks: 175,
      offsetTicks: 30,
      radius: 0.9,
      linkedValveId: 'v1',
    },
    {
      id: 'e2',
      col: 5,
      row: 6,
      intervalTicks: 195,
      offsetTicks: 110,
      radius: 0.9,
      linkedValveId: 'v1',
    },
    {
      id: 'e3',
      col: 7,
      row: 2,
      intervalTicks: 220,
      offsetTicks: 70,
      radius: 0.85,
    },
  ],
  valves: [
    {
      id: 'v1',
      col: 4,
      row: 3,
      clearRect: { minCol: 3, maxCol: 7, minRow: 2, maxRow: 6 },
    },
  ],
  screws: [
    {
      id: 's_dome',
      col: 2,
      row: 6,
      initialStep: 1,
      targetStep: 0,
      targetCisternId: 'c1',
      targetBasinId: 'b_dome',
      sourceCoord: [2, 7],
      targetCoord: [3, 2],
      label: 'Dome Helix',
    },
  ],
  channels: [
    {
      id: 'ch_dome_intake',
      from: [2, 7],
      to: [2, 6],
      fromElevation: 0.0,
      toElevation: 0.22,
      speed: 0.6,
      nextChannelId: 'ch_dome_lift',
      autoEmit: true,
    },
    {
      id: 'ch_dome_lift',
      from: [2, 6],
      to: [3, 2],
      fromElevation: 0.22,
      toElevation: 0.9,
      speed: 0.45,
      requiresScrewId: 's_dome',
      targetCisternId: 'c1',
      targetBasinId: 'b_dome',
    },
  ],
  hints: [
    { col: 4, row: 2, text: 'E: Flush Spore Lane' },
    { col: 2, row: 5, text: 'E: Align Dome Helix' },
    { col: 7, row: 6, text: 'Pour Here to Lift' },
  ],
  parTimeSec: 75,
};
