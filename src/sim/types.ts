export type TileKind =
  | 'void'
  | 'stone'
  | 'safe_start'
  | 'arch'
  | 'unstable'
  | 'unstable_heavy'
  | 'basin'
  | 'terrace'
  | 'wall'
  | 'cloche'
  | 'cistern'
  | 'press'
  | 'filter'
  | 'valve'
  | 'screw';

export type CrumbleState =
  | 'intact'
  | 'cracking'
  | 'fracturing'
  | 'critical'
  | 'falling'
  | 'void'
  | 'respawning';

export interface Tile {
  col: number;
  row: number;
  kind: TileKind;
  elevation: 0 | 1;
  crumbleState: CrumbleState;
  crumbleTicks: number;
  fallTicks: number;
  regenTicks: number;
  regenerates: boolean;
  /** Decorative seed for consistent moss/crack visuals. */
  variant: number;
  /** Optional linked entity ID (basin, cistern, press, valve). */
  linkedId?: string;
}

export type ParcelVolume = 1 | 2 | 3;

export type ParcelState =
  | 'source'
  | 'ground'
  | 'carried'
  | 'airborne'
  | 'flowing'
  | 'held'
  | 'delivered'
  | 'lost';

export interface WaterParcel {
  id: string;
  sourceCisternId: string;
  volume: ParcelVolume;
  purity: number; // 0..1
  state: ParcelState;
  x: number;
  y: number;
  z: number; // arc / channel elevation height
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  airTime: number;
  airDuration: number;
  sloshPhase: number;
  /** Optional channel segment ID when traveling through botanical aqueducts. */
  channelId?: string;
  channelProgress?: number; // 0..1 along segment
}

export interface ChannelSegmentDef {
  id: string;
  from: [number, number];
  to: [number, number];
  fromElevation: number;
  toElevation: number;
  /** Flow speed in segment progress units per second. */
  speed: number;
  /** Optional Archimedes screw ID that MUST be aligned for parcels to pass. */
  requiresScrewId?: string;
  /** Optional next connected channel segment ID. */
  nextChannelId?: string;
  /** Optional basin receiving parcels at the end of this channel. */
  targetBasinId?: string;
  /** Optional cistern replenished at the end of this channel. */
  targetCisternId?: string;
  /** Optional press hydrated at the end of this channel. */
  targetPressId?: string;
  /** Whether this channel automatically emits a container parcel from `from`. */
  autoEmit?: boolean;
}

export interface ChannelSegmentState extends ChannelSegmentDef {
  emitTicks: number;
  emitIntervalTicks: number;
  active: boolean; // live flow state based on linked Archimedes screw alignment
}

export interface CisternDef {
  id: string;
  col: number;
  row: number;
  volume: ParcelVolume;
  maxActive: number;
  label?: string;
}

export interface CisternState extends CisternDef {
  respawnTicks: number;
  ready: boolean;
}

export interface PressDef {
  id: string;
  col: number;
  row: number;
  requiredVolume: number;
  minPurity: number; // e.g., 0 or 0.7
  label?: string;
  /** Optional specimen title displayed when watered. */
  specimen?: string;
}

export interface PressState extends PressDef {
  deliveredVolume: number;
  pureVolume: number;
  complete: boolean;
  pulseTimer: number;
  rejectedTimer: number;
}

export interface ArchimedesBasinDef {
  id: string;
  /** Basin water footprint tiles (rendered recessed with water). */
  basinTiles: Array<[number, number]>;
  /** Floating pressed-flora raft deck tiles spanning the water. */
  raftTiles: Array<[number, number]>;
  /** Intake pedestal tile where player pours water parcels to raise the basin. */
  intakeTile: [number, number];
  /** Surface area A controlling delta_h = delta_V / A. */
  area: number;
  initialVolume: number;
  maxVolume: number;
  /** Volume needed before the raft rises flush with terrace elevation 1. */
  requiredHeight: number;
  /** Elevation target (usually 1 for upper terrace). */
  targetElevation: 0 | 1;
}

