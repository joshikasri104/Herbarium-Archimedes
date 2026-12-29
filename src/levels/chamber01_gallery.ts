import type { ChamberDef } from '../sim/types.ts';

export const CHAMBER_01_GALLERY: ChamberDef = {
  index: 0,
  roman: 'I',
  title: 'Acclimation Gallery',
  subtitle: 'Step 1: Draw water from the Spring (E / Click). Step 2: Hydrate Fern Frond No. 4 (2 water). Step 3: Enter the unsealed Brass Arch.',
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
    { col: 2, row: 5, text: 'WASD Move · Space Jump' },
    { col: 3, row: 2, text: '1. E / Click: Draw' },
    { col: 6, row: 2, text: '2. Carry or Toss (Q) →' },
    { col: 6, row: 6, text: 'Optional: 2.0s Crumble' },
    { col: 10, row: 2, text: '3. Pour 2 Water' },
  ],
  parTimeSec: 28,
};
