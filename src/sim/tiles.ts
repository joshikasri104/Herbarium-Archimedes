import {
  CRUMBLE_CRITICAL_TICKS,
  CRUMBLE_DURATION_TICKS,
  CRUMBLE_FALL_ANIM_TICKS,
  CRUMBLE_FRACTURING_TICKS,
  CRUMBLE_REGEN_TICKS,
} from './constants.ts';
import type { CrumbleState, SimEvent, Tile } from './types.ts';

/**
 * Triggers an unstable floor tile if it is currently intact.
 * Uses strict commit-on-trigger semantics: once triggered, the exact
 * 2.000s (120 fixed ticks) countdown runs to collapse.
 */
export function triggerTileIfUnstable(
  tile: Tile,
  carriedVolume: number,
  events: SimEvent[],
): boolean {
  if (tile.crumbleState !== 'intact') return false;

  if (tile.kind === 'unstable') {
    tile.crumbleState = 'cracking';
    tile.crumbleTicks = 0;
    events.push({ type: 'tile_trigger', col: tile.col, row: tile.row });
    return true;
  }

  // Brass-riveted heavy-sensitive tiles only crack under heavy water parcels (vol >= 2).
  if (tile.kind === 'unstable_heavy' && carriedVolume >= 2) {
    tile.crumbleState = 'cracking';
    tile.crumbleTicks = 0;
    events.push({ type: 'tile_trigger', col: tile.col, row: tile.row });
    return true;
  }

  return false;
}

/**
 * Returns the normalized crumble progress [0..1] across the exact 2.000s window.
 */
export function getTileCrumbleProgress(tile: Tile): number {
  if (
    tile.crumbleState === 'cracking' ||
    tile.crumbleState === 'fracturing' ||
    tile.crumbleState === 'critical'
  ) {
    return Math.min(1, tile.crumbleTicks / CRUMBLE_DURATION_TICKS);
  }
  if (tile.crumbleState === 'falling' || tile.crumbleState === 'void') {
    return 1;
  }
  return 0;
}

/**
 * Advances all unstable tiles by exactly 1 simulation tick (1/60s).
 * Transitions are integer-tick exact:
 *   0 ticks   -> cracking    (0.000s)
 *   39 ticks  -> fracturing  (0.650s)
 *   81 ticks  -> critical    (1.350s)
 *   120 ticks -> falling     (2.000s EXACT)
 */
export function stepTiles(tiles: Tile[][], events: SimEvent[]): void {
  for (let r = 0; r < tiles.length; r++) {
    const row = tiles[r];
    for (let c = 0; c < row.length; c++) {
      const tile = row[c];
      if (tile.kind !== 'unstable' && tile.kind !== 'unstable_heavy') continue;

      switch (tile.crumbleState) {
        case 'intact':
          break;

        case 'cracking':
        case 'fracturing':
        case 'critical': {
          tile.crumbleTicks += 1;
          const prevState: CrumbleState = tile.crumbleState;

          // Emit rhythmic tick cues matching the 2.0s progression.
          if (prevState === 'cracking' && tile.crumbleTicks % 30 === 0) {
            events.push({ type: 'tile_tick', col: c, row: r, stage: 'cracking' });
          } else if (prevState === 'fracturing' && tile.crumbleTicks % 15 === 0) {
            events.push({ type: 'tile_tick', col: c, row: r, stage: 'fracturing' });
          } else if (prevState === 'critical' && tile.crumbleTicks % 8 === 0) {
            events.push({ type: 'tile_tick', col: c, row: r, stage: 'critical' });
          }

          if (tile.crumbleTicks >= CRUMBLE_DURATION_TICKS) {
            tile.crumbleState = 'falling';
            tile.fallTicks = 0;
            events.push({ type: 'tile_collapse', col: c, row: r });
          } else if (tile.crumbleTicks >= CRUMBLE_CRITICAL_TICKS) {
            tile.crumbleState = 'critical';
          } else if (tile.crumbleTicks >= CRUMBLE_FRACTURING_TICKS) {
            tile.crumbleState = 'fracturing';
          }
          break;
        }

        case 'falling': {
          tile.fallTicks += 1;
          if (tile.fallTicks >= CRUMBLE_FALL_ANIM_TICKS) {
            if (tile.regenerates) {
              tile.crumbleState = 'respawning';
              tile.regenTicks = 0;
            } else {
              tile.crumbleState = 'void';
            }
          }
          break;
        }

        case 'respawning': {
          tile.regenTicks += 1;
          if (tile.regenTicks >= CRUMBLE_REGEN_TICKS) {
            tile.crumbleState = 'intact';
            tile.crumbleTicks = 0;
            tile.fallTicks = 0;
            tile.regenTicks = 0;
            events.push({ type: 'tile_regen', col: c, row: r });
          }
          break;
        }

        case 'void':
          break;
      }
    }
  }
}

export function isTileCollapsed(tile: Tile): boolean {
  return (
    tile.crumbleState === 'falling' ||
    tile.crumbleState === 'void' ||
    tile.crumbleState === 'respawning'
  );
}
