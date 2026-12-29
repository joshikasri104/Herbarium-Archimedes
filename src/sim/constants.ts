/** Fixed simulation rate for deterministic physics and timers. */
export const FIXED_FPS = 60;
export const FIXED_DT = 1 / FIXED_FPS;
export const FIXED_DT_MS = 1000 / FIXED_FPS;
export const MAX_FRAME_DT = 0.1;

/** Exact 2.000-second crumbling timer expressed in integer simulation ticks. */
export const CRUMBLE_DURATION_MS = 2000;
export const CRUMBLE_DURATION_TICKS = 120; // 120 / 60s = 2.000s exact
export const CRUMBLE_FRACTURING_TICKS = 39; // 0.65s
export const CRUMBLE_CRITICAL_TICKS = 81; // 1.35s
export const CRUMBLE_FALL_ANIM_TICKS = 21; // 0.35s
export const CRUMBLE_REGEN_TICKS = 300; // 5.00s

/** Player movement and collision defaults (in tile units). */
export const PLAYER_RADIUS = 0.27;
export const PLAYER_BASE_SPEED = 4.35; // tiles/sec
export const COYOTE_TIME_TICKS = 6; // ~100ms forgiveness before void fall
export const JUMP_VELOCITY = 5.4; // initial upward velocity (tiles/sec equivalent)
export const JUMP_GRAVITY = 19.5; // downward acceleration
export const JUMP_BUFFER_TICKS = 7; // ~116ms early-jump input buffer
export const JUMP_CLEAR_HEIGHT = 0.14; // height above which player clears cracks/voids
export const INTERACT_ANIM_TICKS = 16; // ~0.27s reaching pulse animation
export const INTERACT_RADIUS = 1.4; // tile distance to interact with mechanisms
export const INTERACT_COOLDOWN_TICKS = 14; // ~233ms debounce prevents double-activation

/** Parcel weight/volume rules. */
export const PARCEL_SPEED_FACTOR: Record<1 | 2 | 3, number> = {
  1: 0.94,
  2: 0.84,
  3: 0.74,
};
export const PARCEL_TOSS_DURATION = 0.42;
export const PARCEL_TOSS_DISTANCE = 2.35;
export const PARCEL_RESPAWN_TICKS = 108; // 1.8s cistern replenishment

/** Archimedes fluid constants. */
export const WATER_DENSITY = 1.0;
export const PLAYER_MASS = 0.8;
export const RAFT_DRY_MASS = 0.55;
export const RAFT_AREA = 6.5;
export const RAFT_MAX_SUBMERGENCE = 0.42;
export const RAFT_ALIGN_TOLERANCE = 0.14;

/** Spore-drift contamination constants. */
export const SPORE_TELEGRAPH_TICKS = 36; // 0.60s puff warning
export const SPORE_BUILDUP_RATE = 28; // % per second inside plume
export const SPORE_DECAY_AIR_RATE = 11; // % per second in clean air
export const SPORE_DECAY_CLOCHE_RATE = 48; // % per second inside glass cloche
export const PARCEL_PURITY_DECAY_RATE = 0.19; // purity/sec inside plume
export const WILT_SLOW_TICKS = 54; // 0.90s slowdown if meter reaches 100%
export const FLUSH_DURATION_TICKS = 360; // 6.00s cleared lane after pulling valve
