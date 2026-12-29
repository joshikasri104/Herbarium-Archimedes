import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_02_CAUSEWAY: ChamberDef = {
  index: 1,
  roman: 'II',
  title: 'Crumbling Causeway',
  subtitle: 'Limestone tiles give way exactly 2.0 seconds after stepping onto them. Toss water across gaps with Q.',
  cols: 14,
  rows: 9,
  layout: [
    '..............',
    '.WWWWWWWWWWWW.',
    '.W###...####W.',
    '.W#C#UUU##P#W.',
    '.WS#U...U##EW.',
    '.W###UUU####W.',
    '.W###...####W.',
    '.WWWWWWWWWWWW.',
    '..............',
  ],
  start: [2, 4],
  exit: [11, 4],
  cisterns: [
    { id: 'c1', col: 3, row: 3, volume: 1, maxActive: 2, label: 'Spring' },
  ],
  presses: [
    {
      id: 'p1',
      col: 10,
      row: 3,
      requiredVolume: 2,
      minPurity: 0,
      label: 'Press',
      specimen: 'Silver Ginkgo Leaf',
    },
  ],
  basins: [],
  windSchedule: [],
  emitters: [],
  valves: [],
  hints: [
    { col: 6, row: 2, text: '2.0s Crumble — Keep Moving!' },
    { col: 6, row: 6, text: 'Q / Shift: Toss Water' },
  ],
  parTimeSec: 34,
};