export interface ArchimedesBasinState extends ArchimedesBasinDef {
  waterVolume: number;
  waterHeight: number; // V / A clamped
  raftBaseHeight: number; // equilibrium unloaded height
  raftHeight: number; // smoothed visual elevation
  raftVel: number;
  submergence: number; // extra sink depth from load mass
  loadMass: number;
  aligned: boolean; // ready to cross onto targetElevation
  rippleTimer: number;
}

export interface WindPhase {
  vx: number;
  vy: number;
  durationTicks: number;
  label: string;
}

export type SporeWavePhase = 'clean' | 'warning' | 'active' | 'clearing';

export interface ContaminationZoneDef {
  id: string;
  minCol: number;
  maxCol: number;
  minRow: number;
  maxRow: number;
  label?: string;
}

export interface SporeWaveConfig {
  cleanTicks: number;
  warningTicks: number;
  activeTicks: number;
  clearingTicks: number;
}

export interface SporeEmitterDef {
  id: string;
  col: number;
  row: number;
  intervalTicks: number;
  offsetTicks?: number;
  radius: number;
  linkedValveId?: string;
}

export interface SporeEmitterState extends SporeEmitterDef {
  timerTicks: number;
  telegraph: number; // 0..1 while inflating
  suppressedTicks: number;
}

export interface SporePlume {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  seed: number;
  intensity: number; // 0..1
}

export interface ValveDef {
  id: string;
  col: number;
  row: number;
  /** Rectangular lane cleared by water-flush mist. */
  clearRect: { minCol: number; maxCol: number; minRow: number; maxRow: number };
}

export interface ValveState extends ValveDef {
  activeTicks: number;
  cooldownTicks: number;
}

export type RotationStep = 0 | 1 | 2 | 3; // 0°, 90°, 180°, 270°

export interface ArchimedesScrewDef {
  id: string;
  col: number;
  row: number;
  initialStep: RotationStep;
  targetStep: RotationStep;
  /** Optional linked upper cistern kept starved until this mechanism is aligned. */
  targetCisternId?: string;
  /** Optional linked Archimedes basin that receives lifted water parcels when aligned. */
  targetBasinId?: string;
  /** Visual source coordinate for the lower water channel intake. */
  sourceCoord?: [number, number];
  /** Visual destination coordinate for the upper discharge spout. */
  targetCoord?: [number, number];
  label?: string;
}

export interface LiftedParcelAnim {
  progress: number; // 0..1 rising along the helical pressed-flora blades
  phase: number;
}

export interface ArchimedesScrewState extends ArchimedesScrewDef {
  step: RotationStep;
  visualAngle: number; // smoothly eases toward step * PI/2
  aligned: boolean;
  helixSpin: number; // continuous spiral spin phase while lifting water
  liftTimerTicks: number;
  liftIntervalTicks: number;
  liftedCount: number;
  liftedParcels: LiftedParcelAnim[];
  pulseTimer: number;
}

export interface SignpostHint {
  col: number;
  row: number;
  text: string;
}

export interface ChamberDef {
  index: number;
  roman: string;
  title: string;
  subtitle: string;
  cols: number;
  rows: number;
  /** ASCII map for crisp, inspectable level authoring. */
  layout: string[];
  /** Tiles marked 'u' that regenerate after 5s to guarantee no soft-locks. */
  regenTiles?: Array<[number, number]>;
  /** Start tile coordinate. */
  start: [number, number];
  /** Exit arch tile coordinate. */
  exit: [number, number];
  cisterns: CisternDef[];
  presses: PressDef[];
  basins: ArchimedesBasinDef[];
  windSchedule: WindPhase[];
  sporeWave?: SporeWaveConfig;
  contaminationZones?: ContaminationZoneDef[];
  emitters: SporeEmitterDef[];
  valves: ValveDef[];
  screws?: ArchimedesScrewDef[];
  channels?: ChannelSegmentDef[];
  hints?: SignpostHint[];
  parTimeSec: number;
}

