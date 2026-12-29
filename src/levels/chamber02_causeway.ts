import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_02_CAUSEWAY: ChamberDef = {
  index: 1,
  roman: 'II',
  title: 'Crumbling Causeway',
  subtitle: 'Cross the North or South crumbling causeway (2.0s tiles) to hydrate Silver Ginkgo Leaf (2 water) and unseal the Brass Arch.',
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
    { col: 6, row: 2, text: 'North Lane · 2.0s Tiles' },
    { col: 6, row: 6, text: 'South Lane · Q to Toss' },
    { col: 10, row: 2, text: 'Target A: 2 Water' },
  ],
  parTimeSec: 34,
};
