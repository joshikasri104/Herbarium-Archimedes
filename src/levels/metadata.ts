export interface ChamberMeta {
  index: number;
  roman: string;
  tag: string;
  specimenLabel: string;
  isFinale: boolean;
}

/**
 * Centralized UI & catalog metadata for Chambers I–V, keeping display labels
 * out of individual level definitions and avoiding duplication across UI modules.
 */
export const CHAMBER_METADATA: readonly ChamberMeta[] = [
  {
    index: 0,
    roman: 'I',
    tag: 'Basics',
    specimenLabel: 'Fern Frond No. 4',
    isFinale: false,
  },
  {
    index: 1,
    roman: 'II',
    tag: '2.0s Crumble',
    specimenLabel: 'Silver Ginkgo Leaf',
    isFinale: false,
  },
  {
    index: 2,
    roman: 'III',
    tag: 'Buoyancy Lift',
    specimenLabel: 'Lotus Lamina',
    isFinale: false,
  },
  {
    index: 3,
    roman: 'IV',
    tag: 'Spore Drift',
    specimenLabel: 'Glass Bell Orchid',
    isFinale: false,
  },
  {
    index: 4,
    roman: 'V',
    tag: 'Synthesis',
    specimenLabel: 'Archimedes Royal Fern',
    isFinale: true,
  },
];

export function getChamberMeta(index: number): ChamberMeta {
  return CHAMBER_METADATA[Math.max(0, Math.min(CHAMBER_METADATA.length - 1, index))];
}