export interface PlayerState {
  x: number;
  y: number;
  z: number; // jump height above ground surface (tile units)
  vx: number;
  vy: number;
  vz: number; // vertical jump velocity
  isGrounded: boolean;
  jumpBufferTicks: number;
  facingX: number;
  facingY: number;
  facingSign: 1 | -1; // smooth left/right orientation for botanical cap/cape
  elevation: number;
  carriedParcelId: string | null;
  contamination: number; // 0..100
  inCloche: boolean;
  inSpore: boolean;
  wiltTicks: number;
  coyoteTicks: number;
  bobPhase: number;
  walkPhase: number;
  squashX: number;
  squashY: number;
  interactAnimTicks: number;
  landDust: number; // 0..1 landing puff visual fade
  respawnFlash: number;
  fallingTicks: number;
  fallOriginX: number;
  fallOriginY: number;
  checkpointX: number;
  checkpointY: number;
}

export type SimEvent =
  | { type: 'tile_trigger'; col: number; row: number }
  | { type: 'tile_tick'; col: number; row: number; stage: 'cracking' | 'fracturing' | 'critical' }
  | { type: 'tile_collapse'; col: number; row: number }
  | { type: 'tile_regen'; col: number; row: number }
  | { type: 'parcel_pickup'; volume: ParcelVolume }
  | { type: 'parcel_toss'; volume: ParcelVolume }
  | { type: 'parcel_splash_lost' }
  | { type: 'parcel_delivered'; pure: boolean; pressComplete: boolean }
  | { type: 'parcel_rejected' }
  | { type: 'parcel_purified' }
  | { type: 'basin_raised'; aligned: boolean; height: number }
  | { type: 'screw_rotate'; step: RotationStep; aligned: boolean }
  | { type: 'screw_aligned'; id: string }
  | { type: 'screw_misaligned'; id: string }
  | { type: 'screw_lift_parcel'; id: string }
  | { type: 'valve_flush'; id: string }
  | { type: 'spore_puff'; x: number; y: number }
  | { type: 'spore_warning'; remainingSec: number }
  | { type: 'spore_surge_start' }
  | { type: 'spore_surge_clear' }
  | { type: 'player_jump' }
  | { type: 'player_land' }
  | { type: 'player_interact' }
  | { type: 'player_fall' }
  | { type: 'player_wilt' }
  | { type: 'arch_unsealed' }
  | { type: 'chamber_complete' }
  | { type: 'game_complete' };

export type InteractableKind =
  | 'screw'
  | 'cistern'
  | 'press'
  | 'basin'
  | 'filter'
  | 'valve'
  | 'parcel';

export interface InteractableTarget {
  kind: InteractableKind;
  id: string;
  x: number;
  y: number;
  label: string;
  available: boolean;
}

export interface InteractionBurst {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  interactPressed: boolean;
  tossPressed: boolean;
  /** Optional world-space click coordinate from mouse interaction. */
  clickWorldX?: number | null;
  clickWorldY?: number | null;
}

export interface ChamberStats {
  elapsedSec: number;
  falls: number;
  parcelsDelivered: number;
  parcelsPure: number;
  parcelsLost: number;
  parTimeSec: number;
}

export interface TileDebris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface SimulationState {
  chamber: ChamberDef;
  chamberIndex: number;
  totalChambers: number;
  tiles: Tile[][];
  parcels: WaterParcel[];
  cisterns: CisternState[];
  presses: PressState[];
  basins: ArchimedesBasinState[];
  emitters: SporeEmitterState[];
  plumes: SporePlume[];
  valves: ValveState[];
  screws: ArchimedesScrewState[];
  channels: ChannelSegmentState[];
  windIndex: number;
  windTicks: number;
  windX: number;
  windY: number;
  windLabel: string;
  sporeWavePhase: SporeWavePhase;
  sporeWaveTicks: number;
  sporeWaveDurationTicks: number;
  sporeWaveCount: number;
  player: PlayerState;
  archOpen: boolean;
  chamberComplete: boolean;
  gameComplete: boolean;
  tick: number;
  nextPlumeId: number;
  nextParcelSeq: number;
  stats: ChamberStats;
  screenShake: number;
  toastText: string;
  toastTimer: number;
  bloomProgress: number; // Finale conservatory bloom 0..1
  interactCooldownTicks: number;
  activeTarget: InteractableTarget | null;
  hoveredTarget: InteractableTarget | null;
  interactionBursts: InteractionBurst[];
  tileDebris: TileDebris[];
  pendingEvents: SimEvent[];
}
