import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_01_GALLERY: ChamberDef = {
  index: 0,
  roman: 'I',
  title: 'Acclimation Gallery',
  subtitle: 'Draw water parcels from the cistern and hydrate the mounted specimen press.',
  cols: 14,
  rows: 9,
  layout: [
    '..............',
    '.WWWWWWWWWWWW.',
    '.W##########W.',
    '.W#C######P#W.',
    '.WS###WW###EW.',
    '.W####WW####W.',
    '.W####UU####W.',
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
      specimen: 'Fern Frond No. 4',
    },
  ],
  basins: [],
  windSchedule: [],
  emitters: [],
  valves: [],
  hints: [
    { col: 3, row: 2, text: 'E / Space: Draw Water' },
    { col: 6, row: 6, text: '2.0s Preview Ledge' },
    { col: 10, row: 2, text: 'Deliver 2 Water' },
  ],
  parTimeSec: 28,
};
