import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_03_BASIN: ChamberDef = {
  index: 2,
  roman: 'III',
  title: 'Archimedes Basin',
  subtitle: 'Pour water parcels into the basin to raise the buoyant pressed-flora bridge level with the terrace.',
  cols: 14,
  rows: 9,
  layout: [
    '..............',
    '.WWWWWWWWWWWW.',
    '.WUUUBBBTTTTW.',
    '.W#C#BBBTTPTW.',
    '.WS##BBBTTTEW.',
    '.W#C#BBBTTTTW.',
    '.WUUUBBBTTTTW.',
    '.WWWWWWWWWWWW.',
    '..............',
  ],
  start: [2, 4],
  exit: [11, 4],
  cisterns: [
    { id: 'c_small', col: 3, row: 3, volume: 1, maxActive: 2, label: 'Light (1)' },
    { id: 'c_heavy', col: 3, row: 5, volume: 2, maxActive: 1, label: 'Heavy (2)' },
  ],
  presses: [
    {
      id: 'p1',
      col: 10,
      row: 3,
      requiredVolume: 1,
      minPurity: 0,
      label: 'Upper Press',
      specimen: 'Lotus Lamina',
    },
  ],
  basins: [
    {
      id: 'b1',
      basinTiles: [
        [5, 2], [6, 2], [7, 2],
        [5, 3], [6, 3], [7, 3],
        [5, 4], [6, 4], [7, 4],
        [5, 5], [6, 5], [7, 5],
        [5, 6], [6, 6], [7, 6],
      ],
      raftTiles: [
        [5, 4],
        [6, 4],
        [7, 4],
      ],
      intakeTile: [4, 4],
      area: 3.0,
      initialVolume: 0.9,
      maxVolume: 3.9,
      requiredHeight: 1.0,
      targetElevation: 1,
    },
  ],
  windSchedule: [],
  emitters: [],
  valves: [],
  hints: [
    { col: 4, row: 3, text: 'Pour 2 Water Here' },
    { col: 6, row: 2, text: 'h = V / A Raft Lift' },
  ],
  parTimeSec: 42,
};
