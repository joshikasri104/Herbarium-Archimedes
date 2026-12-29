import { createScrewState } from './archimedesScrew.ts';
import { createBasinState } from './buoyancy.ts';
import { createChannelState } from './channels.ts';
import type {
  ChamberDef,
  CisternState,
  PressState,
  SimulationState,
  SporeEmitterState,
  Tile,
  TileKind,
  ValveState,
} from './types.ts';

function charToTileKind(ch: string): { kind: TileKind; elevation: 0 | 1 } {
  switch (ch) {
    case '#':
      return { kind: 'stone', elevation: 0 };
    case 'S':
      return { kind: 'safe_start', elevation: 0 };
    case 'E':
      return { kind: 'arch', elevation: 0 };
    case 'U':
      return { kind: 'unstable', elevation: 0 };
    case 'H':
      return { kind: 'unstable_heavy', elevation: 0 };
    case 'W':
      return { kind: 'wall', elevation: 0 };
    case 'C':
      return { kind: 'cistern', elevation: 0 };
    case 'P':
      return { kind: 'press', elevation: 0 };
    case 'B':
      return { kind: 'basin', elevation: 0 };
    case 'T':
      return { kind: 'terrace', elevation: 1 };
    case 'O':
      return { kind: 'cloche', elevation: 0 };
    case 'F':
      return { kind: 'filter', elevation: 0 };
    case 'V':
      return { kind: 'valve', elevation: 0 };
    case 'A':
      return { kind: 'screw', elevation: 0 };
    case '.':
    default:
      return { kind: 'void', elevation: 0 };
  }
}

export function buildChamberState(
  chamber: ChamberDef,
  chamberIndex: number,
  totalChambers: number,
): SimulationState {
  const regenSet = new Set(
    (chamber.regenTiles ?? []).map(([c, r]) => `${c},${r}`),
  );

  const tiles: Tile[][] = [];
  for (let r = 0; r < chamber.rows; r++) {
    const line = chamber.layout[r] ?? '';
    const row: Tile[] = [];
    for (let c = 0; c < chamber.cols; c++) {
      const ch = line[c] ?? '.';
      const { kind, elevation } = charToTileKind(ch);
      row.push({
        col: c,
        row: r,
        kind,
        elevation,
        crumbleState: 'intact',
        crumbleTicks: 0,
        fallTicks: 0,
        regenTicks: 0,
        regenerates: regenSet.has(`${c},${r}`) || kind === 'unstable' || kind === 'unstable_heavy',
        variant: ((c * 31 + r * 17 + chamberIndex * 13) % 97) / 97,
      });
    }
    tiles.push(row);
  }

  // Promote presses and exit arches embedded inside elevated terraces to elevation 1.
  for (let r = 0; r < chamber.rows; r++) {
    for (let c = 0; c < chamber.cols; c++) {
      const t = tiles[r][c];
      if (t.kind !== 'press' && t.kind !== 'arch') continue;
      const neighbors = [
        tiles[r - 1]?.[c],
        tiles[r + 1]?.[c],
        tiles[r]?.[c - 1],
        tiles[r]?.[c + 1],
      ];
      if (neighbors.some((n) => n && n.kind === 'terrace')) {
        t.elevation = 1;
      }
    }
  }

  // Bind entity IDs onto tiles for fast lookup and rendering.
  const cisterns: CisternState[] = chamber.cisterns.map((c) => {
    const tile = tiles[c.row]?.[c.col];
    if (tile) tile.linkedId = c.id;
    return { ...c, respawnTicks: 0, ready: true };
  });

  const presses: PressState[] = chamber.presses.map((p) => {
    const tile = tiles[p.row]?.[p.col];
    if (tile) tile.linkedId = p.id;
    return {
      ...p,
      deliveredVolume: 0,
      pureVolume: 0,
      complete: false,
      pulseTimer: 0,
      rejectedTimer: 0,
    };
  });

  const basins = chamber.basins.map((b) => {
    for (const [bc, br] of b.basinTiles) {
      const tile = tiles[br]?.[bc];
      if (tile) tile.linkedId = b.id;
    }
    return createBasinState(b);
  });

  const emitters: SporeEmitterState[] = chamber.emitters.map((e) => ({
    ...e,
    timerTicks: e.offsetTicks ?? 0,
    telegraph: 0,
    suppressedTicks: 0,
  }));

  const valves: ValveState[] = chamber.valves.map((v) => {
    const tile = tiles[v.row]?.[v.col];
    if (tile) tile.linkedId = v.id;
    return { ...v, activeTicks: 0, cooldownTicks: 0 };
  });

  const screws = (chamber.screws ?? []).map((sc) => {
    const tile = tiles[sc.row]?.[sc.col];
    if (tile) tile.linkedId = sc.id;
    return createScrewState(sc);
  });

  const channels = (chamber.channels ?? []).map((ch) => createChannelState(ch));

  // Any cistern fed by a misaligned Archimedes screw starts starved until the player aligns it.
  for (const sc of screws) {
    if (!sc.aligned && sc.targetCisternId) {
      const targetCistern = cisterns.find((c) => c.id === sc.targetCisternId);
      if (targetCistern) {
        targetCistern.ready = false;
      }
    }
  }

  const startX = chamber.start[0] + 0.5;
  const startY = chamber.start[1] + 0.5;
  const initWind = chamber.windSchedule[0];

  return {
    chamber,
    chamberIndex,
    totalChambers,
    tiles,
    parcels: [],
    cisterns,
    presses,
    basins,
    emitters,
    plumes: [],
    valves,
    screws,
    channels,
    windIndex: 0,
    windTicks: 0,
    windX: initWind?.vx ?? 0,
    windY: initWind?.vy ?? 0,
    windLabel: initWind?.label ?? 'Still',
    sporeWavePhase: 'clean',
    sporeWaveTicks: 0,
    sporeWaveDurationTicks: chamber.sporeWave?.cleanTicks ?? 0,
    sporeWaveCount: 0,
    player: {
      x: startX,
      y: startY,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      isGrounded: true,
      jumpBufferTicks: 0,
      facingX: 1,
      facingY: 0,
      facingSign: 1,
      elevation: 0,
      carriedParcelId: null,
      contamination: 0,
      inCloche: false,
      inSpore: false,
      wiltTicks: 0,
      coyoteTicks: 0,
      bobPhase: 0,
      walkPhase: 0,
      squashX: 1,
      squashY: 1,
      interactAnimTicks: 0,
      landDust: 0,
      respawnFlash: 0,
      fallingTicks: 0,
      fallOriginX: startX,
      fallOriginY: startY,
      checkpointX: startX,
      checkpointY: startY,
    },
    archOpen: false,
    chamberComplete: false,
    gameComplete: false,
    tick: 0,
    nextPlumeId: 1,
    nextParcelSeq: 1,
    stats: {
      elapsedSec: 0,
      falls: 0,
      parcelsDelivered: 0,
      parcelsPure: 0,
      parcelsLost: 0,
      parTimeSec: chamber.parTimeSec,
    },
    screenShake: 0,
    toastText: '',
    toastTimer: 0,
    bloomProgress: 0,
    interactCooldownTicks: 0,
    activeTarget: null,
    hoveredTarget: null,
    interactionBursts: [],
    tileDebris: [],
    pendingEvents: [],
  };
}
